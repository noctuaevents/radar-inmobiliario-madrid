This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Noticias pipeline

The `/noticias` section is fed by a semi-automated pipeline.

1. `npm run noticias:ingest` — fetches RSS feeds defined in `data/noticias-fuentes.json`, filters by Madrid keywords, drafts each candidate with Claude Haiku 4.5, and writes `.md` files to `content/noticias/_inbox/`. Requires `ANTHROPIC_API_KEY` in `.env.local`.
2. Review each `.md` in `_inbox/`: edit the draft, refine tags (`distritos[]`, `barrios[]`, `tags[]`), correct auto-detection if needed.
3. `npm run noticias:publish <slug>` — validates frontmatter against `distritos.json`/`barrios.json` and moves `_inbox/<slug>.md → content/noticias/<slug>.mdx`.
4. `git add content/noticias/<slug>.mdx && git commit && git push` — Vercel deploys.
5. `npm run validate:noticias` — validates all published and inbox files.

The inbox folder and `data/noticias-seen.json` are gitignored.
