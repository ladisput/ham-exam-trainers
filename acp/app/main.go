// Ham Trainers: serves the exam trainers in site/ as an ACP.us app.
//
// The trainers run entirely in the browser and keep progress on each person's device, so the server
// has no database. It signs members in, sends the pages with a Content Security Policy that allows
// exactly their own inline scripts, and passes page errors on to the platform's GlitchTip.
package main

import (
	"context"
	"embed"
	"errors"
	"io/fs"
	"log"
	"net"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/getsentry/sentry-go"
)

// `all:` keeps files whose names start with an underscore, such as families/_index.json
//
//go:embed all:site
var embedded embed.FS

func main() {
	if err := run(); err != nil {
		sentry.CaptureException(err)
		sentry.Flush(2 * time.Second)
		log.Fatal(err)
	}
}

func run() error {
	// Reads SENTRY_DSN, SENTRY_ENVIRONMENT and SENTRY_RELEASE. Without a DSN it sends nothing
	if err := sentry.Init(sentry.ClientOptions{BeforeSend: withoutRequest}); err != nil {
		return err
	}
	defer sentry.Flush(2 * time.Second)

	site, err := fs.Sub(embedded, "site")
	if err != nil {
		return err
	}
	// Only a local run, which listens on this computer alone, may go without sign-in
	var signIn *auth
	if os.Getenv("SOCKET_PATH") != "" || os.Getenv("ACP_OIDC_ISSUER") != "" {
		if signIn, err = newAuth(os.Getenv); err != nil {
			return err
		}
	}
	handler, err := newHandler(site, reportToSentry, signIn)
	if err != nil {
		return err
	}
	listener, err := listen()
	if err != nil {
		return err
	}
	log.Printf("listening on %s", listener.Addr())

	server := &http.Server{
		Handler:           handler,
		ReadHeaderTimeout: 10 * time.Second,
		ReadTimeout:       30 * time.Second,
		IdleTimeout:       2 * time.Minute,
	}
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()
	stopped := make(chan error, 1)
	go func() {
		<-ctx.Done()
		deadline, cancel := context.WithTimeout(context.Background(), 10*time.Second)
		defer cancel()
		stopped <- server.Shutdown(deadline)
	}()
	if err := server.Serve(listener); !errors.Is(err, http.ErrServerClosed) {
		return err
	}
	return <-stopped
}

// listen uses the platform's Unix socket, or a local port when you run the app yourself.
func listen() (net.Listener, error) {
	socket := os.Getenv("SOCKET_PATH")
	if socket == "" {
		port := os.Getenv("PORT")
		if port == "" {
			port = "8080"
		}
		return net.Listen("tcp", "127.0.0.1:"+port)
	}
	// A socket left behind by a crash would block the next start
	if err := os.Remove(socket); err != nil && !errors.Is(err, fs.ErrNotExist) {
		return nil, err
	}
	return net.Listen("unix", socket)
}
