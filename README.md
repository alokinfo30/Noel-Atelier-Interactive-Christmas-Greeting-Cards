# Noel Atelier — Interactive Christmas Greeting Cards

**Noel Atelier** is a single-page, mobile-first interactive Christmas greeting card web application crafted with React, TypeScript, Tailwind CSS, Express, HTML5 Canvas, Web Audio API, and the Gemini API. Senders can personalize luxury animated holiday cards, decorate them with draggable festive stamps and local Polaroid photos, write tailored AI-generated wishes, and share a custom link that opens with a 3D wax-sealed velvet envelope reveal.

---

## Key Features

### 1. Atmospheric Holiday Stage
- **Live Christmas Countdown Banner**: Real-time ticking Days, Hours, Minutes, and Seconds countdown to December 25 directly above the card stage, with a Christmas Day celebration banner and automatic localization.
- **Interactive Falling Snow (`HTML5 Canvas`)**: Multi-depth parallax snowfall that gently responds to pointer breeze and triggers golden-white snowburst flurries during magic events.
- **Twinkling Fairy Lights**: Scalloped top-border string of warm, glowing multi-color holiday bulbs with staggered organic twinkle animations.
- **Santa Sleigh & Snowburst Trigger**: Click **Magic Snow** or double-tap the night sky to launch an animated Santa & leaping Reindeer silhouette trailing golden stardust with sleigh-bell chimes.

### 2. 3D Luxury Velvet Envelope Intro
- Displays a theme-matched textured velvet envelope sealed with an embossed **3D Gold Wax Seal** stamped with the recipient's initials.
- Clicking **Tap to Open** plays an ascending celesta chime, bursts the wax seal into golden sparkles, opens the 3D top flap, and slides out the glowing greeting card.

### 3. 3D Animated Greeting Card & Customization Studio
- **Live Calligraphy & 3D Tilt**: Pointer-responsive 3D perspective tilt, dynamic metallic specular sheen, animated foil borders, and real-time recipient calligraphy (`Great Vibes`) paired with editorial serif (`Cormorant Garamond`).
- **AI Auto-Write Wish Generator**: Server-side Gemini endpoint (`POST /api/generate-wish`) supporting **Relationship** (*Parents, Best Friend, Partner, Boss/Colleague, Kids*) and **Style** (*Heartfelt, Funny, Hindi/Hinglish, Formal*) tailored to the active language.
- **Interactive Sticker Stamp Drawer**: Place up to 16 festive holiday stamps (*Star, Bells, Candy Cane, Holly, Snowflake, Gift, Pine Tree, Stocking*) directly onto the greeting card by tapping, drag them anywhere with mouse or touch, remove individual stamps, and preserve stamp coordinates in shared links.
- **Scratch-to-Reveal Surprise Blessing (`HTML5 Canvas`)**: Brushed metallic gold foil scratch-off box with mouse and mobile touch support revealing a custom gift coupon or hidden blessing.
- **Local Polaroid Photo Frame**: Upload a personal photo processed 100% locally via `FileReader` (never uploaded to any server) inside a tilted Polaroid mount on the card.
- **Senior-Friendly `Aa+` Large Text Mode**: Instant large-typography toggle for comfortable reading across all ages.

### 4. Six Curated Card Editions
1. **Royal Midnight & Gold** — Velvet midnight navy with embossed gold foil pine
2. **Cozy Fireplace Red** — Warm crimson tartan with fireside holly & hearth glow
3. **Winter Wonderland** — Glacier silver frost filigree & crystalline snowflakes
4. **Santa's Workshop** — Festive scarlet, spruce evergreen & candy-cane trim
5. **Minimalist Nordic Pine** — Archival cream cotton paper & forest pine botanicals
6. **Golden Starry Night** — Obsidian sky with sparkling stars & drifting bokeh lights

### 5. Multi-Song Christmas Jukebox (Web Audio API)
Synthesizes four classic holiday melodies cleanly in the browser with zero external audio dependencies, plus Play/Pause, Next Track, song picker, and volume control:
1. *Jingle Bells*
2. *We Wish You a Merry Christmas*
3. *Silent Night*
4. *Deck the Halls*

### 6. Global Multilingual Support (10 Languages + RTL)
Automatically detects browser language (`navigator.language`) with a top-bar switcher supporting **English (`en`)**, **Hindi (`hi`)**, **Spanish (`es`)**, **French (`fr`)**, **German (`de`)**, **Portuguese (`pt`)**, **Arabic (`ar` with automatic RTL layout)**, **Chinese (`zh`)**, **Japanese (`ja`)**, and **Russian (`ru`)**.

---

## Compact Shareable Links & Rich Previews

Clicking **Share Card** or **Copy** compresses all personalized card fields (recipient, sender, card template, song, language, custom wish, gift coupon, and placed stickers) into a single URL-safe `?d=<compressed_base64>` payload, then automatically shortens it via `is.gd` (with automatic `TinyURL` fallback, and compact `?d=` fallback if offline). Legacy `?to=...&from=...` query links also remain supported.

- **Rich Social Preview**: `index.html` includes full Open Graph (`og:title`, `og:description`, `og:image`, `og:type`) and Twitter Card tags paired with `public/envelope-preview.png` so links shared on WhatsApp, Facebook, and iMessage display a luxury red-and-gold wax-sealed envelope card.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Motion (`motion/react`), Lucide Icons, HTML5 Canvas, Web Audio API
- **Backend / Serverless**: Express + Vite middleware (`server.ts`) and Netlify Functions (`netlify/functions/generate-wish.ts`, `netlify/functions/shorten-url.ts`, `netlify.toml`), powered by `@google/genai` (`gemini-2.5-flash`, `temperature: 1.0`)
- **Multi-Platform Sharing**: Dedicated Share Card sheet supporting **WhatsApp**, **Facebook**, **LinkedIn**, **Instagram**, **Snapchat**, **X (Twitter)**, **Telegram**, **Email**, native Web Share API, and direct short-link copy

---

## Environment Variables & Deployment

Configure `.env` based on `.env.example` (or add `GEMINI_API_KEY` in **Netlify Site Configuration → Environment Variables**):

```bash
GEMINI_API_KEY="your_gemini_api_key"
```

### Netlify Deployment

`netlify.toml` and `netlify/functions/` are preconfigured so `/api/generate-wish` and `/api/shorten-url` route automatically to Netlify serverless functions. Set `GEMINI_API_KEY` in your Netlify dashboard and redeploy.

### Available Scripts

```bash
npm install        # Install dependencies
npm run dev        # Start Express + Vite dev server on port 3000
npm run lint       # Run TypeScript type check (tsc --noEmit)
npm run build      # Build production frontend bundle to dist/
npm start          # Run production server (NODE_ENV=production)
```
