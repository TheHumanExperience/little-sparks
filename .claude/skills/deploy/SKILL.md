---
name: deploy
description: "Ship the working tree to little-sparks.in: checks, commit, push to main as TheHumanExperience, report the Pages run"
disable-model-invocation: true
argument-hint: "[what this change is, for the commit message]"
---

A push to `main` is a deploy: `.github/workflows/pages.yml` runs verify and smoke again, then publishes `dist/` to little-sparks.in. Every step ends on its own done line; reach it before starting the next.

## The push identity

Two identities, both required, neither the defaults of this machine:

- **Commit author** comes from the repo's local git config: `Devansh Sanghvi <devanshns92@gmail.com>`. The global config holds a work address that must never reach this repo's history.
- **Push account** is `TheHumanExperience`. The active `gh` account is a different one, so every remote git command carries this credential helper, and `gh` calls carry `GH_TOKEN`:

```bash
git -c credential.helper= -c credential.helper='!f(){ echo username=x-access-token; echo "password=$(gh auth token --user TheHumanExperience)"; }; f' <fetch|push> origin main
GH_TOKEN=$(gh auth token --user TheHumanExperience) gh <command> --repo TheHumanExperience/little-sparks
```

Leave the active `gh` account and the global git config as they are.

## Steps

1. **Scope.** Run `git branch --show-current`, `git status --short` and `git diff --stat`. Done when you are on `main` and can name every file that ships. On another branch, stop and ask. With nothing changed and nothing ahead of `origin/main`, report that and stop.

2. **Identity.** `git config --local --get user.email` prints `devanshns92@gmail.com`. Done when it does; otherwise stop and tell the user the one command that sets it.

3. **Checks.** Run `npm run verify` (about 3 minutes, so in the background) and `npm run smoke`. Done when both exit 0. On a failure, stop and show the failing lines. When the change touches nothing under `dist/`, `tests/`, `tools/`, `supabase/` or `verify*.cjs` (docs or `.claude/` only), you may skip this step; say so in the report.

4. **Review.** Walk REVIEW.md against the diff. Done when every checklist line is either satisfied or reported as not applicable to this change. A failing line stops the deploy.

5. **Commit.** Stage the files from step 1 by name. Write a plain, descriptive subject in the style of `git log`, and a body that says why, using `$ARGUMENTS` as the starting point when given. End with the session's attribution trailer. Done when `git log -1 --format='%h %an <%ae>'` shows the new commit with the step 2 identity.

6. **Sync.** Fetch `origin main` with the push identity. Done when `git rev-list --count HEAD..origin/main` is 0. When it is not, run `git rebase origin/main`; if the incoming commits touch any path from step 3's list, run step 3 again. A rebase conflict stops the deploy: run `git rebase --abort` and report the conflicting files.

7. **Push.** `push origin main` with the push identity, never with force. Done when git prints `<old>..<new>  main -> main`. A rejected push means `main` moved again: go back to step 6.

8. **Report.** Find the run: `gh run list --limit 1 --json headSha,status,url` with `GH_TOKEN`. Done when you have shown the user the commit hash, the run URL and its status. Report once and let the run finish on its own; the user follows it from the link.
