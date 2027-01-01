# Relay: onboarding

Status: plan accepted, 2026-12-31. The welcome screen and all six steps are built.

Related: [product.md](product.md) for scope, [architecture.md](architecture.md) for synchronization rules, [decisions.md](decisions.md) for choices (referenced as D1, D2, and so on).

## Goal

Take a new user from a verified account to an inbox showing their own recent mail. Onboarding has six steps, and the last one starts the first synchronization through Trigger.dev.

Each step must either collect something Relay needs or explain something the user is about to agree to.

## What exists today

| Part | State |
| --- | --- |
| Sign-up, sign-in, email verification | Built |
| Personal workspace | Built, created automatically when a session starts |
| `/continue` | Built. Opens `/inbox` once onboarding is complete, and `/onboarding` before that |
| `/onboarding` | Welcome screen with the six steps, their progress and a Continue button |
| Step 1, `/onboarding/profile` | Built |
| Step 2, `/onboarding/workspace` | Built |
| Step 3, `/onboarding/provider` | Built for Gmail, Outlook, Yahoo and other IMAP servers |
| Step 4, `/onboarding/permission` | Built. Asks again when the provider has withdrawn access |
| Step 5, `/onboarding/import` | Built for every provider |
| Step 6, `/onboarding/synchronization` | Built. Reads the progress every 4 seconds while mail is arriving |
| Inbox, `/inbox` | Only the message list, read-only, with the 50 latest conversations. The sidebar holds the navigation, the workspace switcher and a synchronization row that opens the sorting line. Reading and actions come later |
| First synchronization | Built for Gmail. Requests from other providers stay pending until their adapter exists |
| Recovery sweep | Built, every 5 minutes |
| Mailboxes, permissions and encrypted credentials | Built in the `accounts` module |
| Organization workspaces | Created or joined in step 2. Accepting an invitation works, but there is no screen for sending one yet |
| Trigger.dev | Set up, with the `first-sync`, `recover-first-syncs` and `system-check` tasks |
| Regular synchronization after the first one | Not started |

## The steps

| # | Step | The user does | Relay saves |
| --- | --- | --- | --- |
| 1 | Profile | Confirms name, language and timezone | Profile preferences |
| 2 | Workspace | Works alone, creates an organization or joins one with a code | Active workspace |
| 3 | Provider | Writes the address to connect | Address and provider |
| 4 | Permission | Reads what Relay will access, then approves at the provider or enters an app password | Mailbox and encrypted credential |
| 5 | Import | Names the mailbox and confirms what is copied | Import settings and a first sync request |
| 6 | Synchronization | Watches progress, then opens the inbox | Sync progress and onboarding completion |

### 1. Profile

- The name comes from sign-up. Language and timezone are detected, so most users only confirm.
- Timezone is stored as an IANA name such as `Africa/Douala`. Dates, reminders and scheduled sending need it.
- Language is saved to the account as well as the existing cookie, so that emails and other devices use it.

### 2. Workspace

- **Personal** is preselected and uses the workspace that already exists.
- **Create** asks for a name, a unique address (slug) and an avatar, and creates an organization workspace with the user as owner. The address follows the name until the user edits it, and is checked while they type.
- The avatar is the team's initials, a generated design or an uploaded logo. Designs come from DiceBear, rendered inside Relay in the brand colors, and only the style and seed are stored. DiceBear's web service is never called, so company names stay in Relay.
- Uploaded logos are reduced to 192 pixels in the browser and stored in `organization.logo` until object storage exists.
- **Join** asks for the 8-digit code from an invitation email (D22). If an invitation is waiting for the user's address, this choice is preselected and names the team.
- Inviting colleagues is not part of onboarding. It belongs in workspace settings, after the owner has seen Relay work.
- The choice comes before the mailbox because every mailbox belongs to a workspace.

### 3. Provider

- Gmail, Outlook, Yahoo and other IMAP servers can all be chosen (D23).
- The user writes an address and Relay recognizes the provider. Known domains such as `gmail.com` are matched directly, and other domains through their public mail (MX) records, so Google Workspace and Microsoft 365 addresses are recognized too.
- The user can correct the result by picking a provider, because some companies route mail through a filtering service that hides it.
- Only the domain is looked up, never the full address. Step 4 confirms the account that the provider returns.
- Signing in with Google does not connect Gmail. Users who signed in that way need one sentence explaining why they are asked again.

### 4. Permission

Before asking for access, the screen says in plain words:

- what Relay reads and why
- that mail stays with the provider
- that disconnecting deletes Relay's copy (D9)

Access works in two ways:

- **Gmail and Outlook** use OAuth with permission to read, change and send mail. The account that was approved is the one connected, even if it differs from the address written in step 3, and the screen says so.
- **Yahoo and other servers** use a password, ideally an app password. Relay signs in over IMAP to check it, then stores it encrypted. The server name is prefilled from the domain's DNS records. Only ports 993 and 143 with encryption are accepted, private networks are blocked, and each user gets 10 tries per 15 minutes.

Changing the address, provider or workspace afterwards disconnects the mailbox and returns to this step.

After approval at Google or Microsoft, every possible return has its own state:

| Return | What the user sees |
| --- | --- |
| Approved | The connected address, then step 5 |
| Cancelled | Step 4 again, with a retry button |
| Permission box left unticked | Which permission is missing and why it is needed |
| Blocked by a company administrator | "Waiting for administrator approval", with what to ask for |
| Mailbox already connected by the same user | The existing mailbox with renewed access, with no duplicate created |
| Mailbox already connected by someone else in the workspace | A request to use another address |

### 5. Import

- The user can rename the mailbox, for example "Work".
- The screen states that the last 90 days are copied in full (D6).
- Copying older message details in the background is on by default and can be turned off.
- Spam and trash are not copied during the first sync.
- The button reads "Start synchronization".

### 6. Synchronization

- Work begins on the server, so the user can close the tab.
- Progress uses real numbers, such as "320 of about 2,900 messages".
- "Open inbox" becomes available once the newest messages are ready. The rest continues behind the inbox.
- Failures say what happened and offer one action: retry, or reconnect if access was revoked.
- An empty mailbox is a success, not an error.
- Onboarding is complete when the user opens the inbox. The server checks that the newest messages are ready first.
- While a provider has no adapter, the user can go back and connect another mailbox.

At 100 full messages per minute, which is Gmail's limit per user, 3,000 messages take at least 30 minutes. Nobody should wait on this screen for the full import.

## How synchronization starts

```
"Start synchronization"
        |
One database transaction: import settings + sync run (pending)
        |
Trigger.dev task, given only the mailbox and sync run identifiers
        |
Save Gmail's current history position
        |
Newest messages in full  ->  "Open inbox" available, onboarding complete
        |
Rest of the last 90 days in full
        |
Catch up on changes since the saved position
        |
Older message details, at low priority, if enabled
```

Rules:

1. **The request is saved before the task is triggered.** If triggering fails, a recurring sweep finds the pending run and starts it.
2. **Double clicks are harmless.** The sync run identifier is the Trigger.dev [idempotency key](https://trigger.dev/docs/triggering#idempotencykey), and the database allows one active run per mailbox.
3. **One sync at a time per mailbox.** The mailbox identifier is the [concurrency key](https://trigger.dev/docs/concurrency#per-tenant-concurrency-with-concurrency-keys), backed by the database lease described in the architecture.
4. **Work resumes.** Position and counts are saved after each batch, and messages are upserted.
5. **The history position is saved first**, so mail that arrives during the import is not missed.
6. **Progress is read from PostgreSQL** with a short poll. Trigger.dev also offers live updates in React, but PostgreSQL is already the source of truth and polling is enough at first.
7. **No mail content, address or token goes in a task payload, run metadata or log.**

## Moving between steps

- Each step has its own address, such as `/onboarding/workspace`, so the back button and the return from Google work normally.
- Progress is saved on the server. Closing the browser or changing device resumes at the first unfinished step.
- The server checks which steps are complete. Typing a later address does not skip one.
- `/continue` sends unfinished users to the welcome screen, where Continue opens their current step. Everyone else goes to the inbox.
- Going back is allowed until synchronization starts, and again if it fails or access is lost.
- Adding a second mailbox later reuses steps 3 to 6 from inside the app.

## Data needed

A conceptual outline, not a schema:

| Entity | Holds |
| --- | --- |
| Onboarding progress | User, current step, address and provider to connect. The workspace choice is the last workspace in user preferences. Completion time is set when the inbox is first opened |
| User preferences | Language, timezone, last workspace |
| Mailbox | Workspace, who connected it, provider, address, name, status, import settings |
| Mailbox permission | Mailbox, member, allowed actions. The person connecting receives all of them (D2, D17) |
| Mailbox credential | Encrypted tokens, granted scopes, key version |
| Sync run | Mailbox, kind, status, phase, counts, position, error code, Trigger.dev run identifier |

Only onboarding progress belongs to the `onboarding` module. Mailboxes, permissions, credentials and sync runs belong to `accounts`, because they outlive onboarding.

## Points to handle first

- **Google may not return a refresh token.** By default it is returned only on the first authorization, and a user who signed in with Google may already have passed that. The mailbox flow must request offline access and force the consent screen.
- **Refresh tokens expire after 7 days while the Google app is in "Testing".** [Google applies this](https://developers.google.com/identity/protocols/oauth2#expiration) to external apps requesting mail access. The M1a goal of two accurate weeks cannot be met without reconnecting unless the publishing status changes.
- **Gmail read access is a [restricted scope](https://developers.google.com/workspace/gmail/api/auth/scopes).** Public launch depends on Google's verification (risk R1).
- **Trigger.dev tasks must import `server-only` files.** Its [build conditions](https://trigger.dev/docs/config/config-file#conditions) accept `react-server`, and the `system-check` task confirms that this works.

## Left out of onboarding

- AI preferences and automation rules. Those features arrive in M2 and M4, and asking now would promise something that does not work.
- Inviting colleagues, connecting several mailboxes, signatures, notifications and payment.

## Suggested build order

1. Step structure, saved progress, and the `/continue` change
2. Steps 1 and 2, including restoring the last workspace
3. Mailbox tables, credential encryption, and steps 3 and 4 with Gmail
4. Trigger.dev setup and the `server-only` test
5. Step 5, the first sync task and the recovery sweep
6. Step 6, connected to the first version of the inbox

Stages 1 and 2 can start now. Step 6 needs a basic inbox to open.

## Done when

- A new user reaches their own recent mail without help.
- Closing the browser at any step loses nothing.
- Clicking "Start synchronization" twice creates one sync.
- Stopping the task halfway and restarting it creates no missing or duplicate messages.
- Every return from Google in step 4 leads to a clear next action.
- All text exists in English and French, and every step works by keyboard and on mobile.

## Decisions

Accepted on 2026-12-31 and recorded in [decisions.md](decisions.md):

- **D19:** Gmail started with read-only access. Relay now asks for `gmail.modify`, and mailboxes connected earlier must be approved again before they can send or mark mail as read.
- **D20:** Connecting a mailbox cannot be skipped. Progress is saved, so users can leave and return.
- **D22:** Joining a team needs the 8-digit code from the invitation email.
- **D21:** Organization workspaces can be created from the first version. Invitations come later in settings.
