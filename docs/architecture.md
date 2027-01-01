# Relay: architecture

Status: proposal for review, 2026-12-31. Only sign-in and workspace creation are built so far.

Related: [product.md](product.md) for scope, [decisions.md](decisions.md) for open choices (referenced as D1, D2, and so on). External facts link to their source. Items marked **verify** come from general knowledge or secondary sources and must be tested before code depends on them.

## Starting point

The repository is a fresh Next.js 16 app with shadcn components on Base UI, two hooks and a syntax highlighter. `src/app` serves a short introduction page from `src/modules/site`. Authentication, workspaces and the database client exist on the server, without screens. There is no mail provider, job or AI code yet.

## Shape of the system

Relay is one modular monolith: a single repository and codebase, deployed to two runtimes.

- **Next.js** serves the web app, the REST API, the MCP endpoint and provider webhooks.
- **Trigger.dev** runs the first synchronization and AI processing. Short recurring checks, such as new mail and scheduled sending, run on timers in the app server.

Both runtimes call the same business services and share one PostgreSQL database.

```
Web UI     REST API     MCP server     Webhooks     Trigger.dev tasks
   |           |             |             |                |
   +-----------+-------------+-------------+----------------+
                             |
                 ActorContext + policy check
                             |
                      Business services
                             |
         +-------------+-----+-------+--------------+
         |             |             |              |
     PostgreSQL   Mail providers   AI models   Object storage
```

### The actor context

Every service receives an explicit `ActorContext`: who is acting, in which workspace, through which channel (web, automation, assistant, external agent), and with which scopes and mailboxes. Services never read a session themselves.

This is the most important structural rule. It is what allows the web app, jobs, API and MCP server to share logic without duplicating permission checks. It must exist from M1, because adding it later means rewriting every service.

### Code organization

`AGENTS.md` holds the binding rules (D5). In short:

- Business logic stays in `src/modules/<module>/server`.
- A module that serves other server code exposes one public entry point, `server/index.ts`.
- `src/server/` holds infrastructure with no business rules: `providers/`, `mcp/`, `api/`, `jobs/`.
- Dependencies run one way: `mcp`, `api` and `jobs` call modules, and modules call `providers`.

Start with `accounts`, `email` and `inbox`. Add other modules when their milestone begins. `folders` and `attachments` may prove to be parts of `email` rather than separate modules.

Two framework points to settle early:

- `AGENTS.md` requires `import "server-only"` in server files. That package throws outside a React server environment, so `trigger.config.ts` sets the `react-server` build condition, which lets Trigger.dev tasks import those services (verified with the `system-check` task).
- `cacheComponents` is enabled. Mail data must never enter a cache shared between users.

## Tenancy and access

- A **workspace** is the tenant. Each user gets a personal workspace on sign-up.
- A workspace can be personal or represent an organization with several members.
- A **mailbox connection** belongs to a workspace and records who connected it. Members read it only if they hold a permission on that mailbox (D2).
- Permissions are granted per mailbox and per action: read, organize, draft, send and manage. Reading a mailbox does not imply sending from it.
- Being a member, or even an administrator, does not grant access silently. Every grant is explicit and audited.
- The person who connected a mailbox can grant access to it. For company-owned mailboxes, a workspace administrator can too, and the mailbox user always sees that access was given (D17).
- Every tenant-owned table has `workspace_id`. Mail tables also have `mailbox_id`.

Isolation has two layers. Services filter by actor, and PostgreSQL row-level security rejects anything the services miss. Row-level security needs the tenant set inside each transaction and an application role that does not own the tables, so the database driver must support interactive transactions (**verify** with Neon's drivers).

Signing in and connecting a mailbox are separate flows. Better Auth handles identity. Mailbox credentials live in Relay's own table, so that signing in with Google never implies mailbox access, and one user can connect many mailboxes.

### Organization mailboxes

Company mailboxes on Google Workspace or Microsoft 365 are often controlled by an administrator, who may have to approve Relay before any employee can connect. The connection flow needs a clear "waiting for administrator approval" state. Organization-wide connection without individual sign-in is a separate, more powerful access model and is not assumed here (D18).

## Data model

A conceptual outline, not a schema:

| Area | Entities |
| --- | --- |
| Tenancy | user, workspace, membership |
| Mailboxes | mailbox, mailbox permission, credential, sync state |
| Mail | thread, message, folder, message-folder membership, attachment, participant |
| Changes | mail command, outbound message, scheduled message |
| Intelligence | classification, summary, embedding, rule |
| Control | permission grant, approval, audit event |

Main modelling choices:

- **Folder membership is many-to-many.** Gmail messages can carry several labels, while Outlook and IMAP messages sit in one folder. Many-to-many represents both, and a single `folder_id` on the message would not.
- **Provider identifiers are unique per mailbox**, never globally. This makes repeated synchronization safe.
- **Provider state and Relay state are separate.** Read state and folders come from the provider. Snooze, classification and priority belong to Relay, so a resync never erases them.
- **AI output is versioned** with the model and prompt version that produced it.

Storage: metadata and plain text go in PostgreSQL for search, while HTML bodies and attachments go in object storage. Attachments are fetched when first needed, not copied during sync. Until object storage exists, HTML bodies are not stored: the first sync keeps their plain text only, and the formatted mail is read from the provider each time a message is opened.

## Mail providers

One interface covers listing changes, fetching messages, applying commands, managing drafts and sending. Each adapter also declares its **capabilities**, such as labels, push or server search. The product asks what a mailbox can do, never which provider it is.

| Concern | Gmail | Microsoft Graph | IMAP/SMTP |
| --- | --- | --- | --- |
| Organization | Labels, several per message | Folders, one per message | Folders, one per copy |
| Change tracking | History ID | Delta query per folder | UID, plus CONDSTORE if supported |
| Push | Pub/Sub | Webhook subscription | IDLE needs an open connection |
| Push expiry | [Renew at least every 7 days, daily recommended](https://developers.google.com/workspace/gmail/api/guides/push) | [Under 7 days, or under 1 day with message data included](https://learn.microsoft.com/en-us/graph/change-notifications-overview) | Not applicable |
| Threads | Native | Conversation ID | Rebuilt from message headers |
| Stable IDs | Yes | [Only with the immutable ID header](https://learn.microsoft.com/en-us/graph/outlook-immutable-id) | No, can reset per folder |
| Main limit | [6,000 units per user per minute](https://developers.google.com/workspace/gmail/api/guides/quotas) | [10,000 requests per 10 minutes and 4 concurrent, per mailbox](https://learn.microsoft.com/en-us/graph/throttling-limits) | Set by each server |

An abstraction designed from one provider usually fits only that provider. The interface should therefore be checked against Graph on paper before the Gmail adapter is written, and stay unfrozen until Outlook works.

Yahoo is not ordinary IMAP. OAuth access requires [an approval process](https://senders.yahooinc.com/developer/documentation), and its default mode limits access in large folders.

Custom IMAP servers mean connecting to addresses supplied by users. The connection layer must block private and internal networks.

## Synchronization

This is the hardest part of M1 and the foundation for everything after it.

1. **Push is a hint, not data.** A notification only means "check this mailbox". Relay then asks the provider for changes since its stored cursor. Lost, duplicate or out-of-order notifications cause no harm.
2. **One sync at a time per mailbox**, enforced with a database lease in addition to the job queue.
3. **The cursor moves in the same transaction as the changes it covers.** A crash repeats work but never skips it.
4. **Every write is an upsert** on the provider identifier.
5. **A periodic check runs without push**, so a missed notification delays mail but does not lose it.
6. **Losing the cursor is normal.** Gmail keeps history [typically for at least a week, then returns 404](https://developers.google.com/workspace/gmail/api/guides/sync), which requires a full resync. Resync must be routine and must preserve Relay's own state.

### First sync

Gmail's quota sets a hard floor. A full message costs 60 units and metadata costs 20, against 6,000 units per user per minute:

| Mailbox of 50,000 messages | Rate | Minimum time |
| --- | --- | --- |
| Full content | 100 messages per minute | About 8.3 hours |
| Metadata only | 300 messages per minute | About 2.8 hours |

These figures assume sync uses the user's whole quota, which would also starve their own actions. First sync must therefore be staged: recent mail in full first, then older metadata at low priority, with provider search covering anything not yet copied (D6).

Google is also introducing [usage tiers](https://developers.google.com/workspace/gmail/api/guides/quotas), with charges from April 1, 2027 for projects on the Scaled Tier that exceed its daily free allowance. Quota use should be measured from the first version.

### User actions

An archive or star updates the interface immediately and is stored as a **mail command**, which a job applies to the provider. Until it is confirmed, incoming sync does not overwrite it. If it fails permanently, the interface reverts and says why.

### IMAP

IMAP push needs a permanently open connection per mailbox. Trigger.dev [has no maximum run duration](https://trigger.dev/docs/limits), but each open connection would occupy one concurrency slot, and the Pro plan includes 200 or more in production. IMAP should therefore start with polling every few minutes. A dedicated connection service is justified only if users need faster delivery.

## Sending

No provider offers a dependable exactly-once send. If the connection drops after a request, the message may or may not have gone out, and retrying blindly can send it twice.

- Every outbound message is saved in PostgreSQL before any provider call, with a unique key from the client.
- States are `queued`, `sending`, `sent`, `failed` and `unknown`.
- `unknown` is never retried automatically. Relay first checks the mailbox for the message, and only then resends or asks the user.
- Proposed method: create a provider draft, then send that draft, which leaves something to check after a failure (**verify** in M0 for Gmail and Graph).
- SMTP has no equivalent. A stable `Message-ID` header helps, but some uncertainty remains.
- A short delay before sending provides undo.

Scheduled messages are rows in PostgreSQL. The job rechecks the row when it wakes, so a cancelled or edited message is never sent because of an old job. Timezones are stored as the local time plus an IANA zone name, not only as UTC, so daylight-saving changes stay correct. A timer in the app server sends due messages, as it does for new mail checks, so waiting costs no Trigger.dev runs. Attached files are kept in PostgreSQL until the message is sent, then deleted.

## Background work

PostgreSQL holds business state, and Trigger.dev executes. Creating a row and starting a job are two separate systems, so a crash between them could lose work. Relay writes the intent in the same transaction as the business change, and a recurring sweep starts anything that was missed.

Jobs carry identifiers, never message content or credentials, because job payloads are visible in the Trigger.dev dashboard.

## AI

### Structure

- **Pipelines** handle classification, summaries and extraction. They receive content and return validated structured output. They have no tools.
- **The assistant** has tools, each one a thin wrapper over a business service.
- Cheap signals come first: headers, known senders and user rules decide what they can before any model call.
- The Vercel AI SDK keeps the model replaceable. Model choice is configuration per task.

### Model providers

Relay will support four or five AI providers. Which ones is decided later (D3), so nothing outside `src/server/providers` may depend on a specific one.

Google [prohibits](https://developers.google.com/workspace/workspace-api-user-data-developer-policy) transferring user data to create, train or improve AI models beyond the user's own personalized model. Every provider that receives mail must therefore meet the same entry requirements:

- A contractual commitment not to train on Relay's data.
- A data processing agreement, with known retention and processing regions.
- Reliable structured output, and tool calling where the assistant needs it.
- Results on Relay's own labelled test set that match the task.

Automatic fallback only moves between providers that meet these requirements. Organizations may need to restrict which providers process their mail, so the choice must be configurable per workspace.

### Prompt injection

Any stranger can put text in a user's inbox, so all email content is hostile input. Telling the model to ignore instructions in emails helps but does not hold up as a defence. The controls must work even when the model is fooled.

The dangerous combination is private data, untrusted content and a way to send data out. Relay will always have the first two, so it controls the third:

| Risk | Examples | Rule |
| --- | --- | --- |
| Read | Search, summarize | Allowed within scope |
| Reversible | Label, archive, create draft | Allowed, logged, can be undone |
| Leaves the mailbox | Send, reply, forward | Approval, or a specific automation permission |
| Destructive | Permanent deletion | Always approval |

- **Approval is bound to the exact content.** It covers a hash of recipients, subject, body and attachments, expires, and works once. Any change needs a new approval.
- **Policy is checked in the service**, not in the prompt or the tool definition.
- **Automation permissions are narrow**: a named action, on a named mailbox, with limits on recipients and volume.
- **Unfamiliar recipients are highlighted** in the approval screen.
- **AI output is untrusted too.** Rendering remote images or links from it could leak data through a URL, so remote images are blocked there.
- **Forwarding rules and sharing changes** count as leaving the mailbox.

## Security

- Credentials are encrypted in the application with a versioned key held outside the database. A database leak alone does not expose mailboxes.
- The Trigger.dev environment can decrypt credentials, so it is inside the same security boundary as the web app.
- Email HTML is sanitized and shown in a sandboxed frame with scripts disabled. Remote images are blocked or proxied to stop tracking.
- Webhooks are authenticated, then only queue a sync.
- Logs and error reports exclude subjects, bodies, addresses and tokens.
- The service worker never caches authenticated responses. Local mail data is deleted on sign-out.
- Revoked access is an ordinary state with a clear reconnect path.
- The audit log is append-only. It records the actor, channel, action, target and approval, but not message content.

### Google verification

Reading or modifying Gmail uses restricted scopes. A public app that stores this data on a server needs Google's verification and may need [a security assessment by a third-party lab](https://developers.google.com/workspace/workspace-api-user-data-developer-policy). Guides from vendors describe this as [annual](https://developer.nylas.com/docs/provider-guides/google/google-verification-security-assessment-guide). This is a cost and a launch dependency, not a formality.

Relay fits an approved use case, since email clients and productivity tools are listed. The less certain part is M5: Google allows data transfers only for features that are visible and prominent in the app's interface, with user consent. Sending Gmail data to external agents must therefore be a prominent feature with explicit consent, and is worth raising with Google before M5 is built.

## Search

PostgreSQL full-text search covers M1 and most of M2. pgvector is added when a measured search need requires it, because embedding a whole mailbox costs money, storage and another data transfer. An embedding model must also be chosen, since a chat model does not provide one.

Full-text search needs readable text in the database, so message bodies cannot also be encrypted by the application. Relay would rely on storage encryption, access control and row-level security for bodies, and use application encryption for credentials (D8).

## Interface

Server components suit the shell and first load. A keyboard-driven inbox also needs instant updates, rollback and list virtualization, which calls for a client cache. TanStack Query provides it (D7).

In M1, new mail appears through refetching on focus and a short poll. Live updates can replace that later without changing the services.

## API and MCP

Both are thin layers over the same services, using the same `ActorContext`.

- MCP requires OAuth 2.1 for HTTP servers that use authorization, with [protected resource metadata](https://modelcontextprotocol.io/specification/2025-11-25/basic/authorization) and tokens issued specifically for Relay. The specification changes often, so recheck it when M5 begins.
- Scopes combine an action with specific mailboxes, for example read on one account only.
- `send_email` from an agent creates a pending approval in Relay and returns that status, unless a permission already covers it.
- Tool results mark email content as untrusted. Relay cannot control how an external agent treats it, which is why server-side limits matter.
- Rate limits apply per agent, user and mailbox, so one agent cannot use up a mailbox's provider quota.

## Main risks

| ID | Risk | Impact | Response |
| --- | --- | --- | --- |
| R1 | Google verification is slow, costly or refused | No public Gmail launch | Confirm requirements in M0, run a limited beta first, meet the security controls from M1 |
| R2 | The AI provider's data terms conflict with Google's policy | Gmail access revoked | Apply the provider requirements before any real mail reaches a model |
| R3 | Sync loses or misrepresents mail | Users stop trusting Relay | Sync rules above, fault-injection tests, periodic comparison with the provider |
| R4 | Duplicate or lost sends | Direct harm to users | `unknown` state and check before retry |
| R5 | Prompt injection leaks data or acts | Severe security incident | Approval bound to content, scopes, adversarial test set |
| R6 | Data crosses tenants | Severe security incident | Row-level security and automated isolation tests |
| R7 | Provider abstraction fits only Gmail | Costly rewrite at M1c | Check against Graph early, use capabilities |
| R8 | AI and storage cost per user exceeds price | Unsustainable product | Cheap signals first, budgets, measurement from the start |
| R9 | Scope exceeds capacity | Nothing ships | Split M1, defer IMAP and M6 |
