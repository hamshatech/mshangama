# Mountain of Restoration Church Int'l (Urejesho Church) — Website

Static rebuild of **urejeshochurch.org** with all requested fixes applied. Pure HTML/CSS/JS — no build step.

## Structure
```
site/
  index.html          Home
  about.html          About / 12 Core Values / Statement of Faith
  founder.html        Leadership (Apostle Peter & Rev. Anna) + Leadership Gallery
  ministries.html     Ministries directory (filter chips)
  events.html         Events & Conferences (now a SUBMENU under Ministries)
  services.html       Weekly service schedule
  media_centre.html   Media Centre — embedded YouTube live + uploads
  membership.html     Membership roadmap + volunteer forms
  prayer.html         Prayer portal + interactive prayer wall
  giving.html         Giving calculator (M-Pesa / Card / Bank) + receipt
  contact.html        Contact, embedded map, FAQs
  css/style.css       Shared stylesheet
  js/main.js          Shared behaviour
```

## The 5 requested fixes
1. **Loader stuck at top** — rebuilt as a proper full-screen preloader that ALWAYS hides:
   fades on `window.load`, a 1.8s DOMContentLoaded timer, and a hard 2.6s backstop
   (then the node is removed from the DOM). `noscript` fallback hides it if JS is off.
2. **Building Project Spotlight too big** — now a contained card (grid + capped media
   height, `max-height: 420px`), not a full-viewport section. All gradients are dark
   indigo/purple with white or gold (high-contrast) text — fonts no longer blend away.
3. **Events under Ministries** — `events.html` removed from the top-level nav and now
   sits in the **Ministries ▾** dropdown (hover on desktop, tap on mobile), with the
   parent item highlighted while on the Events page.
4. **Media Centre → "YouTube"** — section renamed from "YouTube Channel" to just
   **YouTube**, and instead of only linking the channel it EMBEDS players from the
   official channel `@UREJESHOCHURCH` (ID `UCRim6giU63wkBjwD2AFqfWQ`):
   - **Live stream** via `youtube-nocookie.com/embed/live_stream?channel=...`
   - 6 real uploaded videos (launching service, fasting & prayer, Rose Muhando
     testimony, Martha Mwaipaja live, etc.). Click-to-load facades keep pages fast.
5. **Rev. Anna Nyaga images** — official portrait set to the newly uploaded
   `images/gallery/photo2.jpg` (Rev. Anna clapping) on the Founder page, plus a new
   **Leadership & Ministry Moments gallery** there containing all 19 uploaded gallery
   photos and the existing Rev. Anna / Apostle Nyaga images, with a lightbox viewer.

## Deployment (cPanel)
Upload the **contents of `site/`** into `public_html/` (overwrite existing .html files;
`css/` and `js/` are new folders). Images stay where they are — pages reference the
existing `https://urejeshochurch.org/images/...` assets.

## Local preview
```bash
cd site && python3 -m http.server 8080
```
