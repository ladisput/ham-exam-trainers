package main

import (
	"context"
	"crypto/aes"
	"crypto/cipher"
	"crypto/rand"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/base64"
	"encoding/json"
	"errors"
	"fmt"
	"html"
	"log"
	"net/http"
	"net/url"
	"strings"
	"sync"
	"time"

	"github.com/coreos/go-oidc/v3/oidc"
	"golang.org/x/oauth2"
)

// The platform passes only `__Host-` cookies, which must be Secure with Path=/.
const (
	sessionCookie = "__Host-session"
	flowCookie    = "__Host-oidc-flow"

	// sessionLifetime is how long a sign-in lasts, and so how long someone who left the party can
	// still load the app. The home screen app is opened many times a day, often with a weak signal,
	// so this is longer than a workday.
	sessionLifetime = 7 * 24 * time.Hour
	// flowLifetime is how long someone has to finish signing in at the provider.
	flowLifetime = 10 * time.Minute
)

// auth signs people in with the ACP identity provider, which only lets active members in.
//
//  1. GET /auth/oidc redirects to the provider with a state, a nonce and a PKCE challenge, and
//     keeps them in an encrypted cookie.
//  2. GET /auth/oidc/callback checks the state, exchanges the code and verifies the ID token, then
//     sets the encrypted session cookie.
//
// The app has no use for who the person is, so the session holds only when it ends.
type auth struct {
	issuer  string
	oauth   oauth2.Config
	cookies cipher.AEAD
	// client sends requests through HTTPS_PROXY. It doesn't follow redirects, which would open the
	// app up to SSRF.
	client *http.Client

	mu       sync.Mutex
	provider *oidc.Provider // discovered at the first sign-in
}

type flow struct {
	State    string    `json:"state"`
	Nonce    string    `json:"nonce"`
	Verifier string    `json:"verifier"`
	ReturnTo string    `json:"return_to"`
	Expires  time.Time `json:"expires"`
}

type session struct {
	Expires time.Time `json:"expires"`
}

func newAuth(getenv func(string) string) (*auth, error) {
	var missing []string
	required := func(name string) string {
		value := getenv(name)
		if value == "" {
			missing = append(missing, name)
		}
		return value
	}
	a := &auth{
		issuer: required("ACP_OIDC_ISSUER"),
		oauth: oauth2.Config{
			ClientID:     required("ACP_OIDC_CLIENT_ID"),
			ClientSecret: required("ACP_OIDC_CLIENT_SECRET"),
			RedirectURL:  required("ACP_OIDC_REDIRECT_URI"),
			Scopes:       strings.Fields(required("ACP_OIDC_SCOPES")),
		},
		client: &http.Client{
			Timeout: 30 * time.Second,
			CheckRedirect: func(*http.Request, []*http.Request) error {
				return http.ErrUseLastResponse
			},
		},
	}
	secret := required("SESSION_KEY")
	if len(missing) > 0 {
		return nil, fmt.Errorf("set %s", strings.Join(missing, ", "))
	}
	if len(secret) < 32 {
		return nil, errors.New("SESSION_KEY must have at least 32 bytes")
	}
	key := sha256.Sum256([]byte(secret))
	block, err := aes.NewCipher(key[:])
	if err != nil {
		return nil, err
	}
	a.cookies, err = cipher.NewGCM(block)
	return a, err
}

func (a *auth) routes(mux *http.ServeMux) {
	mux.HandleFunc("GET /auth/oidc", a.start)
	mux.HandleFunc("GET /auth/oidc/callback", a.callback)
	// Pages opened from the offline copy ask this, since the server never saw them open
	mux.HandleFunc("GET /auth/session", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Cache-Control", "no-store")
		if !a.signedIn(r) {
			w.WriteHeader(http.StatusUnauthorized)
			return
		}
		w.WriteHeader(http.StatusNoContent)
	})
}

func (a *auth) signedIn(r *http.Request) bool {
	var s session
	return a.read(r, sessionCookie, &s) == nil && time.Now().Before(s.Expires)
}

// require sends people who aren't signed in to sign in, when they open a page. Other requests
// can't follow a redirect to the provider, so they get a 401.
func (a *auth) require(w http.ResponseWriter, r *http.Request) bool {
	if a.signedIn(r) {
		return true
	}
	w.Header().Set("Cache-Control", "no-store")
	mode := r.Header.Get("Sec-Fetch-Mode")
	if r.Method != http.MethodPost && strings.HasSuffix(r.URL.Path, "/") && (mode == "" || mode == "navigate") {
		http.Redirect(w, r, "/auth/oidc?return_to="+url.QueryEscape(r.URL.Path), http.StatusSeeOther)
	} else {
		http.Error(w, "Sign in first", http.StatusUnauthorized)
	}
	return false
}

func (a *auth) discover(ctx context.Context) (*oidc.Provider, *oauth2.Config, error) {
	a.mu.Lock()
	defer a.mu.Unlock()
	if a.provider == nil {
		provider, err := oidc.NewProvider(oidc.ClientContext(ctx, a.client), a.issuer)
		if err != nil {
			return nil, nil, err
		}
		a.provider = provider
	}
	config := a.oauth
	config.Endpoint = a.provider.Endpoint()
	return a.provider, &config, nil
}

// start sends the browser to the provider. ?return_to=/path is where the person lands afterwards.
func (a *auth) start(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Cache-Control", "no-store")
	returnTo := localPath(r.URL.Query().Get("return_to"))
	_, config, err := a.discover(r.Context())
	if err != nil {
		log.Print("sign-in failed: the identity provider is unreachable")
		notice(w, http.StatusBadGateway, "Sign-in isn’t answering", "The party’s sign-in can’t be reached right now. Try again in a minute.", returnTo)
		return
	}
	f := flow{
		State:    rand.Text(),
		Nonce:    rand.Text(),
		Verifier: oauth2.GenerateVerifier(),
		ReturnTo: returnTo,
		Expires:  time.Now().Add(flowLifetime),
	}
	a.write(w, flowCookie, f, flowLifetime)
	http.Redirect(w, r, config.AuthCodeURL(f.State, oidc.Nonce(f.Nonce), oauth2.S256ChallengeOption(f.Verifier)), http.StatusSeeOther)
}

// callback finishes the sign-in when the provider sends the person back with a code.
func (a *auth) callback(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Cache-Control", "no-store")
	f := flow{ReturnTo: "/"}
	err := a.read(r, flowCookie, &f)
	http.SetCookie(w, cookie(flowCookie, "", -1))
	if err != nil || time.Now().After(f.Expires) {
		err = errors.New("no sign-in in progress, or it expired")
	} else {
		err = a.verify(r, f)
	}
	if err != nil && a.signedIn(r) {
		// Two tabs signed in at once and the other one finished, or someone reloaded this address
		http.Redirect(w, r, f.ReturnTo, http.StatusSeeOther)
		return
	}
	if err != nil {
		// verify returns fixed texts: provider errors can echo the code or tokens
		log.Printf("sign-in failed: %v", err)
		notice(w, http.StatusBadRequest, "That didn’t sign you in", "Ham Trainers is for party members. Sign in with your ACP account.", f.ReturnTo)
		return
	}
	a.write(w, sessionCookie, session{Expires: time.Now().Add(sessionLifetime)}, sessionLifetime)
	http.Redirect(w, r, f.ReturnTo, http.StatusSeeOther)
}

func (a *auth) verify(r *http.Request, f flow) error {
	query := r.URL.Query()
	if subtle.ConstantTimeCompare([]byte(query.Get("state")), []byte(f.State)) != 1 {
		return errors.New("the state doesn't match")
	}
	code := query.Get("code")
	if code == "" {
		return errors.New("the provider sent no code")
	}
	ctx := oidc.ClientContext(r.Context(), a.client)
	provider, config, err := a.discover(ctx)
	if err != nil {
		return errors.New("the identity provider is unreachable")
	}
	token, err := config.Exchange(ctx, code, oauth2.VerifierOption(f.Verifier))
	if err != nil {
		return errors.New("the token request failed")
	}
	raw, _ := token.Extra("id_token").(string)
	idToken, err := provider.Verifier(&oidc.Config{ClientID: config.ClientID}).Verify(ctx, raw)
	if err != nil {
		return errors.New("the ID token is invalid")
	}
	if subtle.ConstantTimeCompare([]byte(idToken.Nonce), []byte(f.Nonce)) != 1 {
		return errors.New("the nonce doesn't match")
	}
	return nil
}

// localPath returns path if it is a path on this site, or "/". It refuses //host and /\host, which
// browsers treat as other sites.
func localPath(path string) string {
	if !strings.HasPrefix(path, "/") || strings.HasPrefix(path, "//") || strings.Contains(path, `\`) {
		return "/"
	}
	for _, r := range path {
		if r <= ' ' || r > '~' {
			return "/"
		}
	}
	return path
}

// write sets a cookie to the encrypted JSON of v. The cookie name is authenticated too, so the value
// of one cookie can't be used as another.
func (a *auth) write(w http.ResponseWriter, name string, v any, lifetime time.Duration) {
	plain, err := json.Marshal(v)
	if err != nil {
		panic(err)
	}
	nonce := make([]byte, a.cookies.NonceSize())
	_, _ = rand.Read(nonce)
	sealed := a.cookies.Seal(nonce, nonce, plain, []byte(name))
	http.SetCookie(w, cookie(name, base64.RawURLEncoding.EncodeToString(sealed), int(lifetime.Seconds())))
}

func (a *auth) read(r *http.Request, name string, v any) error {
	c, err := r.Cookie(name)
	if err != nil {
		return err
	}
	sealed, err := base64.RawURLEncoding.DecodeString(c.Value)
	if err != nil {
		return err
	}
	size := a.cookies.NonceSize()
	if len(sealed) < size {
		return errors.New("the cookie is too short")
	}
	plain, err := a.cookies.Open(nil, sealed[:size], sealed[size:], []byte(name))
	if err != nil {
		return err
	}
	return json.Unmarshal(plain, v)
}

func cookie(name, value string, maxAge int) *http.Cookie {
	return &http.Cookie{
		Name:     name,
		Value:    value,
		Path:     "/",
		MaxAge:   maxAge,
		Secure:   true,
		HttpOnly: true,
		SameSite: http.SameSiteLaxMode,
	}
}

// notice is a page of its own, with a link to returnTo: that opens the offline copy, or starts the
// sign-in again when there is none. The home screen app has no address bar to retry from.
func notice(w http.ResponseWriter, status int, title, text, returnTo string) {
	header := w.Header()
	header.Set("Content-Type", "text/html; charset=utf-8")
	header.Set("Content-Security-Policy", policyFor(nil))
	w.WriteHeader(status)
	_, _ = fmt.Fprintf(w, `<!DOCTYPE html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>%[1]s</title>
<style>
body{margin:0;min-height:100svh;display:grid;align-content:center;justify-items:start;gap:20px;padding:24px;box-sizing:border-box;background:#ff9e45;color:#2a0f1e;font:18px/1.5 system-ui,sans-serif}
h1{margin:0;font-size:34px;line-height:1.1;text-wrap:balance}
p{margin:0;max-width:34ch}
a{padding:14px 24px;border-radius:20px;background:#2a0f1e;color:#ff9e45;font-weight:600;text-decoration:none}
</style>
<h1>%[1]s</h1>
<p>%[2]s</p>
<a href="%[3]s">Open Ham Trainers</a>
</html>
`, title, text, html.EscapeString(returnTo))
}
