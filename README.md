# EBANX account API

This API implements the EBANX challenge with Node.js, TypeScript, and Express. Account balances live in memory for the lifetime of a single server process as mentioned in the email requirements shared. 

## Design choices

TypeScript is used instead of plain JavaScript specifically to catch type errors at compile time rather than at runtime. The `AccountEvent` union in `src/accounts.ts` models the three event shapes (`deposit`/`withdraw`/`transfer`) as distinct types, so a mistake like passing the wrong field for an event type, or forgetting one in a branch, is a build failure (`npm run build`/`tsc`) instead of a bug discovered through testing or in production. Business logic (`src/accounts.ts`) is kept separate from the HTTP transport layer (`src/app.ts`) so the former can be type-checked and unit-tested independently of Express.

The UI (`ui/`) uses React with MUI components, built by Vite into `public/`, which Express serves statically. Vite compiles the JSX/TypeScript and bundles the many small MUI/Emotion/React modules into a few static files a browser can load, and gives a fast hot-reload dev loop (`npm run dev:ui`) — a CDN-only setup wasn't a good fit since MUI isn't designed for that and it would have meant losing the same TypeScript type-checking chosen for the backend.

## Run locally

Use Node.js 22 or later.

```sh
npm ci
npm test
npm start
```

`npm test` compiles the TypeScript and runs the challenge sequence against a local HTTP server. The API listens on port 3000 by default. Set `PORT` to use another port.

## HTTP contract

| Request | Result |
| --- | --- |
| `POST /reset` | Clears all accounts and returns `200 OK` with the body `OK`. |
| `GET /balance?account_id=100` | Returns `200` with the balance as a JSON number, or `404` with `0` if the account is missing. |
| `POST /event` with `deposit` | Credits the destination, creating it when needed. Returns `201` with the destination account. |
| `POST /event` with `withdraw` | Debits the origin and returns `201` with the origin account, or `404` with `0` if the origin is missing. |
| `POST /event` with `transfer` | Debits the origin, credits the destination, and returns `201` with both accounts. A missing origin returns `404` with `0`. |

Send events with `Content-Type: application/json`, string account IDs, and a positive finite amount. Invalid event bodies return `400`. Debits from an existing account can result in a negative balance.

```sh
curl -i http://localhost:3000/event \
  -H 'Content-Type: application/json' \
  -d '{"type":"deposit","destination":"100","amount":10}'
```

The response body is `{"destination":{"id":"100","balance":10}}`.

## Run the official checker

With the API running and ngrok configured, start the tunnel in a separate terminal.

```sh
ngrok http 3000
```

Use the forwarding HTTPS URL as the API base URL in the [EBANX Ipkiss checker](https://ipkiss.ebanx.ninja/). Keep the API and the tunnel running during evaluation.
