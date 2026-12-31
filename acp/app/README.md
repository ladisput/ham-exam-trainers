# Red Loom

Courses and practice exams in practical skills, at `redloom.acp.us`. They work on a phone, install to the home
screen and work offline. The first course is ham radio: lessons, practice runs and mock exams for the three US
amateur radio licenses (Technician, General and Amateur Extra). More courses join this same app.

| Folder | What |
| --- | --- |
| `site/` | The front page, which lists the courses |
| `site/radio/` | The ham radio course, with one trainer per license |

The courses run entirely in the browser. Progress stays on the person's own device, so the app has no
database. A small Go server:

- signs people in with their ACP account (`auth.go`), which only active members have. It keeps nothing about
  who they are: the session is an encrypted cookie that holds only when it ends, after 7 days
- sends the pages with a `Content-Security-Policy` that allows only their own inline scripts, by hash
- passes unhandled page errors to GlitchTip (`errors.go`), without anything about the person

Everything needs a sign-in except the manifests and home screen icons, which browsers fetch without cookies.
That's why there is no assets package: the platform's nginx would serve its files to anyone.

Each trainer, and the front page, keeps an offline copy on the device after the first visit. It opens without a connection, and also
after the sign-in has run out. With a connection, the page then sends the person to sign in again, once per visit
until it works (`report.html`, which the export puts in every page). New versions only download while signed in.

## Running it

```sh
nix develop
go run .    # http://localhost:8080, without sign-in unless ACP_OIDC_ISSUER is set
go test ./...
nix flake check    # builds the app as the platform does, and runs the tests
```

## Changing it

`site/` is generated. Lessons, questions and design are edited in the maintainer's own
course project, which is private and exports this repository. To report a mistake or ask for a change, open an
issue here.

After a change merges here, put its commit in the `app-redloom` input of the
[app registry](https://forgejo.acp.us/acp-devs/app-registry) (`flake.nix`), run `nix flake lock` there, and
open a pull request.

## Licenses

`LICENSE` covers the app. `THIRD-PARTY.md` lists what others made.
