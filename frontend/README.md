# Ledgerly frontend

Responsive React + TypeScript expense dashboard built with Vite and Tailwind CSS.

The dashboard requires login or registration. Authentication tokens and the
user profile are stored in browser local storage and sent to the backend API.

## Run locally

```sh
npm install
npm run dev
```

The frontend calls `http://localhost:8081/api`.

## Validate

```sh
npm run lint
npm run build
```
