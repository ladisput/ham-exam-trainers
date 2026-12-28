# The first pull request to the app registry

`tools/acp.py register` makes most of it. Two more edits are needed once, both in files the platform maintainer owns:

1. `policy/developers.nix`: add Brooke's Forgejo username, in alphabetical order. The list of SSH keys can be empty (`[ ]`):
   keys only decrypt an app's secrets, and this app has none. The checks pass that way. The same username goes in
   `maintainers` in `registry/ham-trainers/default.nix`.
2. `lib/app/spec.nix`, in the `scope.sharedData` message: `${config.scope.tenancy}` becomes `${toString config.scope.tenancy}`.
   Without it, no app without sign-in can be registered: evaluating the message fails with `cannot coerce null to a string`.
   Every app so far signs people in, so nobody has met it.

## Text for the pull request

**Add Ham Trainers**

Courses, practice runs and mock exams for the Technician, General and Extra amateur radio licenses, for the whole party at
`ham-trainers.acp.us`. Source: `acp-devs/ham-trainers`.

- A Go service without sign-in, database, secrets, egress or grants. Progress stays on each person's device.
- The app sends its own `script-src` (hashes of its inline scripts) and `style-src`. nginx serves the lesson files from the `static` package.
- Page errors go to GlitchTip through the app (`POST /errors`, same origin only, size and rate limited).
- `lib/app/spec.nix`: an app without OIDC has a null `scope.tenancy`, and `eval.nix` forces every assertion message, so this one
  failed with `cannot coerce null to a string`. `toString` fixes it.
- `policy/developers.nix`: adds the maintainer. No SSH key yet, since the app has no secrets.
