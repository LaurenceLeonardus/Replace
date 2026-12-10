# RePlace website

Static landing page (`public/index.html`) with an inquiry form. Submissions are sent by email to
`replace.laurence@gmail.com` through the Node server (`server.js`).

## Run locally

1. Install Node.js 18 or newer.
2. `npm install`
3. Copy `.env.example` to `.env` and fill in the SMTP details (see below).
4. `node --env-file=.env server.js` (Node 20.6+), or export the variables and run `npm start`.
5. Open http://localhost:3000

## Email setup (Gmail)

1. Turn on 2-Step Verification for the sending Gmail account.
2. Create an App Password at https://myaccount.google.com/apppasswords.
3. Set `SMTP_USER` and `SMTP_PASS`. Do not use your normal Gmail password.

Any SMTP provider works (Google Workspace, Microsoft 365, Mailgun, Postmark, Amazon SES). Change the `SMTP_*` values as needed.

## Deploy to Fly.io

1. Install and sign in to the Fly CLI (`fly auth login`).
2. Choose a globally unique Fly app name and update the `app` value in `fly.toml` from `replace-your-unique-app-name`.
3. Set your SMTP credentials as Fly secrets (never commit real credentials):

   ```sh
   fly secrets set SMTP_HOST=smtp.gmail.com SMTP_PORT=465 SMTP_SECURE=true SMTP_USER=your-email@example.com SMTP_PASS='your-app-password' SMTP_FROM=your-email@example.com INQUIRY_RECIPIENT=replace.laurence@gmail.com
   ```

4. Deploy from the repository root with `fly deploy`.
5. Open the URL shown by `fly status` or run `fly open`.

The `Dockerfile` builds the Node app and `fly.toml` configures the Fly web service to listen on port 3000. Fly secrets can be updated later with another `fly secrets set` command.

## Notes

- Inquiries are emailed, not stored. Keep the mailbox as the record, or add a database later.
- A hidden honeypot field blocks simple bots. Add rate limiting before wide public launch.
- The page is for a concept test. It makes no claims about guaranteed sales, buyers, or delivery.
