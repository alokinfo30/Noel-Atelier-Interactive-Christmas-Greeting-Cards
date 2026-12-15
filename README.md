# Noel Atelier — Interactive Christmas Greeting Cards

**Noel Atelier** is a 100% client-side, mobile-first interactive Christmas greeting card web application crafted with React, TypeScript, Tailwind CSS, HTML5 Canvas, and the Web Audio API. It requires **zero API keys or environment variables** and works seamlessly offline or on any static host.

---

## Key Features

### 1. 3D Luxury Velvet Envelope Intro with Molten Wax Melt
- Opens with a theme-matched textured velvet envelope sealed with a hand-poured **3D Gold Wax Seal** stamped with the recipient's initials.
- Clicking **Break Wax Seal** triggers an incandescent molten fissure, animated viscous gold wax drips, split-seal liquefaction, a 60fps HTML5 Canvas golden particle burst, and a synthesized celesta chime before the 3D flap unfolds and slides out the glowing card.

### 2. Instant Client-Side Combinatorial Christmas Wish Generator
- Built in `src/utils/wishGenerator.ts` with **zero network calls or API keys**.
- Modular 4-part sentence engine (`[Opening Hook] + [Festive Imagery] + [Relationship Blessing] + [Closing]`) supporting all **10 languages**, **6 relationships** (*Parents, Best Friend, Partner, Boss/Colleague, Kids, General*), and **4 tones** (*Heartfelt, Funny, Poetic / Shayari, Formal*).
- Seamlessly weaves in the entered recipient's name and tracks the last **50 generated wish hashes** in `sessionStorage` so every click produces a fresh, non-repeating message instantly.

### 3. Family Portrait Photo Frame Upload & Cropping Studio
- Upload a family photo 100% locally via `FileReader` and frame it inside the interactive **Crop & Frame Studio** (`src/components/PhotoCropModal.tsx`) with smooth drag-to-pan, zoom (`100%–300%`), 90° rotation, optional portrait caption, and **4 luxury frames** (*Classic Polaroid*, *Heirloom Oval*, *Winter Arch*, and *Gilded Gallery*).
- Renders cropped portraits locally on HTML5 Canvas—photos never leave the user's device.

### 4. Atmospheric Holiday Stage & Interactive Card Studio
- **Live Flip-Clock Countdown Banner**: Real-time ticking Days, Hours, Minutes, and Seconds countdown to December 25 with 3D split-flap animations.
- **Interactive Falling Snow (`HTML5 Canvas`) & Twinkling Fairy Lights**: Parallax snowfall reacting to pointer breeze plus scalloped glowing top-border lights.
- **Santa Sleigh & Snowburst Trigger**: Click **Magic Snow** or double-tap the sky to launch Santa & Reindeer trailing golden stardust.
- **Interactive Sticker Stamp Drawer**: Place, drag, and remove up to 16 festive SVG stamps persisted in shared URLs.
- **Scratch-to-Reveal Surprise Blessing (`HTML5 Canvas`)**: Metallic brushed-gold foil scratch-off gift coupon box with touch and mouse support.
- **Six Curated Luxury Editions**: Royal Midnight & Gold, Cozy Fireplace Red, Winter Wonderland, Santa's Workshop, Minimalist Nordic Pine, and Golden Starry Night.
- **Multi-Song Christmas Jukebox (Web Audio API)**: Synthesizes *Jingle Bells*, *We Wish You a Merry Christmas*, *Silent Night*, and *Deck the Halls* with Play/Pause, Next Track, and volume control.
- **Global Multilingual Support (10 Languages + RTL)**: English, Hindi, Spanish, French, German, Portuguese, Arabic (automatic RTL), Chinese, Japanese, and Russian, plus senior-friendly `Aa+ Large Text` mode.

---

## Compact Shareable Links & Rich Previews

Clicking **Share Card** compresses all card parameters into a compact URL-safe `?d=<compressed_base64>` link, attempts automatic shortening (`is.gd` → `TinyURL`, falling back to `?d=` offline), and opens a multi-platform share sheet for WhatsApp, Facebook, LinkedIn, Instagram, Snapchat, X, Telegram, Email, and native share.

`index.html` includes full Open Graph and Twitter Card tags backed by `public/envelope-preview.png` for rich social link previews.

---

## Available Scripts

```bash
npm install        # Install dependencies
npm run dev        # Start local dev server on port 3000
npm run lint       # Run TypeScript type check (tsc --noEmit)
npm run build      # Build static production bundle to dist/
npm start          # Serve production build from dist/
```
