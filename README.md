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

- **Dark only.** `layout.tsx` sets `.dark` on `<html>`, so the dashboard's dark tokens apply everywhere (`color-scheme: dark`, theme colour `#121212`). The site doesn't follow the visitor's light/dark setting. The light tokens are still there because the dashboard uses them.
- **Marketing type:** display sizes (`display-xl/lg/md`), `lead` and `eyebrow`.
- **Dark showcase styles** ("Dark showcase" block):
  - `.text-gradient`: one phrase per section heading in the brand gradient (blue-400 to periwinkle, both above 6.5:1 on the page background). Pass it as `highlight` to `SectionIntro`.
  - `.glass`: frosted panels (nav bar, hero label, facts strip, floating chips). Falls back to a near-solid panel where `backdrop-filter` isn't supported.
  - `.phone-frame` / `.browser-frame`: device frames around the product mocks (`PhoneFrame`, `BrowserFrame` in `product-mocks.tsx`). Phones shrink to fit narrow screens, with a maximum of 320px.
  - `.tone-glow`: a soft glow in a row's accent colour behind its screen. `.caption-rule`: the small spaced-capitals caption under feature intros.
  - `.rotate-words`: the hero's rotating role, pure CSS and timed for exactly four words.
  - `main { overflow-x: clip }`: glows and chips reach past their columns, so the page clips them at its edge. This has to be on `<main>`, not `<body>`: body overflow is handed to the viewport, and phones would then lay the page out wider than the screen.
- **Corners:** the dashboard's radius tokens all resolve to 6px (`rounded-card`, `rounded-tag`, ...). The showcase pieces use larger, explicit radii: nav 18px, facts strip 20px, module cards 16px, chips 14px, call-to-action 24px. Pills (`rounded-full`) are used for the hero label and the module strip.
- **Layout:**
  - The header is a fixed glass bar floating over the hero.
  - The hero fills the screen with the video.
  - The dashboard preview has its own "One Screen" section below the hero.
  - How It Works is a numbered six-step timeline (down the page on phones, across it from 1024px). Steps 1–3 are marked as inside the Job Card.
  - Each feature row sits on its own band, and the bands alternate in shade. Each band pairs a photo of that part of the garage with the matching screen, in a phone or browser frame overlapping the photo's lower edge (see Photos below).
  - Sticky tabs at the top of Features (`FeatureTabs`) jump to each band and mark the one in view. On phones the row scrolls sideways and keeps the current tab centred.
  - "Everything Included" is a compact checklist of the modules; the bands above explain them.
- **Phones** (below 640px unless noted):
  - The dashboard preview is capped at 560px tall and fades out.
  - The module checklist drops to one column (two from 640px).
  - Pricing becomes a sideways swipe row below 768px.
  - Section spacing is tighter, and the billing toggle and footer links are 44px tall.
  - The hero heading scales with screen width below 400px, so "Multi-Branch Owner?" fits on one line down to 320px.
- **Motion** (all off under reduced motion; CSS in `globals.css` → "Page motion", pieces in `src/components/landing/motion.tsx` and `count-up.tsx`):
  - Sections rise and fade in once on scroll (`reveal()`, `RevealObserver`), and `data-stagger` lists bring their items in one by one. The hero plays on load with CSS alone (`enter()`).
  - Hero: the label resolves letter by letter (`ShimmerText`), and the role in the headline cycles through four words every 3 seconds (under reduced motion it shows "Garage Owner?" only). Screen readers and search engines get a full descriptive `h1` instead.
  - Dashboard preview: chart bars grow, figures count up (`CountUp`) and table rows arrive in turn.
  - Button labels roll on hover (`RollLabel`), nav links draw an underline, and module cards lift with a blue hairline.
  - A scrolling strip of modules (`Marquee`, pauses on hover), check marks ticking in the check-in mock, and floating glass chips that drift on the feature photos. The closing call-to-action panel has a garage photo behind it.
  - Pricing figures count to the new price when switching monthly and yearly, and FAQ answers slide open.
  - Scroll-linked (CSS `animation-timeline`, "Scroll-linked motion" in `globals.css`):
    - a reading-progress line along the bottom of the nav bar;
    - the hero footage easing back as you scroll past;
    - the dashboard preview tilting flat as it comes into view;
    - device frames drifting for depth;
    - headings rising, and the call-to-action panel growing in.

    Browsers without scroll timelines (Firefox today) show these static.

## Hero video

A muted, looping garage clip plays behind the hero headline (`src/components/landing/hero-video.tsx`). The files are self-hosted in `public/media/`, so the CSP's `default-src 'self'` covers them:

| File | Format | Size |
| --- | --- | --- |
| `hero-garage.mp4` | H.264 High, 1280×720, 30 fps, 11.8 s, ~0.9 Mbps, web-optimised (moov first), no audio | ~1.3 MB |
| `hero-garage-poster.jpg` | First frame of the loop | ~75 KB |

MP4 only: every current browser plays H.264, so there's no WebM copy.

**Source and license:** supplied by the CarVolf team as `hero_video.mp4` (4K, 13 s) on 1 December 2026. TODO: record where the clip comes from (shot in-house, or which stock site and clip) and its license here before relying on it commercially.

**Edits:** the original's last 1.2 s are crossfaded into its first 1.2 s, so the loop is 11.8 s long and has no visible jump (the clip starts with the bonnet closed and ends with it open). The audio is dropped and the clip is scaled from 4K to 720p.

**Re-encode** with the Swift scripts in `scripts/hero-video/`. They use macOS's own AVFoundation, so no ffmpeg is needed:

```bash
swift scripts/hero-video/loop.swift source.mp4 public/media/hero-garage.mp4 900000 1.2 public/media/hero-garage-poster.jpg
swift scripts/hero-video/luma.swift public/media/hero-garage.mp4
```

The arguments are the bitrate in bits per second and the crossfade length in seconds. `luma.swift` measures how bright the clip gets behind the hero text and prints the contrast each scrim strength would give; see Readability below.

**Loading and fallbacks:** the HTML ships with `preload="none"` and only the poster, so the video never holds up first paint, and without JavaScript the poster is all that shows. After load, the clip starts on every screen size, phones included (it is about 1.4 MB), unless reduced motion is requested or Save-Data is on; those visitors keep the poster, as do phones where the browser refuses autoplay (iOS Low Power Mode, for example). The clip pauses when the hero scrolls out of view.

**Readability:** the clip plays full-bleed behind the hero under a 60% black scrim, and the bottom 40% fades into the page background. Measured with `luma.swift`: frames every 0.25 s, the brightest 1% of pixels in the text area (the middle 70% of the frame). The brightest frame peaks at relative luminance 0.49, which gives:

| Text | Contrast on the brightest frame |
| --- | --- |
| Headline (white) | 8.9:1 |
| Lead (80% white) | 6.4:1 |
| Small print under the buttons (70% white) | 5.3:1 |

All of these pass AA (4.5:1). The 4K original is brighter in its first second (a white bonnet, luminance 0.70), but in the loop those frames appear only during the crossfade, blended with darker footage. If you swap the clip, run `luma.swift` on the new file, and raise the scrim (`bg-black/60` in `src/components/landing/home-page.tsx`) if the 70% white figure drops below 4.5:1.

## Photos

Seven photos supplied by the CarVolf team on 1 December 2026 (2000×1333 JPEGs): six for the feature bands, plus one behind the closing call-to-action panel.

**Source and license:** TODO. Record where each photo comes from (a stock site and photo link, or shot in-house) and its license before relying on them commercially.

Several photos show third-party marks: a Castrol cap, a Shell oil can, Dickies, Buick and Castrol signs, an AMG sign and BMW/Mercedes badges. One also shows readable number plates. Check that the license covers commercial use with these visible and implies no endorsement; otherwise swap or crop them.

| File (`public/media/photos/`) | Where | Scene |
| --- | --- | --- |
| `front-desk` | Front Desk band | Technician at an open bonnet in a bright service bay |
| `workshop` | Workshop band | Mechanic under a car raised on a lift |
| `accounts` | Accounts band | Busy workshop with several cars on lifts |
| `store` | Store band | Engine oil being poured from a can |
| `delivery` | Delivery band | Purple car with its bonnet open in a bay |
| `team` | Team band | Mechanic working under a car |
| `cta` | Call-to-action background | Car with its bonnet up in a dark garage |

**Sizes:**
- Band photos are cropped to 4:3 and saved at two widths:
  - `-1200.jpg`: 88–220 KB, about 0.9 MB for all six;
  - `-640.jpg`: 36–90 KB, about 370 KB for all six.
- `team` is cropped tighter and lower, so the face stays above the phone frame that overlaps the photo.
- The call-to-action background keeps the original 3:2 frame: `cta-1600.jpg` is 171 KB and `cta-800.jpg` is 60 KB.

Every photo uses `srcSet`/`sizes` and loads lazily as it nears the screen.

**Readability over the call-to-action photo:** a 70% black wash sits over it. Measured on the brightest 1% of the photo behind the text, that leaves the white heading at 9.3:1 and the grey lead at 5.7:1.

**Replacing a band photo:** keep the 4:3 crop, both widths, and anything important in the upper half, since the device frame covers the lower part. With macOS `sips`, for a 2000×1333 original:

```bash
sips -c 1333 1777 original.jpg --out crop.jpg
sips -s format jpeg -s formatOptions 55 --resampleWidth 1200 crop.jpg --out public/media/photos/NAME-1200.jpg
sips -s format jpeg -s formatOptions 60 --resampleWidth 640 crop.jpg --out public/media/photos/NAME-640.jpg
```

## Business details

The built-in contact details are in `src/config/site.ts`, and everything else on the page is in `src/content/defaults.ts`. Both can be changed from the admin panel (below) without touching code. Values starting with `TODO` are placeholders: while a value is a placeholder, its links point to `#contact` instead of a dead address. Plan prices mirror the dashboard seed (`CarVolf/scripts/lib/masters.ts`): changing a price in the admin panel doesn't change what the dashboard charges.

## Admin panel (`/admin`)

https://carvolf-garage.web.app/admin edits all the text on the home page: hero, facts, How It Works, the six feature bands (text, photo choice, chips), modules, pricing and plans, FAQ, call to action, contact section, business details and the search listing. It also lists Book a Demo enquiries (with CSV download) and keeps the history of every publish.

**How content reaches the page.** All page content is one JSON document, `content/live`, in the `website` Firestore database, checked against `src/content/schema.ts`.
- **Publish** in the admin saves it, and it shows on the live site straight away: after load, the page fetches `content/live` once (Firestore REST, no SDK) and switches to it if its version is newer than the copy built into the page.
- **Every build** reads `content/live` and bakes it into the HTML, so search engines and the first paint see the latest text. The build log says which version it baked. If it can't be read (offline, not published yet, or it fails the schema), the build uses the built-in content and prints a warning.
- So after a save, visitors may briefly see the previous text until the new copy loads; the next deploy removes that. The search listing (title and description) is in the page's `<head>`, so it changes only on the next deploy.
- Content that fails the schema is never shown; the page keeps what it had. Text is rendered as plain text (no HTML), and links are only built from checked values (https, mailto, tel, wa.me).
- Fixed by the design and not editable: the number of roles (4), facts (4), steps (6), feature bands (6, each with its own product screen in code) and plans (4, linked to the dashboard's plan codes), the product screens, the photos themselves (pick from the six in `public/media/photos`), the video and the colours. Icons are picked from the list in `src/content/icons.ts`.
- New fields added to the schema later come from `defaults.ts` until someone edits them, so older saved content keeps working.

**Who can sign in.** Email and password only. Only addresses on the allow-list with a confirmed email can publish or read enquiries; `firestore.rules` enforces this, not the page.

**One-time setup (Firebase console, project carvolf-garage):**
1. **Authentication → Get started** (once per project; until then every sign-in fails with "Sign-in isn't set up").
2. Authentication → Sign-in method → **Email/Password** → enable (leave "Email link" off).
3. Authentication → Settings → User actions → **untick "Enable create (sign-up)"**, so accounts can only be created in the console.

**Add an admin:**
1. Authentication → Users → **Add user**: their email and a password (you type it there; or a long random one if they'll set their own).
2. Firestore → database `website` → collection `admins` → add a document whose **ID is the email in lower case** (the console wants one field; add any, e.g. `note` = `admin`, the rules don't read it). Remove the document to remove the admin; nobody can change this list from the website.
3. **Confirm the email** (the rules require it). Either they sign in at `/admin` and press **Send confirmation email**, then open the link; or they press **Set or reset password** on the sign-in screen and set a password from the emailed link, which confirms it too. Then they sign in again.
- Forgotten passwords use Set or reset password. Emails come from noreply@carvolf-garage.firebaseapp.com (text under Authentication → Templates); check spam the first time. The address must be able to receive email.

**Safety nets.**
- Each publish has a version number. The rules accept only the next number, so if two people edit at once, the second publish is refused instead of overwriting the first, and the admin says who published.
- Every publish also writes a copy to `contentHistory`. The History tab lists the last 25; Restore loads one into the editor, and Publish makes it live again.
- Unsaved edits trigger a warning before leaving the page. Discard returns to the live version.
- The CSV download escapes values that start with `=`, `+`, `-` or `@`, so a spreadsheet doesn't run them as formulas.

**Rules tests.** `npm run test:rules` starts the Firestore emulator and checks the rules: who can read and publish content, version checks, the history copy, the admin list and enquiries.

**Testing the admin locally.** Build against the Firebase emulators so nothing touches the live project:

```bash
npx -y firebase-tools@latest emulators:start --only firestore,auth --project carvolf-garage
NEXT_PUBLIC_FIREBASE_EMULATORS=1 npm run build
npx -y serve@14.2.4 out -l 3204
```

Add an admin to the emulator (`curl -X PATCH -H "Authorization: Bearer owner" -H "Content-Type: application/json" -d '{"fields":{}}' http://127.0.0.1:8080/v1/projects/carvolf-garage/databases/website/documents/admins/admin@example.com`), open http://localhost:3204/admin and sign in as that address. Create the account in the emulator (`curl -X POST -H "Authorization: Bearer owner" -H "Content-Type: application/json" -d '{"email":"admin@example.com","password":"any-password"}' http://127.0.0.1:9099/identitytoolkit.googleapis.com/v1/projects/carvolf-garage/accounts`); set-password links appear at http://127.0.0.1:9099/emulator/v1/projects/carvolf-garage/oobCodes instead of being emailed. Never deploy an emulator build: run a normal `npm run build` before deploying.

**Limits to know.**
- Each page view makes one Firestore read for `content/live`. The free Spark plan includes 50,000 reads a day, shared with the admin; past that, the page keeps the content built into it until the quota resets. Redeploy after big edits so the baked copy is current.
- Photo uploads aren't supported (new Storage buckets need the paid Blaze plan). To add a photo, add its files to `public/media/photos` and its name to `PHOTO_NAMES` in `src/content/schema.ts`.
- An admin can still write `content/live` without the history copy by calling Firestore directly; the admin panel always writes both.

## Contact form

The Book a Demo form (`src/components/landing/enquiry-form.tsx`) validates with the schema in `src/lib/enquiry.ts`, then `src/lib/submit-enquiry.ts` saves the enquiry from the browser into its own Firestore database, **`website`** (collection `enquiries`, region `asia-south1`), in project `carvolf-garage`. It is separate from the dashboard's data. The Firestore SDK loads only when someone submits the form.

State and City: State is chosen first. City lists only that state's Tier 1 and Tier 2 cities (Government of India HRA classification: X cities are Tier 1, Y cities are Tier 2), plus Other City for typing any other name. The list is in `src/lib/locations.ts`, and state names match the dashboard's location master. Each enquiry stores State, City and City Tier (Tier 1, Tier 2 or Other).

**Security rules** (`firestore.rules`): visitors may only create an enquiry; admins (see Admin panel) may read them. Every write must have exactly the expected fields with valid types, lengths, allowed values, a valid Indian mobile number and the server's own timestamp. Nobody can change or delete enquiries from the website. If you add a form field, update the schema, `submit-enquiry.ts` and the rules together, then deploy the rules. The form no longer asks for Branches, Vehicles Serviced a Month, Plan of Interest or Best Time to Call (December 2026). The rules still accept those four as optional, checked fields, so a visitor with the old page open can still submit during a deploy; they can be dropped from the rules later. Always deploy the rules with or before the site (`--only hosting,firestore`): the new form is rejected by the old rules.

Spam filters in the browser: a hidden field bots fill in, a minimum fill time of 3 seconds, and at most 3 sends per 10 minutes per browser. These are courtesy checks; the rules are the security boundary. Rules can't rate-limit by visitor, so for heavier spam protection turn on Firebase App Check (reCAPTCHA) later.

**Reading enquiries:** the admin panel's Enquiries tab, or Firebase console → Firestore → choose database `website` → `enquiries`. Delete protection is on for the database.

**Google Sheet and email copy:** after an enquiry is saved, the browser also posts it to a Google Apps Script web app (`scripts/enquiry-email.gs`). The script adds a row to the Google Sheet **CV Business Request** (created in the script owner's Drive the first time; run `setup` once to create it and see its link) and emails the request to the team inbox set in `NOTIFY_TO` in the script, with the customer's email as Reply-To. The Sheet and recipient are fixed in the script, fields are checked there, cells are stored as text, and daily caps (500 rows, 60 emails) stop a flood. Neither step is awaited by the page: if both fail, the enquiry is still in Firestore. Its web app URL is in `.env.production` as `NEXT_PUBLIC_ENQUIRY_EMAIL_URL` (committed on purpose: it is public in the page anyway). Use the deployment's `/exec` URL with access *Anyone*; a `/dev` or library link won't work. The website shows hello@carvolf.com.

## Security

**No secrets are in this repository** (checked December 2026, including git history): no passwords, private keys, service-account files or tokens. Admin passwords live only in Firebase Authentication, set by each admin. Test files use `example.com` addresses and emulator-only credentials.

**Values that are public on purpose.** A static site has no server to hide anything, so anything the browser uses is visible to visitors anyway. Moving these to environment variables would not hide them; they are protected by rules and restrictions instead:
- **Firebase web config** (`src/lib/firebase.ts`: API key, project and app IDs). It only identifies the project; what anyone can do is decided by `firestore.rules` and Firebase Authentication. **Restrict the key** (one-time): Google Cloud console → APIs & Services → Credentials → the "Browser key" for carvolf-garage →
  - Application restrictions: *Websites*: `https://carvolf-garage.web.app/*`, `https://carvolf-garage.firebaseapp.com/*`, any custom domain, and `http://localhost:*/*` for local builds.
  - API restrictions: *Restrict key* to Cloud Firestore API, Identity Toolkit API and Token Service API.
- **Apps Script web app URL** (`.env.production`). Anyone can post to it; the script checks every field, fixes the recipient and Sheet, stores cells as text and caps rows and emails per day. An older deployment URL is still in the git history: in the Apps Script editor, Deploy → Manage deployments → **archive every deployment except the current one**, so old URLs stop working.
- **The team inbox** (`NOTIFY_TO` in `scripts/enquiry-email.gs`) runs inside Google Apps Script and is never sent to visitors.

**Admin panel.** `/admin` isn't linked from the site and is sent with `noindex`, but hiding it is not the protection: sign-in, a confirmed email and the `admins` allow-list (enforced by `firestore.rules`, tested by `npm run test:rules`) are. In Firebase Authentication → Settings, also turn on a **password policy** (at least 12 characters) and keep **email enumeration protection** on, and keep sign-up turned off (see Admin panel).

**Known limits.**
- The CSP allows inline scripts (`'unsafe-inline'`): Next.js static export needs them. All page text is rendered as plain text, never as HTML.
- The contact form and the public `content/live` read can't be rate-limited per visitor by rules. On the free plan, abuse can use up the daily quota (the page then falls back to its built-in content) but can't run up a bill. Firebase App Check (reCAPTCHA) is the next step if spam appears.
- `npm audit` reports `@grpc/grpc-js` (high) through `firebase`. It is used only by the server-side Firestore SDK; this site uses the Lite SDK and REST, so it is neither bundled nor run. npm's suggested fix downgrades Firebase to v9, so it's left as is until Firebase updates it.

## Android app download

The "Download the App" section (`#download`, after Pricing, plus an "Android App" footer link) offers the Android APK. Firebase Hosting serves the file from this site at `/downloads/carvolf-garage.apk`, so the CSP needs no change. Settings are in `src/config/android-app.ts`; the build reads the APK itself (`src/lib/android-apk.ts`) to show its size and SHA-256.

- **The APK isn't committed** (`.gitignore`): binaries would grow the repo with every release. Before each build, copy the signed release APK to `public/downloads/carvolf-garage.apk`.
- **Empty `version` means "coming soon":** the section still shows, and the button pops a toast instead of downloading (no size or checksum line). With a version set, `npm run build` fails if the APK is missing, so a deploy from a fresh checkout or another worktree can't ship a dead link.
- **New release:** copy the new APK over the old one, set `version` (and `minAndroid` if its minSdk changed), then build and deploy as usual. Keep the file name: links people have shared keep working. `Cache-Control: no-cache` (all paths) means visitors get the new file straight away.
- `firebase.json` sends the APK as `application/vnd.android.package-archive` with `Content-Disposition: attachment` (needed because `nosniff` is on) and `X-Robots-Tag: noindex`.
- **Spark quota risk.** The free plan allows about 360 MB of Hosting transfer a day, shared by the whole site. Every download counts the full APK size: a 30 MB APK uses it up after about a dozen downloads. Past the limit Firebase disables the **whole website**, not just the download, until the quota resets. Keep the APK small (release build, R8/minify, ABI splits or an App Bundle-derived universal APK), watch **Hosting → Usage** in the console, and move to the Blaze plan (10 GB/month at no cost, then $0.15/GB; set a budget alert) once downloads grow. Nothing here can rate-limit downloads per visitor.
- **Trust.** Visitors must allow installs from their browser. Sign every APK with the same release key, or Android refuses to update over an older install.

## Hosting (Firebase Hosting)

Project `carvolf-garage`, site https://carvolf-garage.web.app, on the free Spark plan. `next build` writes the static site to `out/`; Firebase Hosting serves it with the security headers in `firebase.json`.

```bash
npm run build
npx -y firebase-tools@latest deploy --only hosting,firestore --project carvolf-garage
```

The Content-Security-Policy allows the admin panel's sign-in (the Identity Toolkit and Secure Token APIs). `/admin` is also sent with `X-Robots-Tag: noindex`.

There's no CI: merging into `main` doesn't update the live site. Build and deploy from an up-to-date `main` after each merge, or the live site and `main` drift apart. Deploying an unmerged branch also works, but the next deploy from `main` replaces it.

Roll back from the Firebase console: **Hosting → Release history → Roll back**.
