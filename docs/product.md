# Relay: product specification

Status: draft for review, 2026-12-31. Nothing described here is built yet.

Related: [architecture.md](architecture.md) for how it works, [decisions.md](decisions.md) for what is still open (referenced as D1, D2, and so on).

## What Relay is

Relay is an email workspace that sits on top of the mailboxes people already have. It brings several accounts into one place, lets AI do the repetitive work of sorting, finding, summarizing and drafting, and keeps the user in charge of anything with consequences.

Relay does not host email. Gmail, Outlook and other providers remain the source of truth for messages. Relay keeps a synchronized copy so that it can search, organize and reason across accounts.

Later, Relay exposes the same capabilities to external AI agents through a public API and an MCP server.

## Who it is for

The first user is an independent professional, and Relay also handles organization mailboxes (D1).

**Primary user:** an independent professional with two or more mailboxes and more email than they can comfortably process. They feel the multi-account problem every day, can decide to adopt a tool alone, and are willing to pay for one.

**Organizations:** a company connects its mailboxes to a shared workspace, and members see the mailboxes they have permission for. This requires roles, per-mailbox permissions and an audit trail in the foundation, even where the first screens serve individuals.

## Product principles

1. **The mailbox stays correct.** Relay never loses, duplicates or silently changes mail. This comes before any AI feature.
2. **AI proposes, the user decides.** Actions that are hard to undo need approval, unless the user has granted a specific automation permission.
3. **Everything AI does is visible and, where possible, reversible.** The user can see what changed, why, and undo it.
4. **Leaving is easy.** Disconnecting an account removes Relay's copy and leaves the provider mailbox intact.
5. **Fast and keyboard-first.** Common actions feel instant and never require a mouse.

## Modules

| Module | Purpose | First milestone |
| --- | --- | --- |
| Email workspace | Accounts, unified inbox, threads, folders, sending, search | M1 |
| Organization | Classification, priority, folder suggestions, needs-reply detection | M2 |
| Assistant | Questions, summaries, drafting and actions in natural language | M2 (summaries, drafts), M3 (tools) |
| Automation | Rules, scheduled sending, reminders, follow-ups | M4 |
| Agent infrastructure | Public API, MCP server, scopes, auditing | M5 |
| Recruitment | Candidate communication pipeline | M6 |

### Email workspace

- Connect several accounts and see them in one unified inbox or separately.
- Read threads, manage attachments, and reply from the account that received the message.
- In an organization, members can open the mailboxes they have permission for.
- Archive, delete, star, mark read, snooze, and move between folders or labels. Changes appear in the provider's own apps.
- Search and filter across accounts.

Behaviors that need to be explicit, because providers differ:

- **Threads are never merged across accounts.** If the same message reaches two connected mailboxes, it appears once per mailbox.
- **Archive means what the provider means.** In Gmail it removes the Inbox label. In Outlook it moves the message to Archive.
- **Snooze belongs to Relay.** A snoozed message is hidden in Relay until its time. The user must be told that Gmail and Outlook do not show it as snoozed (D10).
- **Delete means move to trash.** Permanent deletion is a separate action that always needs confirmation.

### Organization

- Each message receives a category, a priority and a needs-reply signal, with a short reason.
- User rules and corrections always win over the model.
- The engine works from the folders that already exist. It may suggest a new folder, but it creates one only after approval or under an automation permission.
- Relay's classifications stay inside Relay by default. Writing them back as labels or moves is opt-in, because it changes what users see in every other mail app.

### Assistant

- Works from structured tools and the current screen context, not from prompts alone.
- Links its answers to the messages they came from.
- Shows the exact recipients, subject, body and attachments before anything is sent.
- Says so when the history it needs has not been synchronized yet.

### Automation

- A rule written in natural language is compiled into a structured rule that the user reviews before enabling it.
- Every rule has a dry run against past mail, a run history and an off switch.
- Scheduled messages show their timezone, can be cancelled until sending starts, and report failures.

### Agent infrastructure

- Users see which agents are connected, which accounts and scopes each one has, and what each has done.
- Access can be revoked at once.
- Approval happens inside Relay. An external agent cannot approve its own request.

### Recruitment

- Organizes candidate conversations, attachments, interviews and follow-ups through the pipeline: Application Received, Candidate Identified, Review Pending, Interview Scheduled, Follow-up.
- Extracts facts and links each one to its source.
- Does not score, rank or reject candidates. This also limits legal exposure, since employment screening is a regulated use of AI in the EU. It needs legal review before M6.

## Experience

- Desktop-first with three panes: navigation, inbox and conversation, contextual assistant. The assistant pane is collapsible.
- On mobile, one pane at a time with a clear way back.
- Minimal and typographic, with subtle borders and few cards. References: Linear, Superhuman, Shortwave and Vercel.
- Empty, loading, syncing, offline and reconnect-required states are designed, not left to defaults. First sync is the first impression, so it shows progress and lets the user work on recent mail while older mail loads.

### PWA

- Installable on desktop, Android and the iOS home screen.
- The app shell loads offline. Offline reading of recent mail comes later, and offline sending is out of scope for now.
- On iOS, push notifications only work once the app is on the home screen.
- Synchronization runs on the server. Nothing depends on the browser staying open.

## Roadmap

The order M1 to M6 stands. The main change proposed here is to split M1, which currently holds three provider integrations plus the whole foundation.

| Milestone | Scope | Done when |
| --- | --- | --- |
| M0 Validation | Resolve blocking decisions, test provider assumptions with throwaway experiments | Blocking decisions are accepted and risks R1 to R4 have an answer |
| M1a Gmail, read | Sign-in, workspaces, Gmail connection, sync, inbox, threads, basic search | A real mailbox stays accurate for two weeks, including after a forced resync |
| M1b Gmail, act | Archive, star, read state, labels, drafts, send, reply, attachments | Interrupted sends never produce a duplicate or a silent loss in testing |
| M1c Outlook | The same capabilities through Microsoft Graph | No provider-specific condition exists outside the provider layer |
| M1d IMAP/SMTP | Yahoo and custom servers | The capabilities each server supports are detected and shown correctly |
| M2 Intelligence | Classification, summaries, drafting, better search | Quality is measured on a labelled test set, not by impression |
| M3 Assistant | Tool calling, approvals, natural-language actions | The prompt-injection test set causes no unapproved action |
| M4 Automation | Rules, scheduling, follow-ups | Every run can be explained and every rule can be switched off |
| M5 Agents | REST API, MCP server, OAuth, scopes | An external agent can work within its scopes and cannot exceed them |
| M6 Workspaces | Recruitment first | Legal review is complete |

M1d can move after M2 if no early user needs it (D4).

## Not in scope for now

- Hosting mailboxes or domains.
- Calendar and contacts as full products. Relay only derives contact history from mail.
- Team collaboration on messages, such as assignment and internal comments. Permission-based access to a shared mailbox is in scope.
- Bulk or cold outreach.
- Native mobile or desktop apps.
- Autonomous sending by default.

## Gaps in the vision

These are missing from the brief and affect the product:

- **Pricing and AI cost limits.** Classifying every incoming message has a cost per message, so heavy mailboxes cost more. Limits per plan are needed before M2 (D11).
- **Data retention.** How long Relay keeps mail after an account is disconnected or a user leaves (D9).
- **Success measures.** Suggested: accounts connected per user, share of mail handled without leaving Relay, suggestion acceptance rate, and undo rate on AI actions.
- **Languages.** Which languages search, classification and the interface support (D12).
