package main

import (
	"bytes"
	"compress/gzip"
	"crypto/sha256"
	"encoding/base64"
	"encoding/hex"
	"fmt"
	"io/fs"
	"net/http"
	"path"
	"regexp"
	"strings"
	"time"
)

// file is one file of the site, ready to send.
type file struct {
	body        []byte
	gzipped     []byte // nil when compressing doesn't help
	contentType string
	etag        string
	policy      string // Content-Security-Policy, for pages
}

var contentTypes = map[string]string{
	".css":         "text/css; charset=utf-8",
	".html":        "text/html; charset=utf-8",
	".js":          "text/javascript; charset=utf-8",
	".json":        "application/json",
	".png":         "image/png",
	".txt":         "text/plain; charset=utf-8",
	".webmanifest": "application/manifest+json",
	".woff2":       "font/woff2",
}

func loadSite(site fs.FS) (map[string]*file, error) {
	files := map[string]*file{}
	err := fs.WalkDir(site, ".", func(name string, entry fs.DirEntry, err error) error {
		if err != nil || entry.IsDir() {
			return err
		}
		body, err := fs.ReadFile(site, name)
		if err != nil {
			return err
		}
		contentType, known := contentTypes[path.Ext(name)]
		if !known {
			return fmt.Errorf("site/%s: add its type to contentTypes", name)
		}
		sum := sha256.Sum256(body)
		f := &file{body: body, contentType: contentType, etag: hex.EncodeToString(sum[:12])}
		if path.Ext(name) == ".html" {
			f.policy = policyFor(body)
		}
		if !strings.HasPrefix(contentType, "image/") && !strings.HasPrefix(contentType, "font/") {
			if f.gzipped, err = compress(body); err != nil {
				return err
			}
		}
		files["/"+name] = f
		if path.Base(name) == "index.html" {
			files["/"+strings.TrimSuffix(name, "index.html")] = f
		}
		return nil
	})
	return files, err
}

func compress(body []byte) ([]byte, error) {
	var out bytes.Buffer
	w, err := gzip.NewWriterLevel(&out, gzip.BestCompression)
	if err != nil {
		return nil, err
	}
	if _, err := w.Write(body); err != nil {
		return nil, err
	}
	if err := w.Close(); err != nil {
		return nil, err
	}
	return out.Bytes(), nil
}

var inlineScript = regexp.MustCompile(`(?s)<script>(.*?)</script>`)

// policyFor allows a page's own inline scripts by their hashes. The platform adds every other
// directive. Lessons set inline styles, which the registry lets an app allow for itself.
func policyFor(page []byte) string {
	scripts := []string{"script-src 'self'"}
	for _, match := range inlineScript.FindAllSubmatch(page, -1) {
		sum := sha256.Sum256(match[1])
		scripts = append(scripts, "'sha256-"+base64.StdEncoding.EncodeToString(sum[:])+"'")
	}
	return strings.Join(scripts, " ") + "; style-src 'self' 'unsafe-inline'"
}

// isPublic reports whether a file is served without signing in. Browsers fetch the manifest and the
// home screen icons without cookies. They hold only the trainer's name and picture.
func isPublic(name string) bool {
	return path.Ext(name) == ".webmanifest" || path.Ext(name) == ".png" && strings.Contains(path.Base(name), "icon")
}

// newHandler serves the site to people who are signed in, or to everyone when signIn is nil.
func newHandler(site fs.FS, report func(pageError), signIn *auth) (http.Handler, error) {
	files, err := loadSite(site)
	if err != nil {
		return nil, err
	}
	mux := http.NewServeMux()
	reports := errorHandler(report)
	mux.HandleFunc("POST /errors", func(w http.ResponseWriter, r *http.Request) {
		if signIn == nil || signIn.require(w, r) {
			reports.ServeHTTP(w, r)
		}
	})
	if signIn != nil {
		signIn.routes(mux)
	}
	mux.HandleFunc("GET /", func(w http.ResponseWriter, r *http.Request) {
		f, found := files[r.URL.Path]
		if !found {
			if _, isDirectory := files[r.URL.Path+"/"]; isDirectory {
				http.Redirect(w, r, r.URL.Path+"/", http.StatusMovedPermanently)
				return
			}
			http.NotFound(w, r)
			return
		}
		if signIn == nil || isPublic(r.URL.Path) || signIn.require(w, r) {
			f.serve(w, r)
		}
	})
	return recoverPanics(mux), nil
}

func (f *file) serve(w http.ResponseWriter, r *http.Request) {
	header := w.Header()
	header.Set("Content-Type", f.contentType)
	header.Set("X-Content-Type-Options", "nosniff")
	// Always ask whether there's a newer copy. The ETag makes the answer a tiny "not modified"
	header.Set("Cache-Control", "private, no-cache")
	if f.policy != "" {
		header.Set("Content-Security-Policy", f.policy)
	}
	body, etag := f.body, f.etag
	if f.gzipped != nil {
		header.Set("Vary", "Accept-Encoding")
		if strings.Contains(r.Header.Get("Accept-Encoding"), "gzip") {
			header.Set("Content-Encoding", "gzip")
			body, etag = f.gzipped, etag+"-gz"
		}
	}
	header.Set("ETag", `"`+etag+`"`)
	http.ServeContent(w, r, "", time.Time{}, bytes.NewReader(body))
}
