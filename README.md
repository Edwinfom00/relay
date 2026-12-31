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

Emails are sent through Resend from `<sender>@EMAIL_DOMAIN`. The sender depends on the email and comes from the `MailSender` enum in `src/server/providers/mail/senders.ts`: `securityRelay` for codes, passwords and sign-in alerts, `welcome` for the welcome email and `invitations` for workspace invitations. The domain must be verified in Resend. Without `RESEND_API_KEY` and `EMAIL_DOMAIN`, emails are skipped and a warning is logged.

`npm run email:dev` previews the email templates at [http://localhost:3003](http://localhost:3003). Keep the app running too, since the emails load their images from it.

The app runs at [http://localhost:3000](http://localhost:3000).

Before pushing:

```bash
npx tsc --noEmit
npm run lint
```
