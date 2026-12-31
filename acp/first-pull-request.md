# The first pull request to the app registry

`tools/acp.py register` makes most of it. One more edit is needed once: in `policy/developers.nix`, add the maintainer's Forgejo
username, in alphabetical order. The list of SSH keys can be empty (`[ ]`): keys only decrypt secrets kept in the registry, and this
app has none. The same username goes in `maintainers` in `registry/redloom/default.nix`.

## Text for the pull request

**Add Red Loom**

One app for skills courses and practice exams, for all members, at `redloom.acp.us`. The first course is ham radio: lessons, practice runs and mock exams for the Technician, General and Extra licenses. I plan to add more courses to this same app over time, as normal version bumps. Source: https://forgejo.acp.us/acp-devs/redloom (`site/` is generated; its README says from what).

This request was called "Add Ham Trainers" before. The app ID is the same. Since the rename, the app has a front page of its own, a look closer to the other ACP.us apps, a new logo, and more practice for the math questions. Ham radio moved to `/radio/`. The sign-in and the server's behavior are the same.

- A Go service with OIDC sign-in, open to every member (`cadreOnly = false`). It only requests `openid` and stores nothing about people: the session is an encrypted cookie with an expiry, and progress stays on each person's device. No database, egress or grants.
- A sign-in lasts 7 days, longer than the template's 12 hours, because people open it from the home screen with weak or no signal. An offline copy on the device keeps working after that. I can shorten it if you'd rather. There is no sign-out button, as the app shows nothing personal.
- No `assets` package, since nginx would serve those files without a sign-in. The app serves them itself.
- The app sends its own `script-src` (hashes of its inline scripts) and `style-src`.
- Page errors go to GlitchTip through the app (`POST /errors`, size and rate limited). The pages use a few lines of their own for this instead of a browser SDK with a tunnel.
- `policy/developers.nix`: adds me as a developer. No SSH key yet, since the app has no `.age` secrets.

`nix fmt -- --ci` and `nix flake check --no-build` pass here, and so do the app's own built checks (x86_64-linux). Every page was opened at 375px in Chromium behind stand-ins for nginx and the sign-in. It hasn't run on staging or against the real sign-in yet.
