# Ledgerly frontend

Responsive React + TypeScript expense dashboard built with Vite and Tailwind CSS.

The dashboard requires login or registration. Authentication tokens and the
user profile are stored in browser local storage and sent to the backend API.

## Run locally

```sh
npm install
npm run dev
```

Set `VITE_API_URL` to the backend API base URL when deploying. If unset, the
frontend uses `http://localhost:8081/api` for local development. Vercel's
rewrite configuration serves the React app for client-side routes.

## Validate

```sh
npm run lint
npm run build
```
