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

## Business details

All contact details are in `src/config/site.ts`. Values starting with `TODO` are placeholders. While a value is a placeholder, its links point to `#contact` instead of a dead address. Plan prices mirror the dashboard seed (`CarVolf/scripts/lib/masters.ts`).

## Contact form

The Book a Demo form (`src/components/landing/enquiry-form.tsx`) posts to a server action (`src/app/actions/enquiry.ts`). The action validates the form with the schema in `src/lib/enquiry.ts`, then appends a row to a Google Sheet through a small Apps Script web app. The Sheet URL and secret stay on the server and never reach the browser.

State and City: State is chosen first. City lists only that state's Tier 1 and Tier 2 cities (Government of India HRA classification: X cities are Tier 1, Y cities are Tier 2), plus Other City for typing any other name. The list is in `src/lib/locations.ts`, and state names match the dashboard's location master. The Sheet gets State, City and a City Tier column (Tier 1, Tier 2 or Other).

Spam filters: a hidden field bots fill in, a minimum fill time of 3 seconds, and a rate limit of 5 submissions per 10 minutes per IP. The rate limit is in memory, so on a serverless host it applies per instance. Cells starting with `=`, `+`, `-` or `@` are stored as text, so the Sheet never runs them as formulas.

Setup:

1. Create a Google Sheet that only your team can open (it will hold customers' names and mobile numbers).
2. In the Sheet, open **Extensions → Apps Script**, replace the code with `docs/google-apps-script.gs` and save.
3. Generate a secret (`openssl rand -hex 32`). In Apps Script go to **Project Settings → Script Properties** and add `CONTACT_SHEET_SECRET` with that value.
4. **Deploy → New deployment → Web app**, with *Execute as: Me* and *Who has access: Anyone*. Authorise it, then copy the web app URL (it ends in `/exec`).
5. Copy `.env.example` to `.env.local` (or set the variables on the host): `CONTACT_SHEET_URL` = the web app URL, `CONTACT_SHEET_SECRET` = the same secret. Restart the server.

In development with no `CONTACT_SHEET_URL`, submissions are printed to the server log and the form shows success. In production with no URL, the form shows an error and the server logs why.

After you edit the script, deploy a new version (**Deploy → Manage deployments → Edit → New version**). The URL stays the same.

## Hosting (Firebase App Hosting)

Project `carvolf-garage`, backend `carvolf-website`, region `asia-south1`. App Hosting needs the Blaze plan. Server settings are in `apphosting.yaml`.

```bash
npx -y firebase-tools@latest deploy --only apphosting
```

Contact form secrets (once the Apps Script is deployed): create them with `apphosting:secrets:set CONTACT_SHEET_URL` and `apphosting:secrets:set CONTACT_SHEET_SECRET`, uncomment the two entries in `apphosting.yaml`, then deploy again.
