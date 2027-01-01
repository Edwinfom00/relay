# Relay

Relay is an email workspace that sits on top of the mailboxes people already have. It brings several accounts into one place, lets AI sort, find, summarize and draft, and keeps the user in charge of anything with consequences.

Relay is in early development.

## Documentation

- [Product specification](docs/product.md)
- [Architecture](docs/architecture.md)
- [Decisions](docs/decisions.md)
- [Onboarding](docs/onboarding.md)
- [Engineering rules](AGENTS.md)

## Development

```bash
npm install
cp .env.example .env
npm run db:migrate
npm run dev
```

Fill in `.env` before running the migration. The OAuth callback URLs are `/api/auth/callback/google` and `/api/auth/callback/github` on the app's address.

### Connecting mailboxes

Step 4 of onboarding connects a mailbox, separately from sign-in.

- **Encryption key**: `MAILBOX_ENCRYPTION_KEYS` is required for every provider. Generate a key with `openssl rand -base64 32` and write it as `1:<key>`. To rotate, put the new key first and keep the old one: `2:<new key>,1:<old key>`. Losing a key means the mailboxes sealed with it must be reconnected.
- **Gmail**: uses the same Google client as sign-in. Every server that shares a database, and the Trigger.dev tasks, must use the same `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`, because Google renews access only for the client a mailbox was connected with. Enable the Gmail API, add the `gmail.modify` scope to the consent screen (it covers reading, sending and marking as read) and add the callback URL `/api/mailboxes/callback/gmail`.
- **Changing the Google client**: a new client secret needs no approval, but a new client ID or a new scope means every Gmail mailbox must be approved again. Before switching, add the callback URLs of every address (`/api/auth/callback/google` and `/api/mailboxes/callback/gmail`, for localhost and production) to the client, keep `gmail.modify` on the consent screen, and set the same ID and secret in `.env`, Dokploy and Trigger.dev. Relay then asks for approval when an unread mail is opened or a reply is sent.
- **Outlook**: register an app in Microsoft Entra for organizational and personal accounts, with the delegated Microsoft Graph permissions `Mail.ReadWrite`, `Mail.Send`, `User.Read` and `offline_access`, and the web callback URL `/api/mailboxes/callback/outlook`. Set `MICROSOFT_CLIENT_ID` and `MICROSOFT_CLIENT_SECRET`.
- **Yahoo and other servers**: need no setup. Users enter an app password, which is checked over IMAP before it is stored. The server must allow outgoing connections on ports 993 and 143, and 465 and 587 to send.

Emails are sent through Resend from `<sender>@EMAIL_DOMAIN`. The sender depends on the email and comes from the `MailSender` enum in `src/server/providers/mail/senders.ts`: `securityRelay` for codes, passwords and sign-in alerts, `welcome` for the welcome email and `invitations` for workspace invitations. The domain must be verified in Resend. Without `RESEND_API_KEY` and `EMAIL_DOMAIN`, emails are skipped and a warning is logged.

`npm run email:dev` previews the email templates at [http://localhost:3003](http://localhost:3003). Keep the app running too, since the emails load their images from it.

The app runs at [http://localhost:3000](http://localhost:3000).

### Background tasks

Trigger.dev runs the background tasks in `src/server/jobs`, configured in `trigger.config.ts`. Set `TRIGGER_SECRET_KEY` to the Development key from the project's API Keys page, sign in once with `npx trigger login`, then keep the worker running next to the app:

```bash
npm run trigger:dev
```

New mail does not use Trigger.dev. The app server checks each synchronized mailbox about every 10 seconds while it is running, including under `npm run dev`, against the database in `DATABASE_URL`.

The `system-check` task confirms that tasks can reach the database and the mailbox encryption key. Run it from the Test page of the dashboard.

### Notifications

Relay announces new mail through Web Push, which needs one pair of keys and no account:

```bash
npx web-push generate-vapid-keys
```

Write them to `VAPID_PUBLIC_KEY` and `VAPID_PRIVATE_KEY`. Every server that shares a database must use the same pair, because any of them can be the one that finds the new mail. Changing the pair is safe: each browser subscribes again the next time Relay is opened there. Without the keys, notifications are hidden.

Browsers allow notifications on `localhost` and on HTTPS addresses. On iPhone and iPad, Relay must first be added to the home screen.

Before pushing:

```bash
npx tsc --noEmit
npm run lint
```

## Deployment

A push to `main` runs `.github/workflows/deploy.yml`, one job after the other, except the last two, which run together. A failed job stops the ones that depend on it.

1. **Next.js build**: lint, build and type check. This job also runs on pull requests.
2. **Docker image**: pushed to `ghcr.io/edwinfom00/relay` as `latest` and `sha-<commit>`.
3. **Database migration**: `npm run db:migrate` against production.
4. **Deploy to Dokploy**: calls the application's webhook, and Dokploy pulls `latest`.
5. **Deploy to Trigger.dev**: releases the background tasks to Production, at the same time as Dokploy. If one of the two fails, the other still goes out.

Migrations run while the previous version is still live, so they must stay compatible with it.

GitHub repository secrets (Settings, Secrets and variables, Actions):

| Secret | Value |
| --- | --- |
| `DATABASE_URL` | Production database connection string |
| `DOKPLOY_WEBHOOK_URL` | Copied from the application's Deployments tab in Dokploy |
| `TRIGGER_ACCESS_TOKEN` | Trigger.dev API key for the Production environment with **Deploy only** access, created on the API Keys page |

Dokploy application:

- Source: Docker image `ghcr.io/edwinfom00/relay:latest`, with Autodeploy on. If the package is private, add a GitHub token with `read:packages` as the registry credentials.
- Environment: every variable in `.env.example`, with `BETTER_AUTH_URL` set to the public address.
- Domain: container port `3000`.

Trigger.dev project: set `TRIGGER_SECRET_KEY` to the Production key in Dokploy, and add `DATABASE_URL`, `MAILBOX_ENCRYPTION_KEYS`, `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` to the Production environment variables in Trigger.dev, with the same values as in Dokploy. The Google values renew access to Gmail during a synchronization.
