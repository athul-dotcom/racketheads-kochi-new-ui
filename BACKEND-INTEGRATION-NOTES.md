# Backend Integration & UI Copy Notes (`backend-integration`)

This document summarizes the changes made on the `backend-integration` branch on top of `new-ui`.

## 1. `twb` → `rhk` Key & Prefix Migration
- **`lib/db.ts`**
  - Renamed Redis keys from `twb_*` to `rhk_*`:
    - `rhk_roster`
    - `rhk_events`
    - `rhk_feedbacks`
    - `rhk_gallery`
    - `rhk_analytics:total_views`
    - `rhk_analytics:locations`
    - `rhk_feedback_settings`
  - Updated `generateNextPlayerId()` to generate `RHK-001`, `RHK-002`, etc. (while still recognizing any legacy `TWB-` IDs when calculating the next ID).
- **`app/api/upload/route.ts`**
  - Updated Cloudinary upload folder from `twb_gallery` to `rhk_gallery`.
- **`app/register/page.tsx`**
  - Updated browser `localStorage` draft key from `twb_register_draft` to `rhk_register_draft`.
- **Existing data moves over automatically:** no manual rename is needed. `ensureLegacyKeysMoved()` in `lib/db.ts` runs on the first database access. For every `rhk_*` key that doesn't exist yet, it copies the matching `twb_*` key: roster, events, feedbacks, gallery, feedback settings, view count and locations. The old `twb_*` keys stay as a backup and can be deleted later. This was tested locally: all events, players, gallery items and feedback carried over unchanged.

## 2. Registration Confirmation Contact Links
- **`app/register/page.tsx`**
  - Updated the confirmation card footer from `"Questions? WhatsApp our hosts:"` to `"Questions? Reach out to us:"`.
  - Placed WhatsApp and Instagram on separate lines with their respective icons:
    - WhatsApp icon + clickable `+91 90374 98391` and `+91 97454 77798` (`https://wa.me/...`).
    - Instagram icon + clickable `@racketheadskochi__` (`https://www.instagram.com/racketheadskochi__/`).

## 3. Homepage Copy Updates
- **About Us (`public/content.js`, `public/rh/index.html`)**
  - Updated sub-line to `"Weekends, right here in Kochi."`.
  - Replaced `about.paragraphs` with the updated community story.
  - Updated the **Real community** card copy to `"Meet people, find doubles partners, and make your weekends something to look forward to."`.
- **What We Do (`public/content.js`, `public/rh/index.html`)**
  - Updated subheading to `"Play hard, rest easy - together."`.
  - Replaced `journey` items with:
    1. *Fair Rotations, Real Rallies*
    2. *Zero-Pressure Courts*
    3. *Weekend Reset*
    4. *Easygoing Post-Game Catch-Ups*
- **How a Session Works (`public/content.js`)**
  - Replaced `session` phases with:
    1. *Arrival & Check-In (15 mins early)*
    2. *Guided Group Warm-Up*
    3. *Skill-Matched Doubles Rotations & Fun Games*
    4. *Cool-Down & Hangout*

## 4. Upcoming Events & Closing CTA Logic
- **`public/rh/index.html` & `public/main.js`**
  - Updated `#eventsEmpty` copy to `"Between sessions / No active slots at the moment"` and removed `"every week"` wording.
  - Made `#eventsKicker` dynamic (`"Pick a weekend slot and lock in your spot."` when open sessions exist; `"Weekend slots drop ahead of each session."` otherwise).
  - Removed the redundant `"Not booked yet?"` (`#eventsBook`) block so it cannot appear when no slots are open.
  - Replaced the closing `#join` CTA with `"Ready to step on court? / Grab your spot for the next session."` and dynamic buttons:
    - When open: **Book a Session** + **Get Slot Alerts on WhatsApp**.
    - When closed/paused: primary button switches to **Join WhatsApp Broadcast** and hides the duplicate button.
