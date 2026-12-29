# The first pull request to the app registry

`tools/acp.py register` makes most of it. Two more edits are needed once, both in files the platform maintainer owns:

1. `policy/developers.nix`: add the maintainer's Forgejo username, in alphabetical order. The list of SSH keys can be empty (`[ ]`):
   keys only decrypt an app's secrets, and this app has none. The checks pass that way. The same username goes in
   `maintainers` in `registry/ham-trainers/default.nix`.
2. `lib/app/spec.nix`, in the `scope.sharedData` message: `${config.scope.tenancy}` becomes `${toString config.scope.tenancy}`.
   Without it, no app without sign-in can be registered: evaluating the message fails with `cannot coerce null to a string`.
   Every app so far signs people in, so nobody has met it.

## Text for the pull request

**Add Ham Trainers**

Courses, practice runs and mock exams for the Technician, General and Extra amateur radio licenses, at
`ham-trainers.acp.us`. Source: https://forgejo.acp.us/acp-devs/ham-trainers (`site/` is generated; its README says from what).

- A Go service without sign-in, database, secrets, egress or grants. There is no sign-in, so anyone with the link can open it.
  Progress stays on each person's device.
- The app sends its own `script-src` (hashes of its inline scripts) and `style-src`. nginx serves the lesson files from the
  `static` package.
- Page errors go to GlitchTip through the app (`POST /errors`, size and rate limited). The pages use a few lines of their own
  for this instead of a browser SDK with a tunnel.
- `lib/app/spec.nix`, in its own commit: fixes evaluating an app without OIDC. `scope.tenancy` is null for one, and an assertion
  message couldn't print it.
- `policy/developers.nix`: adds the maintainer. No SSH key yet, since the app has no secrets.

`nix fmt -- --ci` and `nix flake check --no-build` pass here, and so do the app's own built checks (x86_64-linux). Every page was
opened at 375px in Chromium behind a stand-in for the platform's nginx, not on staging.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
