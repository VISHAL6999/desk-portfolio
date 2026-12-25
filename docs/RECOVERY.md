# Recovery

There are three ways back. None of them touches your current work.

## 1. Look at the baseline

```
git show desk-baseline-v1.0.0 --stat
git show desk-baseline-v1.0.0:virtual-company/engine.js
git diff desk-baseline-v1.0.0 -- virtual-company csm-request-desk
```

The last command shows every difference between the baseline and your files now.

## 2. Get the baseline into another folder

```
mkdir ../desk-restored
git archive desk-baseline-v1.0.0 | tar -x -C ../desk-restored
```

To take back a single file, copy it from that folder after comparing it.

## 3. From the backup, if the repository is lost

The backup is in the project's shared folder, in `backups/`:

- `Desk-Baseline-Backup-2026-12-23-181834.zip`: all original files, with `MANIFEST.csv` (path, size, checksum) and `SHA256SUMS`.
- `Desk-repository-….bundle`: the whole repository with its history.

```
unzip Desk-Baseline-Backup-2026-12-23-181834.zip -d ../desk-restored
cd ../desk-restored/Desk-Baseline-Backup-2026-12-23-181834
sha256sum -c SHA256SUMS          (on a Mac: shasum -a 256 -c SHA256SUMS)
```

Every line must say OK. For the bundle: `git clone Desk-repository-….bundle desk`.

## 4. The version after Step 03B.1

```
sha256sum -c Desk-repository-….bundle.sha256
git bundle verify Desk-repository-….bundle        (inside any Git folder)
git clone -b fix/03b1-communication-safety-and-reliability Desk-repository-….bundle desk-restored
cd desk-restored && node tests/run.cjs all
```

To go back to the state before it, use the tag `recovery/step-03b-verified` in a new folder: `git worktree add ../desk-03b recovery/step-03b-verified`.

## Don't

- Don't unpack over the project folder. Always use a new one.
- Don't use `git reset --hard`, `git clean -fd` or a forced push. They destroy work that isn't saved.

## Good to know

- If Git says "dubious ownership" in the shared folder, trust it for one command only: `git -c safe.directory="$(pwd -P)" status`.
- Saved days on claude.ai and in a browser are not in the backup.
