# Piston Works

Website for Piston Works, a Brisbane hard techno event company.

## Run locally

```bash
npm run build
npm start
```

The site serves on [http://localhost:3000](http://localhost:3000).

Waitlist submissions are stored in `data/submissions.json`.

## Deploy

This is a Node web service. On Render:

- Build command: `npm run build`
- Start command: `npm start`
- The build only checks that the server files are present and valid.
- Health check: `/api/health`

Render sets `PORT` automatically. The server already listens on that port.

## Brand

- Always refer to Piston Works as an event company.
- The stacked PISTON / WORKS mark is the original logo. The site uses that file with only the flat red field removed so the letterforms sit cleanly on the dark background. Aspect ratio is preserved; the mark is never redrawn or stretched.
