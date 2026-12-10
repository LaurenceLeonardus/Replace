# RePlace website

Static landing page (`public/index.html`) with an inquiry form. Submissions are sent by email through `server.js`.

## Run locally

1. Install Node.js 18 or newer.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and fill in SMTP values.
4. Run `npm start`.
5. Open http://localhost:3000.

## Deploy to Fly.io

1. Install and sign in to Fly CLI: `fly auth login`.
2. Update `app` in `fly.toml` with a unique Fly app name.
3. Set secrets:

```sh
fly secrets set SMTP_HOST=smtp.gmail.com SMTP_PORT=465 SMTP_SECURE=true SMTP_USER=your-email@example.com SMTP_PASS='your-app-password' SMTP_FROM=your-email@example.com INQUIRY_RECIPIENT=replace.laurence@gmail.com
```

4. Deploy: `fly deploy`.

The repository includes a Dockerfile and Fly.io configuration.
