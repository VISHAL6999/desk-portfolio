# The older demo and the current Desk

Written in Step 03B.1 for finding B-11. No file was deleted, and the older demo itself was not changed.

## Which one counts

| Page | File | What it is |
|---|---|---|
| **Desk, current** | `virtual-company/desk/new.html`, opened inside `virtual-company/index.html` | The version that counts. It has the identity check, the CSM approval, the safe replies and the history. |
| Desk, older look | `virtual-company/desk/index.html` | The same code and the same rules, with the older design. It is built together with the current one. |
| **Older demo** | `csm-request-desk/index.html` | A stand-alone demo with sample data. It was made before the approval rules, so it does **not** follow them. |

## Why the older demo stays

`virtual-company/desk-src/build.py` reads `csm-request-desk/index.html` as its starting point and adds the current rules to it. Without that file, Desk can't be built. The tests of the older demo (`node tests/run.cjs original`) need it too.

## How the two are kept apart

- The virtual company opens only the files in `virtual-company/desk/`. It has no link to the older demo, and the older demo has no link to Desk.
- `node tests/serve.cjs` serves the current Desk only. The older demo isn't reachable there.
- `node tests/serve.cjs --legacy` serves the older demo alone, on another port. Browsers keep the saved data of the two apart that way. While it is served, a line at the top says that this is the older demo and not the current Desk. The line isn't in the file.
- The older demo listens to no messages from the virtual company and sends none. It can't make a ticket in the simulated Salesforce, send a simulated email, or change an approval or a saved day in Desk.

The tests S-34, S-34b and the ones next to them in `tests/safety/mobile-legacy.test.cjs` check this.

## What this doesn't solve

- If somebody opens `csm-request-desk/index.html` directly from the folder, there is no label. A label in the file would change the original demo, and Vishal asked to leave that as it is.
- Inside the older demo, its own sample messages still follow the older rules. That only changes sample data on that page.
- The copy that was published earlier on claude.ai wasn't changed in this step.

## Later

When Desk no longer needs the older file as a starting point, the shared parts can move into `virtual-company/desk-src/`, and the older demo can become a plain archive. This is not part of Step 03B.1.
