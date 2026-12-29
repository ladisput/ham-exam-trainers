package main

import (
	"encoding/json"
	"log"
	"net/http"
	"sync"
	"time"

	"github.com/getsentry/sentry-go"
)

// pageError is an unhandled error in a trainer page. The browser can't reach GlitchTip itself, so
// each page posts its errors here (see report.html). It carries no account, address or headers.
type pageError struct {
	Message string `json:"message"`
	Stack   string `json:"stack"`
	Page    string `json:"page"`
}

const (
	maxErrorBytes      = 16 << 10
	maxErrorsPerMinute = 30
)

func errorHandler(report func(pageError)) http.Handler {
	limit := limiter{perMinute: maxErrorsPerMinute}
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if site := r.Header.Get("Sec-Fetch-Site"); site != "" && site != "same-origin" {
			http.Error(w, "Forbidden", http.StatusForbidden)
			return
		}
		var e pageError
		if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, maxErrorBytes)).Decode(&e); err != nil || e.Message == "" {
			http.Error(w, "Bad request", http.StatusBadRequest)
			return
		}
		if limit.allow(time.Now()) {
			report(e)
		}
		w.WriteHeader(http.StatusNoContent)
	})
}

// limiter keeps one broken page, or a prankster, from flooding GlitchTip.
type limiter struct {
	perMinute int

	mu     sync.Mutex
	minute time.Time
	count  int
}

func (l *limiter) allow(now time.Time) bool {
	l.mu.Lock()
	defer l.mu.Unlock()
	if minute := now.Truncate(time.Minute); !minute.Equal(l.minute) {
		l.minute, l.count = minute, 0
	}
	l.count++
	return l.count <= l.perMinute
}

func reportToSentry(e pageError) {
	event := sentry.NewEvent()
	event.Level = sentry.LevelError
	event.Message = e.Message
	event.Tags = map[string]string{"source": "browser", "page": e.Page}
	event.Contexts = map[string]sentry.Context{"browser": {"stack": e.Stack}}
	sentry.CaptureEvent(event)
}

// withoutRequest drops request details, such as addresses and headers, from every event.
func withoutRequest(event *sentry.Event, _ *sentry.EventHint) *sentry.Event {
	event.Request = nil
	event.User = sentry.User{}
	return event
}

func recoverPanics(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		defer func() {
			if err := recover(); err != nil {
				sentry.CurrentHub().Recover(err)
				log.Printf("panic: %v", err)
				http.Error(w, "Something went wrong", http.StatusInternalServerError)
			}
		}()
		next.ServeHTTP(w, r)
	})
}
