# The ACP.us party app

Red Loom: all of Brooke's courses as one app on the party's own platform, at `redloom.acp.us`. The trainers are its first
course, under `/radio/`. The public website (https://ham-trainers.pages.dev/) is separate and stays as it is.

| Where | What |
|---|---|
| `app/` | The app's repository on the party's Forgejo (`acp-devs/redloom`), minus the pages: a small Go server, its Nix build, license and docs |
| `home/` | Red Loom's own front page, only in the party's version. `icon.svg` in `registry/redloom/` is the logo; the home screen icons are drawn from it |
| `registry/redloom/` | The app's entry in the party's app registry (`acp-devs/app-registry`): address, name, icon, sign-in |
| `tools/acp.py` | `export` puts `app/` and the website together; `register` adds that commit to the registry |
| `tools/test_acp.py` | Runs the built app as the platform does and opens every page |

Why a server at all: the platform refuses inline scripts and styles unless the app itself allows them, page by page, and
wants page errors sent to its error tracker. It also signs members in. Everything under `/radio/` is the website with Red Loom's look and navigation, and
a few words of its own on the front page (`PARTY` in `tools/acp.py`).

## Releasing a change

1. `python3 tools/web.py build`, then `python3 tools/acp.py export <clone of redloom>`.
2. In that clone: `nix flake check`, build the package, run `tools/test_acp.py` for each exam, commit, push.
3. `python3 tools/acp.py register <clone of app-registry> <clone of redloom>`, commit on a branch, open a pull request.
   The app's maintainers can merge their own version bumps once CI passes.

If `go.mod` changes, `nix flake check` prints the new `vendorHash` for `app/flake.nix`.

## Adding a course

Give it a folder of its own next to `radio/` in the export (`tools/acp.py`), a card in `home/index.html`, and, if it keeps progress, its
own localStorage key and its own service worker. It needs no new registry entry: it is one more version of this app.

## Facts that are easy to get wrong

- The registry's rules live in its `GUIDELINES.md` and `lib/app/spec.nix`; read those again before changing the entry.
- The app's ID in `registry/redloom/default.nix` may never change.
- Only party members can open it: the platform's sign-in only lets active members in (the registry's README, "OIDC claims").
- Don't give the registry entry an `assets` package. The platform's web server would hand those files to anyone, signed in or not.
- A sign-in lasts 7 days (`auth.go`). The offline copy keeps opening after that; with a connection it asks for a new sign-in once per visit.
- Nothing that goes to the party's Forgejo mentions Claude or links to a session (Brooke's choice): no such lines in commits, pull requests or files.
- Progress is per address: people coming from the website move theirs with the backup code (More tab).
- The forge repository can't contain Python (the registry refuses it without a grant), so it gets the built pages, not the tools.

## How courses are told apart

The front page will hold many courses, so each must be easy to find. `check()` in `tools/acp.py` stops the export when a rule is broken.

1. The name comes first: large, on a plain part of the band, at least 4.5:1 against it.
2. Every subject has a weave and an icon of its own, for good. No other subject ever gets them. A 13th subject needs a new weave in `WEAVES`.
3. Weaves differ in shape, not in detail: laid over each other any way, two weaves differ in at least a fifth of their threads.
4. Bands are white, red or black, the same in light and dark mode. The three differ in lightness by at least 3:1, so they work without color vision.
5. Neighbors never share a color: not in the full list, not with one group showing, not with a subject open. Subjects of a group stay together.
6. The licenses inside a subject share its weave, and the cloth gets longer from the first license to the last. A bar in the subject's color runs beside them.

For a new subject: put it at the end of its group, pick the color neither neighbor has, give it a free weave and a new icon in `ICONS`, and look at it at 375px.

## The ham radio pages' look

The public website's pages are the source. `tools/acp.py export` passes each one through `tools/acp_look.py`, which gives it Red Loom's look and adds `acp/look/trainer.css` (or `hub.css` for the ham radio front page). The public website is not affected. In that look:

- Black is for buttons, sliders and whatever is selected. Red is the brand, a wrong answer or the pass line. Green is right. Blue appears only inside drawings, where a lesson says "the blue line".
- The bar has Home, Courses, Practice, Topics and More. It sits at the bottom on phones and at the top on wide screens.
- Nobody is stopped by a welcome screen. "Help me choose" opens it.
