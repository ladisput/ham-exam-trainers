package main

import (
	"compress/gzip"
	"encoding/json"
	"io"
	"io/fs"
	"net/http"
	"net/http/httptest"
	"path"
	"regexp"
	"strings"
	"testing"
	"time"
)

func handler(t *testing.T, report func(pageError)) (http.Handler, fs.FS) {
	t.Helper()
	site, err := fs.Sub(embedded, "site")
	if err != nil {
		t.Fatal(err)
	}
	h, err := newHandler(site, report, nil)
	if err != nil {
		t.Fatal(err)
	}
	return h, site
}

func get(h http.Handler, target string, headers ...string) *httptest.ResponseRecorder {
	r := httptest.NewRequest(http.MethodGet, target, nil)
	for i := 0; i < len(headers); i += 2 {
		r.Header.Set(headers[i], headers[i+1])
	}
	w := httptest.NewRecorder()
	h.ServeHTTP(w, r)
	return w
}

func TestEveryFileInTheOfflineCopiesIsServed(t *testing.T) {
	h, site := handler(t, nil)
	workers, err := fs.Glob(site, "radio/*/sw.js")
	if err != nil || len(workers) != 3 {
		t.Fatalf("want 3 trainers, got %v (%v)", workers, err)
	}
	workers = append(workers, "sw.js")
	for _, worker := range workers {
		source, _ := fs.ReadFile(site, worker)
		list := regexp.MustCompile(`(?s)const FILES = (\[.*?\]);`).FindSubmatch(source)
		var files []string
		if err := json.Unmarshal(list[1], &files); err != nil {
			t.Fatal(err)
		}
		for _, name := range files {
			target := path.Join("/", path.Dir(worker), name)
			if strings.HasSuffix(name, "/") && target != "/" {
				target += "/"
			}
			if w := get(h, target); w.Code != http.StatusOK {
				t.Errorf("%s: %d", target, w.Code)
			}
		}
	}
}

// The registry only accepts 'self', hashes and nonces in script-src, and one plain header.
func TestPagePolicyFitsTheRegistry(t *testing.T) {
	h, _ := handler(t, nil)
	allowed := regexp.MustCompile(`^script-src 'self'( 'sha256-[A-Za-z0-9+/=]+')+; style-src 'self' 'unsafe-inline'$`)
	for _, page := range []string{"/", "/radio/", "/radio/technician/", "/radio/general/", "/radio/extra/"} {
		w := get(h, page)
		if policy := w.Header().Get("Content-Security-Policy"); !allowed.MatchString(policy) {
			t.Errorf("%s: %q", page, policy)
		}
		if strings.Count(w.Body.String(), "<script") != strings.Count(w.Header().Get("Content-Security-Policy"), "sha256-") {
			t.Errorf("%s: a script has no hash", page)
		}
		if !strings.Contains(w.Body.String(), "sendBeacon('/errors'") {
			t.Errorf("%s: doesn't report its errors", page)
		}
	}
}

func TestCompressionAndCaching(t *testing.T) {
	h, _ := handler(t, nil)
	plain := get(h, "/radio/extra/")
	zipped := get(h, "/radio/extra/", "Accept-Encoding", "gzip, br")
	reader, err := gzip.NewReader(zipped.Body)
	if err != nil {
		t.Fatal(err)
	}
	body, err := io.ReadAll(reader)
	if err != nil || string(body) != plain.Body.String() {
		t.Error("the compressed page differs from the plain one")
	}
	if w := get(h, "/radio/extra/", "Accept-Encoding", "gzip", "If-None-Match", zipped.Header().Get("ETag")); w.Code != http.StatusNotModified {
		t.Errorf("unchanged page: %d", w.Code)
	}
}

func TestRedirectAndNotFound(t *testing.T) {
	h, _ := handler(t, nil)
	if w := get(h, "/radio/general"); w.Code != http.StatusMovedPermanently || w.Header().Get("Location") != "/radio/general/" {
		t.Errorf("/radio/general: %d %s", w.Code, w.Header().Get("Location"))
	}
	if w := get(h, "/nope"); w.Code != http.StatusNotFound {
		t.Errorf("/nope: %d", w.Code)
	}
}

func TestErrorReports(t *testing.T) {
	var got []pageError
	h, _ := handler(t, func(e pageError) { got = append(got, e) })
	post := func(body, from string) int {
		r := httptest.NewRequest(http.MethodPost, "/errors", strings.NewReader(body))
		r.Header.Set("Sec-Fetch-Site", from)
		w := httptest.NewRecorder()
		h.ServeHTTP(w, r)
		return w.Code
	}
	if code := post(`{"message":"boom","page":"/radio/extra/"}`, "same-origin"); code != http.StatusNoContent || len(got) != 1 || got[0].Message != "boom" {
		t.Errorf("report: %d %v", code, got)
	}
	if code := post(`{"message":"boom"}`, "cross-site"); code != http.StatusForbidden {
		t.Errorf("another site: %d", code)
	}
	if code := post(`{"message":"`+strings.Repeat("x", maxErrorBytes)+`"}`, "same-origin"); code != http.StatusBadRequest {
		t.Errorf("too long: %d", code)
	}
	if len(got) != 1 {
		t.Errorf("refused reports were passed on: %d", len(got))
	}
}

func TestLimiter(t *testing.T) {
	l := limiter{perMinute: 2}
	now := time.Date(2026, 1, 1, 0, 0, 0, 0, time.UTC)
	if !l.allow(now) || !l.allow(now) || l.allow(now) || !l.allow(now.Add(time.Minute)) {
		t.Error("want two a minute")
	}
}
