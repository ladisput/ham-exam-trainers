# The ACP.us party app

The trainers as an app on the party's own platform, at `ham-trainers.acp.us`. The public website
(https://ham-trainers.pages.dev/) is separate and stays as it is.

| Where | What |
|---|---|
| `app/` | The app's repository on the party's Forgejo (`acp-devs/ham-trainers`), minus the pages: a small Go server, its Nix build, license and docs |
| `registry/ham-trainers/` | The app's entry in the party's app registry (`acp-devs/app-registry`): address, name, icon, which files the platform serves |
| `tools/acp.py` | `export` puts `app/` and the website together; `register` adds that commit to the registry |
| `tools/test_acp.py` | Runs the built app as the platform does and opens every page |

Why a server at all: the platform refuses inline scripts and styles unless the app itself allows them, page by page, and
wants page errors sent to its error tracker. Everything else is the website, unchanged.

## Releasing a change

1. `python3 tools/web.py build`, then `python3 tools/acp.py export <clone of ham-trainers>`.
2. In that clone: `nix flake check`, build both packages, run `tools/test_acp.py` for each exam, commit, push.
3. `python3 tools/acp.py register <clone of app-registry> <clone of ham-trainers>`, commit on a branch, open a pull request.
   The app's maintainers can merge their own version bumps once CI passes.

If `go.mod` changes, `nix flake check` prints the new `vendorHash` for `app/flake.nix`.

## Facts that are easy to get wrong

- The registry's rules live in its `GUIDELINES.md` and `lib/app/spec.nix`; read those again before changing the entry.
- The app's ID in `registry/ham-trainers/default.nix` may never change.
- The app has no sign-in, so anyone with the address can open it, like the website.
- Progress is per address: people coming from the website move theirs with the backup code (More tab).
- The forge repository can't contain Python (the registry refuses it without a grant), so it gets the built pages, not the tools.
