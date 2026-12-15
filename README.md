# Noel Atelier — Interactive Christmas Greeting Cards

**Noel Atelier** is a 100% client-side, mobile-first interactive Christmas greeting card web application crafted with React, TypeScript, Tailwind CSS, HTML5 Canvas, and the Web Audio API. It requires **zero API keys, zero external audio assets, and zero environment variables**, working seamlessly offline or on any static host.

---

## Key Features

### 1. 3D Luxury Velvet Envelope Intro with Molten Wax Melt & Realistic Paper Foley Audio
- Opens with a theme-matched textured velvet envelope sealed with a sculpted **3D Metallic Wax Seal** stamped with the recipient's initials (matched to your chosen 24K Gold, Rose Gold, or Platinum Silver finish).
- Clicking **Break Wax Seal** triggers an incandescent molten fissure, animated viscous wax drips, split-seal liquefaction, and a 60fps HTML5 Canvas metallic particle burst.
- **Procedural Web Audio API Foley**: Synchronized multi-stage synthesis creates a crisp wax seal snap & sizzle, fibrous **envelope seam ripping**, and heavyweight **cotton paper rustling** as the glowing greeting card slides out, crowned by a warm celesta reveal chime.

### 2. 3D Metallic Foil Finish Studio (`24K Gold`, `Rose Gold`, `Platinum Silver`)
- Switch instantly between **24K Gold**, **Rose Gold**, and **Platinum Silver** metallic finishes in the customizer.
- Applies animated brushed-metal outer foil borders, inner stationery filigree, corner brackets, pointer-reactive specular glare, luxury portrait frame bezels, wax seal luster, and 3D foil-stamped card typography (heading, live calligraphy recipient name, divider, and signature) with tuned contrast across both dark and light archival paper templates.
- Automatically preserved inside compact `?d=` shareable links so recipients experience the exact foil edition you chose.

### 3. Instant Client-Side Combinatorial Christmas Wish Generator
- Built in `src/utils/wishGenerator.ts` with **zero network calls or API keys**.
- Modular 4-part sentence architecture (`[Opening Hook] + [Festive Imagery] + [Relationship Blessing] + [Closing]`) supporting all **10 languages**, **6 relationships** (*Parents, Best Friend, Partner, Boss/Colleague, Kids, General*), and **4 tones** (*Heartfelt, Funny, Poetic / Shayari, Formal*).
- Seamlessly weaves in the entered recipient name and tracks the last **50 generated wish hashes** in `sessionStorage` to guarantee a fresh, non-repeating wish on every click.

### 4. Family Portrait Photo Frame Upload & Cropping Studio
- Upload a family photo 100% locally via `FileReader` and frame it inside the interactive **Crop & Frame Studio** (`src/components/PhotoCropModal.tsx`) with drag-to-pan, zoom (`100%–300%`), 90° rotation, optional portrait caption, and **4 luxury frames** (*Classic Polaroid*, *Heirloom Oval*, *Winter Arch*, and *Gilded Gallery*).
- Exports cropped portraits locally on HTML5 Canvas—photos never leave your device.

### 5. Atmospheric Holiday Stage & Interactive Card Studio
- **Live Flip-Clock Countdown Banner**: Real-time ticking Days, Hours, Minutes, and Seconds countdown to December 25 with 3D split-flap animations.
- **Interactive Falling Snow (`HTML5 Canvas`) & Twinkling Fairy Lights**: Multi-depth snowfall reacting to pointer breeze plus scalloped glowing top-border lights.
- **Santa Sleigh & Snowburst Trigger**: Click **Magic Snow** or double-tap the night sky to launch Santa & Reindeer trailing golden stardust with sleigh chimes.
- **Interactive Sticker Stamp Drawer**: Place, drag, and remove up to 16 festive SVG stamps persisted in shared links.
- **Scratch-to-Reveal Surprise Blessing (`HTML5 Canvas`)**: Metallic brushed-gold foil scratch-off gift coupon box with touch and mouse support.
- **Six Curated Luxury Editions**: Royal Midnight & Gold, Cozy Fireplace Red, Winter Wonderland, Santa's Workshop, Minimalist Nordic Pine, and Golden Starry Night.
- **Multi-Song Christmas Jukebox (Web Audio API)**: Synthesizes *Jingle Bells*, *We Wish You a Merry Christmas*, *Silent Night*, and *Deck the Halls* with Play/Pause, Next Track, and volume control.
- **Global Multilingual Support (10 Languages + RTL)**: English, Hindi, Spanish, French, German, Portuguese, Arabic (automatic RTL), Chinese, Japanese, and Russian, plus senior-friendly `Aa+ Large Text` mode.

---

## Compact Shareable Links & Rich Social Previews

Clicking **Share Card** compresses all card parameters (recipient, sender, card design, 3D metallic foil finish, song, language, custom wish, gift coupon, and placed stickers) into a compact URL-safe `?d=<compressed_base64>` link, attempts automatic shortening (`is.gd` → `TinyURL`, falling back to `?d=` offline), and opens a multi-platform share sheet for **WhatsApp**, **Facebook**, **LinkedIn**, **Instagram**, **Snapchat**, **X (Twitter)**, **Telegram**, **Email**, and native share.

`index.html` includes full Open Graph and Twitter Card metadata backed by `public/envelope-preview.png` for rich social link previews.

---

## Tech Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Motion (`motion/react`), Lucide Icons, HTML5 Canvas, Web Audio API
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
