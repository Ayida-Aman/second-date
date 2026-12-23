# The Second Date

A mobile-first Friday date menu and RSVP ticket. The app is entirely client-side:
there is no backend, account, or analytics. A main pick and optional backup are
saved in the browser under `nay:v2:rsvp`.

## Run locally

```bash
npm install
npm run dev
```

## Update the date menu

Edit `src/data/dateMenu.ts` to change a date's description, category, availability,
Friday time, prep checklist, or helper prompts. Mark a future idea as available
by setting its status to `"available"` and adding a Friday time.

## Verify

```bash
npm run build
npm run lint
```
