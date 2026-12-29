# The first pull request to the app registry

`tools/acp.py register` makes most of it. One more edit is needed once: in `policy/developers.nix`, add the maintainer's Forgejo
username, in alphabetical order. The list of SSH keys can be empty (`[ ]`): keys only decrypt secrets kept in the registry, and this
app has none. The same username goes in `maintainers` in `registry/ham-trainers/default.nix`.

## Text for the pull request

**Add Ham Trainers**

Courses, practice runs and mock exams for the Technician, General and Extra amateur radio licenses, for all members, at
`ham-trainers.acp.us`. Source: https://forgejo.acp.us/acp-devs/ham-trainers (`site/` is generated; its README says from what).

- A Go service with OIDC sign-in, open to every member (`cadreOnly = false`). It only requests `openid` and stores nothing about
  people: the session is an encrypted cookie with an expiry, and progress stays on each person's device. No database, egress or grants.
- A sign-in lasts 7 days, longer than the template's 12 hours, because people open it from the home screen with weak or no signal.
  An offline copy on the device keeps working after that. I can shorten it if you'd rather.
  There is no sign-out button, as the app shows nothing personal.
- No `assets` package, since nginx would serve those files without a sign-in. The app serves them itself.
- The app sends its own `script-src` (hashes of its inline scripts) and `style-src`.
- Page errors go to GlitchTip through the app (`POST /errors`, size and rate limited). The pages use a few lines of their own
  for this instead of a browser SDK with a tunnel.
- `policy/developers.nix`: adds me as a developer. No SSH key yet, since the app has no `.age` secrets.

`nix fmt -- --ci` and `nix flake check --no-build` pass here, and so do the app's own built checks (x86_64-linux). Every page was
opened at 375px in Chromium behind stand-ins for nginx and the sign-in. It hasn't run on staging or against the real sign-in yet.
