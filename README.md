# CarVolf Garage website

The marketing landing page for CarVolf Garage. It's a static Next.js 16 site, separate from the dashboard app (`../CarVolf`).

```bash
npm install
npm run dev      # http://localhost:3100
npm run build
```

## Theme

The site uses the dashboard's design system, CarVolf UI (Ghost-UI foundations). `src/app/globals.css` copies the dashboard's tokens verbatim (layers 1–4, typography and base), so the two stay one theme. If you change a token, change it in `CarVolf/src/app/globals.css` first, then copy it here. `Logo`, `Button` and `Badge` are copies of the dashboard components.

Differences from the dashboard, all at the end of `globals.css`:

- Light mode only. The dark tokens are kept under `.dark` (as in the dashboard) but the site never sets that class.
- Display type sizes (`display-xl/lg/md`), `lead` and `eyebrow` for marketing headings, plus the `rounded-island` section radius.
- Corners: 6px everywhere, with no pill shapes. The radius tokens keep the dashboard's names (`rounded-card`, `rounded-tag`, …) but all resolve to 6px.
- Motion (all off under reduced motion; CSS in `globals.css` → "Page motion", pieces in `src/components/landing/motion.tsx` and `count-up.tsx`):
  - Sections rise and fade in once on scroll (`reveal()`, `RevealObserver`); `data-stagger` lists bring their items in one by one. The hero plays on load with CSS alone (`enter()`).
  - Hero: the label resolves letter by letter (`ShimmerText`), chart bars grow, figures count up (`CountUp`), table rows arrive in turn.
  - Button labels roll on hover (`RollLabel`); nav links draw an underline; module cards lift with a blue hairline.
  - A scrolling strip of modules (`Marquee`, pauses on hover), a progress line across the seven stages, check marks ticking in the check-in mock, floating note chips.
  - Pricing figures count to the new price when switching monthly and yearly; FAQ answers slide open.
  - Scroll-linked (CSS `animation-timeline`, "Scroll-linked motion" in `globals.css`): a reading-progress line under the header, the hero's blue panel easing back, the dashboard preview tilting flat as it comes into view, product mocks drifting for depth (capped so they stay inside their panels), headings rising and the call-to-action band growing in. Browsers without scroll timelines (Firefox today) show these static.

## Hero video

A muted, looping garage clip plays behind the hero headline (`src/components/landing/hero-video.tsx`). The files are self-hosted in `public/media/`, so the CSP's `default-src 'self'` covers them:

| File | Format | Size |
| --- | --- | --- |
| `hero-garage.webm` | VP9, 1280×720, 30 fps, 11.9 s, no audio | ~390 KB |
| `hero-garage.mp4` | H.264 High, 1280×720, 30 fps, faststart, no audio | ~680 KB |
| `hero-garage-poster.jpg` | First frame of the loop | ~55 KB |

**Source and license:** "Car Mechanic Entering a Garage" by Artem Podrez on Pexels, https://www.pexels.com/video/8986491/ (downloaded 1 December 2026). It is used under the [Pexels License](https://www.pexels.com/license/): free for commercial use, attribution not required, modification allowed. The license doesn't allow selling unaltered copies, implying that people shown endorse CarVolf, or redistributing the clip on other stock sites. The mechanic seen in the clip isn't presented as CarVolf staff or a customer.

**Edits:** seconds 6–19.1 of the original, with the last 1.2 s crossfaded into the start so the loop has no visible jump. Re-encode with ffmpeg:

```bash
FC="[0:v]fps=30,scale=1280:720:flags=lanczos,split[s1][s2];[s1]trim=7.2:19.1,setpts=PTS-STARTPTS[a];[s2]trim=6:7.2,setpts=PTS-STARTPTS[b];[a][b]xfade=transition=fade:duration=1.2:offset=10.7,format=yuv420p[v]"
ffmpeg -i source.mp4 -filter_complex "$FC" -map "[v]" -t 11.9 -an -c:v libx264 -preset slow -crf 27 -profile:v high -movflags +faststart public/media/hero-garage.mp4
ffmpeg -i source.mp4 -filter_complex "$FC" -map "[v]" -t 11.9 -an -c:v libvpx-vp9 -crf 38 -b:v 0 -row-mt 1 public/media/hero-garage.webm
ffmpeg -i public/media/hero-garage.mp4 -frames:v 1 -q:v 4 public/media/hero-garage-poster.jpg
```

**Loading and fallbacks:** the HTML ships with `preload="none"` and only the poster, so the video never holds up first paint, and without JavaScript the poster is all that shows. After load, the clip starts only on screens 640px and wider, when reduced motion isn't requested and Save-Data is off. Phones and reduced-motion visitors keep the poster. The clip pauses when the hero scrolls out of view.

**Readability:** an 88% scrim in the panel's own colour (90% under `.dark`) sits over the footage and fades to solid where the dashboard preview overlaps. Measured against every frame, the worst case for `fg-subtle` text is 5.1:1 in light and 4.9:1 in dark (AA). If you swap the clip, run that check again, since darker or busier footage may need a stronger scrim.

## Business details

All contact details are in `src/config/site.ts`. Values starting with `TODO` are placeholders. While a value is a placeholder, its links point to `#contact` instead of a dead address. Plan prices mirror the dashboard seed (`CarVolf/scripts/lib/masters.ts`).

## Contact form

The Book a Demo form (`src/components/landing/enquiry-form.tsx`) validates with the schema in `src/lib/enquiry.ts`, then `src/lib/submit-enquiry.ts` saves the enquiry from the browser into its own Firestore database, **`website`** (collection `enquiries`, region `asia-south1`), in project `carvolf-garage`. It is separate from the dashboard's data. The Firestore SDK loads only when someone submits the form.

State and City: State is chosen first. City lists only that state's Tier 1 and Tier 2 cities (Government of India HRA classification: X cities are Tier 1, Y cities are Tier 2), plus Other City for typing any other name. The list is in `src/lib/locations.ts`, and state names match the dashboard's location master. Each enquiry stores State, City and City Tier (Tier 1, Tier 2 or Other).

**Security rules** (`firestore.rules`): visitors may only create an enquiry. Every write must have exactly the expected fields with valid types, lengths, allowed values, a valid Indian mobile number and the server's own timestamp. Nobody can read, change or delete enquiries from the website. If you add a form field, update the schema, `submit-enquiry.ts` and the rules together, then deploy the rules.

Spam filters in the browser: a hidden field bots fill in, a minimum fill time of 3 seconds, and at most 3 sends per 10 minutes per browser. These are courtesy checks; the rules are the security boundary. Rules can't rate-limit by visitor, so for heavier spam protection turn on Firebase App Check (reCAPTCHA) later.

**Reading enquiries:** Firebase console → Firestore → choose database `website` → `enquiries`. Delete protection is on for the database.

**Google Sheet and email copy:** after an enquiry is saved, the browser also posts it to a Google Apps Script web app (`scripts/enquiry-email.gs`). The script adds a row to the Google Sheet **CV Business Request** (created in the script owner's Drive the first time; run `setup` once to create it and see its link) and emails the request to carvolfgarage@gmail.com with the customer's email as Reply-To. The Sheet and recipient are fixed in the script, fields are checked there, cells are stored as text, and daily caps (500 rows, 60 emails) stop a flood. Neither step is awaited by the page: if both fail, the enquiry is still in Firestore. Its web app URL is in `.env.production` as `NEXT_PUBLIC_ENQUIRY_EMAIL_URL` (committed on purpose: it is public in the page anyway). Use the deployment's `/exec` URL with access *Anyone*; a `/dev` or library link won't work. The website shows hello@carvolf.com.

## Hosting (Firebase Hosting)

Project `carvolf-garage`, site https://carvolf-garage.web.app, on the free Spark plan. `next build` writes the static site to `out/`; Firebase Hosting serves it with the security headers in `firebase.json`.

```bash
npm run build
npx -y firebase-tools@latest deploy --only hosting,firestore --project carvolf-garage
```

Roll back from the Firebase console: **Hosting → Release history → Roll back**.
