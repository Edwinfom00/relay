# Relay

Relay is an email workspace that sits on top of the mailboxes people already have. It brings several accounts into one place, lets AI sort, find, summarize and draft, and keeps the user in charge of anything with consequences.

Relay is in early development.

## Documentation

- [Product specification](docs/product.md)
- [Architecture](docs/architecture.md)
- [Decisions](docs/decisions.md)
- [Engineering rules](AGENTS.md)

## Development

```bash
npm install
npm run dev
```

The app runs at [http://localhost:3000](http://localhost:3000).

Before pushing:

```bash
npx tsc --noEmit
npm run lint
```
