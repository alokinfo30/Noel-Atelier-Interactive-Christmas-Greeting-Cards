# Atelier Greetings — Year-Round Interactive Festival & Milestone Card Studio

**Atelier Greetings** is a 100% client-side, installable offline-capable (PWA) greeting card studio crafted with React, TypeScript, Tailwind CSS, HTML5 Canvas, and the Web Audio API. It requires **zero API keys, zero external audio assets, and zero environment variables**.

---

## Key Features

### 1. 3D Luxury Velvet Envelope Intro with Molten Wax Melt & Realistic Paper Foley Audio
- Opens with a theme-matched textured velvet envelope sealed with a sculpted **3D Metallic Wax Seal** stamped with the recipient's initials (matched to your chosen 24K Gold, Rose Gold, or Platinum Silver finish).
- Clicking **Break Wax Seal** triggers an incandescent molten fissure, animated viscous wax drips, split-seal liquefaction, and a 60fps HTML5 Canvas metallic particle burst.
- **Procedural Web Audio API Foley**: Synchronized multi-stage synthesis creates a crisp wax seal snap & sizzle, fibrous **envelope seam ripping**, and heavyweight **cotton paper rustling** as the glowing greeting card slides out, crowned by a warm celesta reveal chime.

### 2. Dedicated Year-Round Festival Studio (13 Occasions, 10 Languages)
- Switch instantly between **Christmas**, **New Year's Eve (Jan 1)**, **Diwali**, **Eid**, **Holi**, **Valentine's Day**, **Easter**, **Mother's Day**, **Father's Day**, **Thanksgiving**, **Birthday**, **Anniversary**, and **Wedding**.
- **Generated Festival Artwork**: Major festivals automatically display bespoke high-resolution artwork alongside the 6 classic holiday templates.
- **Festival-Matched Music Box Melodies (11 Tracks)**: Switching occasions automatically pairs a tailored Web Audio API melody (*Auld Lang Syne*, *Golden Diya / Raga Yaman*, *Moonlit Crescent Chime*, *Spring Gulal Melody*, *Happy Birthday Chime*, *Velvet Rose Waltz*, *Joyful Celebration Hymn*, and 4 classic carols).
- **20 Festival & Holiday Sticker Stamps**: Drawer automatically filters recommended stickers for the active festival with a quick toggle to browse all 20 stamps.
- **Full 10-Language Localization**: English, Hindi, Spanish, French, German, Portuguese, Arabic (RTL), Chinese, Japanese, and Russian localized festival tabs, countdown titles, headlines, and default wishes.
- Live split-flap flip-clock countdown targets the next festival date (or a custom milestone date picker for Birthdays, Anniversaries, and Weddings).

### 3. 3D Metallic Foil Finishes & Custom Typography Pairings
- Switch instantly between **24K Gold**, **Rose Gold**, and **Platinum Silver** metallic foil finishes with dynamic tilt glare and contrast tuning across dark and light cards.
- Choose between **3 Typography Pairings** (*Calligraphy*, *Royal Serif*, and *Editorial*), synced inside compact `?d=` share links.

### 4. Instant Offline Wish Composer, Portrait Cropper & One-Tap Reply Cards
- Modular **Client-Side Combinatorial Wish Generator** (`src/utils/wishGenerator.ts`) with anti-repeat session history, relationship/tone controls, and a quick **Fresh Wish** button directly above the message editor.
- Local **Family Portrait Photo Frame Upload & Cropping Studio** with 4 luxury frames (*Classic Polaroid*, *Heirloom Oval*, *Arch*, and *Gilded Gallery*).
- Shared card recipients see a one-tap **Send Thank-You Card Back** action that flips sender/recipient and drafts a warm reply card instantly.

### 5. 3D Book-Fold Card Interior, Foil-Matched Scratch Box & Offline Drafts
- Click **Open Inside** to unfold the card along its left spine with procedural cardstock rustle audio, revealing a cotton-rag inside spread with your keepsake portrait/monogram, personal letter, enclosed blessing, and signature.
- **Scratch-to-Reveal Surprise Blessing** dynamically matches the selected foil finish with synthesized metallic scraping audio and a sparkling reveal chord.
- **Offline Saved Drafts Library** (`localStorage`) + installable **Progressive Web App (PWA)** (`public/manifest.json` & cache-first `public/sw.js`).

---

## Export Studio, Animated Story Video, QR Codes & Rich Social Previews

Open **Share Card** to switch between two tabs:
- **Share & QR**: Copy a compact `?d=` URL-safe link (with optional automatic shortening), share across **WhatsApp**, **Facebook**, **LinkedIn**, **Instagram**, **Snapchat**, **X**, **Telegram**, **Email**, or native share, and download a locally generated **scannable QR code** (`qrcode`).
- **Download & Print**: Export a crisp **4:5 Card PNG (1080×1350)**, a vertical **9:16 Story PNG (1080×1920)**, a **5-second Animated 9:16 Story Video Loop** (HTML5 Canvas + `MediaRecorder`), or a **2-up Printable Folded Greeting Card** sheet with fold guide and QR code.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Motion (`motion/react`), Lucide Icons, HTML5 Canvas, Web Audio API, `qrcode`
- **Static & Dev Serving**: Vite 8 + Express (`server.ts`, zero external API keys required)

---

## Available Scripts

```bash
npm install        # Install dependencies
npm run dev        # Start local dev server on port 3000
npm run lint       # Run TypeScript type check (tsc --noEmit)
npm run build      # Build static production bundle to dist/
npm start          # Serve production build from dist/
```
