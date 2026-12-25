# Step 03B.1: the right recipient, one ticket, honest messages

## The three rules

1. **An answer goes to the person who wrote.** If this person has no mailbox, the text stays a draft. Desk never chooses somebody else. The CSM can, with an explicit yes, and only from the directory of the same customer.
2. **One Salesforce ticket is one ticket on Desk.** Only the same ticket number and the same customer count, never similar words.
3. **Desk says "received" only when the other side has said so.**

## Where it is

| Part | File |
|---|---|
| Who gets an answer, sending, confirmation, changing the recipient | `desk-src/reply.js`, module `Reply`. `Reply.blocks(id)` must be empty before a message leaves |
| Joining two entries, conflicts, words about delivery | `desk-src/live.js`: `merge`, `unite`, `clash`, `told`, `received` |
| All original messages of a ticket, all attempts | `desk-src/gate.js`: `ofTicket`, `draftsOf`, `tries` |
| What the CSM sees | `desk-src/trace.js`, `desk-src/ui/6-panel.js`, `desk-src/trace.css` |
| One stack for notifications | `desk-src/look.py`, `desk-src/look.css`, `desk-src/ui/9-shell.js` |
| The simulated mailbox: takes each message once, checks the customer, answers | `virtual-company/index.html`, `virtual-company/engine.js` |

## The people around a message

| Word | Meaning |
|---|---|
| Wrote first | The original sender, with name, address, way, message and thread number. Never changes |
| Goes to | Who gets this answer |
| Main contact | The customer's usual contact. Shown when it is somebody else, with "Doesn't get this message" |
| Reported it too | Others whose reports ended in the same ticket |
| Copy asked for, Asks for answers to | From the email. Shown, never used |

A colleague gets messages on a separate way (`staffOut`). A message to a customer and a message to a department can't be mixed up.

## The states of a message or ticket

| State | On the screen |
|---|---|
| Waiting for approval | In Approvals |
| Approved, sending | "Sending ticket to Support. Waiting for delivery confirmation." |
| Confirmation is late | "Ticket submission is being confirmed." Desk asks with the same number and never sends again by itself |
| Received | "Support received the ticket." |
| Failed | The reason, the unchanged draft and a way to send again |
| Needs a check | In Needs Review, when a ticket number doesn't fit |

A new recipient or a new text needs a new approval. A second attempt with the same text and the same person uses the same number.

## What is saved

- `S.outs`: each message to a customer, with writer, recipient, text, who approved it, each attempt, the confirmation or the reason.
- `S.to`: a recipient the CSM chose, who chose it and when.
- `r.also`, `r.msgs2`: the other drafts and messages of a joined ticket.
- `p.out.tries`, `p.out.okAt`: attempts and confirmation of a ticket.

Older saves open without a migration. If they hold two entries for one ticket, they are joined when Desk opens, and the history says so.

## Earlier tests

None was changed or removed. All 134 pass as they were.

## Known limits

- The virtual company has one contact per customer (V-09). In a normal shift, an answer to an unknown person therefore always stays a draft. The tests add invented contacts such as James Wilson.
- The CSM confirms that somebody may read a message. Desk can't check that.
- The calendar can invite only the main contact, and says so.
- If a ticket number belongs to two customers, Desk keeps both entries and asks. A person has to decide.
- After a reload during the few seconds of sending, the message counts as "not confirmed" until the mailbox answers.
