# Ham Trainers

Courses, practice runs and mock exams for the three US amateur radio licenses (Technician, General and
Amateur Extra), at `ham-trainers.acp.us`. They work on a phone, install to the home screen and work offline.

The trainers run entirely in the browser. Progress stays on the person's own device, so the app has no
sign-in, no database and no secrets. A small Go server:

- sends the pages with a `Content-Security-Policy` that allows only their own inline scripts, by hash
- passes unhandled page errors to GlitchTip (`errors.go`), without anything about the person

Lesson files, pictures and fonts are in the `static` package, which the platform's nginx serves itself.

## Running it

```sh
nix develop
go run .    # http://localhost:8080
go test ./...
nix flake check    # builds the app as the platform does, and runs the tests
```

## Changing it

`site/` is generated. Lessons, questions and design are edited in the maintainer's own
trainer project, which is private and exports this repository. To report a mistake or ask for a change, open an
issue here.

After a change merges here, put its commit in the `app-ham-trainers` input of the
[app registry](https://forgejo.acp.us/acp-devs/app-registry) (`flake.nix`), run `nix flake lock` there, and
open a pull request.

## Licenses

`LICENSE` covers the app. `THIRD-PARTY.md` lists what others made.
