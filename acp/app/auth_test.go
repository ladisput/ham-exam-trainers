package main

import (
	"crypto/rand"
	"crypto/rsa"
	"encoding/json"
	"io/fs"
	"net/http"
	"net/http/httptest"
	"net/url"
	"strings"
	"testing"
	"time"

	"github.com/go-jose/go-jose/v4"
	"golang.org/x/oauth2"
)

// provider is a stand-in for the ACP identity provider. Tests change claims to make it misbehave.
type provider struct {
	*httptest.Server
	key       *rsa.PrivateKey
	challenge string
	claims    map[string]any
}

func newProvider(t *testing.T) *provider {
	t.Helper()
	key, err := rsa.GenerateKey(rand.Reader, 2048)
	if err != nil {
		t.Fatal(err)
	}
	p := &provider{key: key}
	reply := func(w http.ResponseWriter, v any) {
		w.Header().Set("Content-Type", "application/json")
		_ = json.NewEncoder(w).Encode(v)
	}
	mux := http.NewServeMux()
	mux.HandleFunc("GET /.well-known/openid-configuration", func(w http.ResponseWriter, _ *http.Request) {
		reply(w, map[string]any{
			"issuer": p.URL, "authorization_endpoint": p.URL + "/authorize", "token_endpoint": p.URL + "/token",
			"jwks_uri": p.URL + "/jwks", "id_token_signing_alg_values_supported": []string{"RS256"},
		})
	})
	mux.HandleFunc("GET /jwks", func(w http.ResponseWriter, _ *http.Request) {
		reply(w, jose.JSONWebKeySet{Keys: []jose.JSONWebKey{{Key: &key.PublicKey, KeyID: "1", Algorithm: "RS256", Use: "sig"}}})
	})
	mux.HandleFunc("POST /token", func(w http.ResponseWriter, r *http.Request) {
		if r.PostFormValue("code") != "good" || oauth2.S256ChallengeFromVerifier(r.PostFormValue("code_verifier")) != p.challenge {
			http.Error(w, `{"error":"invalid_grant"}`, http.StatusBadRequest)
			return
		}
		signer, _ := jose.NewSigner(jose.SigningKey{Algorithm: jose.RS256, Key: jose.JSONWebKey{Key: p.key, KeyID: "1"}}, nil)
		payload, _ := json.Marshal(p.claims)
		signed, _ := signer.Sign(payload)
		idToken, _ := signed.CompactSerialize()
		reply(w, map[string]any{"access_token": "x", "token_type": "Bearer", "id_token": idToken})
	})
	p.Server = httptest.NewServer(mux)
	t.Cleanup(p.Close)
	return p
}

func members(t *testing.T, issuer string) http.Handler {
	t.Helper()
	env := map[string]string{
		"ACP_OIDC_ISSUER": issuer, "ACP_OIDC_CLIENT_ID": "ham", "ACP_OIDC_CLIENT_SECRET": "secret", "ACP_OIDC_SCOPES": "openid",
		"ACP_OIDC_REDIRECT_URI": "https://redloom.acp.us/auth/oidc/callback", "SESSION_KEY": strings.Repeat("k", 64),
	}
	signIn, err := newAuth(func(name string) string { return env[name] })
	if err != nil {
		t.Fatal(err)
	}
	site, err := fs.Sub(embedded, "site")
	if err != nil {
		t.Fatal(err)
	}
	h, err := newHandler(site, func(pageError) {}, signIn)
	if err != nil {
		t.Fatal(err)
	}
	return h
}

// begin starts a sign-in and returns the flow cookie and the state, with the provider ready to finish it.
func (p *provider) begin(t *testing.T, h http.Handler, returnTo string) (string, string) {
	t.Helper()
	w := get(h, "/auth/oidc?return_to="+url.QueryEscape(returnTo))
	to, err := url.Parse(w.Header().Get("Location"))
	if err != nil || w.Code != http.StatusSeeOther || !strings.HasPrefix(to.String(), p.URL+"/authorize?") {
		t.Fatalf("start: %d %s", w.Code, to)
	}
	q := to.Query()
	p.challenge = q.Get("code_challenge")
	p.claims = map[string]any{
		"iss": p.URL, "aud": "ham", "sub": "someone", "nonce": q.Get("nonce"), "exp": time.Now().Add(time.Minute).Unix(),
	}
	c := w.Result().Cookies()[0]
	return c.Name + "=" + c.Value, q.Get("state")
}

func sessionFrom(w *httptest.ResponseRecorder) string {
	for _, c := range w.Result().Cookies() {
		if c.Name == sessionCookie {
			return c.Name + "=" + c.Value
		}
	}
	return ""
}

func TestSignIn(t *testing.T) {
	p := newProvider(t)
	h := members(t, p.URL)
	flow, state := p.begin(t, h, "/radio/general/#lesson-gain")
	w := get(h, "/auth/oidc/callback?code=good&state="+state, "Cookie", flow)
	if w.Code != http.StatusSeeOther || w.Header().Get("Location") != "/radio/general/#lesson-gain" {
		t.Fatalf("callback: %d %s", w.Code, w.Header().Get("Location"))
	}
	for _, c := range w.Result().Cookies() {
		if !strings.HasPrefix(c.Name, "__Host-") || !c.Secure || !c.HttpOnly || c.Path != "/" || c.Domain != "" {
			t.Errorf("the platform would drop this cookie, or it's unsafe: %v", c)
		}
	}
	cookie := sessionFrom(w)
	for _, target := range []string{"/", "/radio/general/", "/radio/general/pool.json", "/radio/general/sw.js"} {
		if w := get(h, target, "Cookie", cookie); w.Code != http.StatusOK {
			t.Errorf("%s when signed in: %d", target, w.Code)
		}
	}
	if w := get(h, "/auth/session", "Cookie", cookie); w.Code != http.StatusNoContent {
		t.Errorf("session: %d", w.Code)
	}
	if w := get(h, "/auth/oidc/callback?code=good&state="+state, "Cookie", cookie); w.Code != http.StatusSeeOther || w.Header().Get("Location") != "/" {
		t.Errorf("callback again when signed in: %d", w.Code)
	}
	// A cookie of one kind can't stand in for the other
	if w := get(h, "/auth/session", "Cookie", sessionCookie+"="+strings.TrimPrefix(flow, flowCookie+"=")); w.Code != http.StatusUnauthorized {
		t.Errorf("flow cookie as a session: %d", w.Code)
	}
}

func TestSignedOutPeopleGetNothing(t *testing.T) {
	site, err := fs.Sub(embedded, "site")
	if err != nil {
		t.Fatal(err)
	}
	h := members(t, "http://127.0.0.1:1")
	expired := httptest.NewRecorder()
	signIn, _ := newAuth(func(string) string { return strings.Repeat("k", 64) })
	signIn.write(expired, sessionCookie, session{Expires: time.Now().Add(-time.Second)}, time.Hour)
	for who, cookie := range map[string]string{"no cookie": "", "forged": sessionCookie + "=AAAA", "expired": sessionFrom(expired)} {
		public := 0
		err := fs.WalkDir(site, ".", func(name string, entry fs.DirEntry, err error) error {
			if err != nil || entry.IsDir() {
				return err
			}
			w := get(h, "/"+name, "Cookie", cookie)
			if w.Code == http.StatusOK && isPublic(name) {
				public++
			} else if w.Code != http.StatusUnauthorized {
				t.Errorf("%s, %s: %d", who, name, w.Code)
			}
			return nil
		})
		if err != nil {
			t.Fatal(err)
		}
		if public != 16 { // a manifest and three icons, for the front page and each trainer
			t.Errorf("%s: %d public files", who, public)
		}
		if w := get(h, "/radio/extra/", "Cookie", cookie, "Sec-Fetch-Mode", "navigate"); w.Header().Get("Location") != "/auth/oidc?return_to=%2Fradio%2Fextra%2F" {
			t.Errorf("%s, opening a page: %d %s", who, w.Code, w.Header().Get("Location"))
		}
		if w := get(h, "/radio/extra/", "Cookie", cookie, "Sec-Fetch-Mode", "cors"); w.Code != http.StatusUnauthorized {
			t.Errorf("%s, saving the offline copy: %d", who, w.Code)
		}
	}
	r := httptest.NewRequest(http.MethodPost, "/errors", strings.NewReader(`{"message":"boom"}`))
	w := httptest.NewRecorder()
	if h.ServeHTTP(w, r); w.Code != http.StatusUnauthorized {
		t.Errorf("error report: %d", w.Code)
	}
}

func TestRefusedSignIns(t *testing.T) {
	p := newProvider(t)
	h := members(t, p.URL)
	for name, change := range map[string]func(query url.Values) (keepCookie bool){
		"no flow cookie":  func(url.Values) bool { return false },
		"wrong state":     func(q url.Values) bool { q.Set("state", "x"); return true },
		"wrong code":      func(q url.Values) bool { q.Set("code", "x"); return true },
		"access denied":   func(q url.Values) bool { q.Del("code"); q.Set("error", "access_denied"); return true },
		"wrong challenge": func(url.Values) bool { p.challenge = "x"; return true },
		"wrong nonce":     func(url.Values) bool { p.claims["nonce"] = "x"; return true },
		"another app":     func(url.Values) bool { p.claims["aud"] = "x"; return true },
		"another issuer":  func(url.Values) bool { p.claims["iss"] = "https://example.org"; return true },
		"expired token":   func(url.Values) bool { p.claims["exp"] = 1; return true },
	} {
		flow, state := p.begin(t, h, "/radio/extra/")
		q := url.Values{"code": {"good"}, "state": {state}}
		if !change(q) {
			flow = ""
		}
		w := get(h, "/auth/oidc/callback?"+q.Encode(), "Cookie", flow)
		if want := `<a href="/radio/extra/">`; flow != "" && !strings.Contains(w.Body.String(), want) {
			t.Errorf("%s: no way back to the offline copy", name)
		}
		if w.Code != http.StatusBadRequest || sessionFrom(w) != "" {
			t.Errorf("%s: %d", name, w.Code)
		}
	}
	key := p.key
	p.key, _ = rsa.GenerateKey(rand.Reader, 2048)
	flow, state := p.begin(t, h, "/")
	if w := get(h, "/auth/oidc/callback?code=good&state="+state, "Cookie", flow); w.Code != http.StatusBadRequest {
		t.Errorf("another key: %d", w.Code)
	}
	p.key = key
}

func TestNoticeWhenTheProviderIsDown(t *testing.T) {
	w := get(members(t, "http://127.0.0.1:1"), "/auth/oidc?return_to=/radio/general/%22%3E")
	if w.Code != http.StatusBadGateway || !strings.Contains(w.Body.String(), `<a href="/radio/general/&#34;&gt;">`) {
		t.Errorf("%d %s", w.Code, w.Body)
	}
}

func TestReturnToStaysOnThisSite(t *testing.T) {
	for path, want := range map[string]string{
		"/radio/general/": "/radio/general/", "": "/", "//example.org": "/", `/\example.org`: "/", "https://example.org": "/", "/a\nb": "/",
	} {
		if got := localPath(path); got != want {
			t.Errorf("%q: %q", path, got)
		}
	}
}

func TestSettings(t *testing.T) {
	if _, err := newAuth(func(string) string { return "" }); err == nil || !strings.Contains(err.Error(), "ACP_OIDC_ISSUER") {
		t.Errorf("without settings: %v", err)
	}
	if _, err := newAuth(func(string) string { return "short" }); err == nil {
		t.Error("a short key was accepted")
	}
}
