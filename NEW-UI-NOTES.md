# New UI: notes for deploying

This branch (`new-ui`) adds the new RacketHeads Kochi front end on top of the existing app.
The backend (APIs, admin, Razorpay, emails, QR codes) is unchanged, except for one new route, `/api/likes`.

## What changed

- **Public pages:** `/`, `/gallery`, `/book`, `/feedback`, `/terms`, `/privacy` and `/refunds` are served from `public/rh/*.html` through rewrites in `next.config.ts`. `/itinerary` redirects to `/#session`.
- **Shared design files:** `public/styles.css`, `public/main.js` and `public/content.js`, plus the images and videos in `public/assets`, `public/gallery`, `public/videos` and `public/photos`.
- **Register (`app/register`):** new design, with the same form, Razorpay flow, waitlist and confirmation logic.
  - Field checks come from `lib/validate.ts`.
  - Sessions that have already started can't be booked (`lib/sessionTime.ts`).
- **Feedback form:** moved to `/feedback/form` (`app/feedback/form`) and given the new design, with the same questions and saving.
- **Shared frame for the React pages:** `components/rh/Shell.tsx` (navbar, footer, loader). Its markup is generated into `components/rh/markup.ts`.
- **New route:** `app/api/likes` stores gallery likes in Redis under the keys `rhk:likes:<id>`.

## Data the front end reads (all existing endpoints)

- `/api/registration-status`: open sessions for Book Now and Register.
- `/api/events`: every event.
  - Upcoming sessions show on the home page, including ones whose registration is closed.
  - A session's card changes to "Happening now" during its time slot and "Session ended" after it. It leaves the site 30 minutes after its end time.
  - Times are read from the event's time text (for example "6:00 AM - 9:00 AM") in India time. Events are never deleted, only hidden.
- `/api/gallery`: dashboard uploads drive the Gallery page.
  - Photos and videos are sorted by type.
  - Files that can't be shown (for example iPhone HEIC files saved as .jpg) are skipped.
- `/api/track`: page views (the React pages use the existing Tracker component instead).

## Please check after deploying

1. Add a test event and open registration. It should show on Home (Upcoming events), Book Now and Register.
2. Make one paid test booking. The Razorpay window should open, and the QR email should arrive.
3. Close registration for an upcoming event. It should stay on Home as "Registration closed".
4. Upload one photo and one video in the admin gallery. They should appear on `/gallery` under Photos and Videos.
5. Open feedback for a session. The Feedback page should link to `/feedback/form`.

## Notes

- If a session is cancelled, delete the event; closing registration means "the session is still on".
- The form checks run in the browser. Adding the same checks in `/api/register` and `/api/feedback` would make them complete.
- **Email on Register (`lib/emailCheck.ts`):** before payment, the site checks the email so the QR pass can be delivered.
  - Common typos are caught (`gmial.com` suggests `gmail.com`).
  - Temporary-inbox services are refused.
  - The domain must accept mail. This uses a public DNS lookup (Cloudflare DNS over HTTPS); only the part after the `@` is looked up.
  - It can't prove that a mailbox like `xyz@gmail.com` really exists. For that, send a 6-digit code to the email and ask for it before payment (one-time code, done on the server with the existing mailer).
- Five gallery uploads in the dashboard are the same iPhone HEIC photo saved with a .jpg name. Chrome can't show them, so they're skipped.
