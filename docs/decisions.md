# Relay: decision log

Status values: **Open** (needs the product owner), **Accepted**, **Superseded**. Record the date and reason when a decision changes.

For open items, the recommendation is a proposal. For accepted items, it is the decision.

## Needed before M1

| ID | Question | Recommendation | Why it matters | Status |
| --- | --- | --- | --- | --- |
| D1 | Who is the first user? | Independent professionals with several mailboxes. Organization mailboxes are supported too | Sets priorities, pricing and what M1 can leave out | Accepted 2026-12-31 |
| D2 | Who can see a connected mailbox? | Workspace members who hold a permission on that mailbox | Shapes every table and permission check. Costly to change | Accepted 2026-12-31 |
| D3 | Which AI providers are used? | Four or five, behind a provider-neutral layer. The selection is deferred | Each one must meet the requirements in the architecture before real mail reaches it | Approach accepted 2026-12-31, selection open |
| D4 | In what order do providers ship? | Gmail, then Outlook, then IMAP and Yahoo | Building all three at once delays any usable product | Accepted 2026-12-31 |
| D5 | Where does shared server code live? | `src/server/` for infrastructure, and one public `server/index.ts` per module that needs it | Lets the web app, API, MCP server and jobs share services. Recorded in `AGENTS.md` | Accepted 2026-12-31 |
| D6 | How much history is copied? | Last 90 days in full, then older metadata in the background | A full copy of 50,000 Gmail messages takes over 8 hours at best | Accepted 2026-12-31 |
| D7 | Is a client data cache added? | Yes, TanStack Query for the inbox and threads | Needed for instant actions. It is not in the current stack | Accepted 2026-12-31 |
| D8 | Are message bodies encrypted by the application? | No. Credentials only, with storage encryption for bodies | Encrypting bodies would prevent PostgreSQL full-text search | Accepted 2026-12-31 |
| D9 | What happens to data on disconnect? | Delete Relay's copy promptly, with a published limit for backups | Needed for the privacy policy and Google's review | Accepted 2026-12-31 |
| D17 | Who can grant access to a mailbox? | The person who connected it. For company-owned mailboxes, a workspace administrator too, with the grant visible to the mailbox user | Decides whether an administrator can open an employee's mail. Has privacy and employment-law implications | Accepted 2026-12-31 |
| D19 | Which Gmail permission does onboarding request? | Read-only during M1a, then the broader modify permission when M1b ships, with a clear request to reconnect | Asking only for what is used is easier to trust and to justify to Google, but early users must approve twice | Accepted 2026-12-31, modify permission requested since 2027-01-01 |
| D20 | Can a user skip connecting a mailbox? | No. Progress is saved, so they can leave and return | Relay has nothing to show without a mailbox | Accepted 2026-12-31 |
| D21 | Does the first onboarding offer organization workspaces? | Yes, creation only. Invitations come later in settings | Mailboxes belong to a workspace, and moving one later is harder than choosing first | Accepted 2026-12-31 |
| D22 | How does an invited person join a workspace? | With an 8-digit code sent to the invited address. It works only for that address, expires after 48 hours and locks after 10 wrong tries | Only a keyed hash is stored, and accepting an invitation without the code is disabled | Accepted 2026-12-31 |
| D23 | Can Outlook, Yahoo and IMAP mailboxes connect during onboarding? | Yes, all four connect in step 4. D4 still sets the order in which synchronization ships | Connecting is small next to synchronization, and onboarding must not turn people away | Accepted 2026-12-31 |
| D10 | How does snooze appear in the provider? | Relay-only. The snooze menu says that the provider still shows the mail in its inbox | Gmail's API has no snooze, and moving mail to imitate one would change the user's mailbox | Accepted 2027-01-01 |

## Can wait

| ID | Question | Recommendation | Needed by | Status |
| --- | --- | --- | --- | --- |
| D24 | How is a needed reply detected before an AI provider is chosen? | With local rules that find a question or a request, show the sentence and accept corrections. Replace them with a model only if it does better on a labelled set | M2 | Open, built this way since 2027-01-01 |
| D11 | What are the plans and AI limits? | Measure cost per mailbox in beta, then set limits | M2 | Open |
| D12 | Which languages are supported? | Choose from the first users' mail. Affects search configuration and AI tests | M1a search, M2 | Open |
| D13 | Are AI categories written back to the mailbox? | Off by default, opt-in per mailbox | M2 | Open |
| D14 | Can an automation send without approval? | Yes, under a narrow permission with recipient and volume limits | M4 | Open |
| D15 | Where is the app hosted, and in which region? | Choose with D3 and D9, so that mail, jobs and models have a consistent data region | Before beta | Open |
| D16 | Do teams collaborate on messages, with assignment and comments? | Not before teams are a target. Permission-based access is already covered by D2 | After M5 | Open |
| D18 | Can an administrator connect a whole organization at once? | Start with each user connecting their own mailbox. Add this when a customer requires it | Before enterprise sales | Open |

## Already set by the brief

| Decision | Status |
| --- | --- |
| Modular monolith, with no microservices or monorepo at the start | Accepted |
| Next.js, PostgreSQL on Neon, Drizzle, Better Auth, Vercel AI SDK, Trigger.dev | Accepted |
| PostgreSQL is the source of truth for job-related business state | Accepted |
| Web, API and MCP share the same business services | Accepted |
| Multi-tenant from the beginning | Accepted |
| Sending, permanent deletion and external forwarding need approval unless an automation permission covers them | Accepted |
| Email content is never treated as trusted instructions | Accepted |
| AI does not autonomously reject candidates | Accepted |

## Experiments for M0

Short, throwaway tests, each answering one question:

1. After an interrupted send, can Gmail and Graph both show whether a draft was sent?
2. Can Trigger.dev tasks import services that use `server-only`? **Yes**, with the `react-server` build condition.
3. Does row-level security work with the chosen Neon driver and connection pooling?
4. How long does staged first sync take on a real large mailbox, and what does it cost in quota?
5. What exactly does Google require for Relay's scopes, and how does it view transfers to AI providers and external agents?
