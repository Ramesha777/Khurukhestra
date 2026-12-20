# Khurukshetra

Nepal's esports tournament platform. Next.js 15, TypeScript, Tailwind CSS, and shadcn/ui.

## Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). If that port is busy, Next prints the port it actually used.

The home banner image is `components/images/image.png`. Replace that file to change the artwork. A video can still be added later as `public/banner-video.mp4`.

```bash
npm run build
npm start
```

## Pages

- `/` landing
- `/tournaments` filterable listing
- `/tournaments/[slug]` overview, rules, participants, schedule, results, media, updates
- `/about`
- `/contact`
- `/faq`, `/rules`, `/terms`, `/privacy`

Tournaments are stored in Supabase. The public list starts empty until an organiser publishes an event. Contact and tournament registration post to route handlers in `app/api`.
