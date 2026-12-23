# Swetha Hospitals — OP, LAB & Pharmacy Portal

Next.js 16 (App Router, TypeScript) + Tailwind CSS v4 + `shadcn/ui` desk management demo built with Swetha Hospitals branding (`#206868` teal, `#E86028` orange, `#505050` charcoal).

## Demo Login (Single Authorized Account Only)

- **Username:** `swethahospitals`
- **Password:** `1234`
- No signup or new-user creation is enabled.
- Session persists via cookie (`/api/auth` + `document.cookie`) and `localStorage` so refreshing keeps you logged in with no loading screen flash.

## Navigation (Left Sidebar Panel)

- **OP (Outpatient Desk)**
  - **New Patient** — Auto-generated 6-digit `Ref. No`, personal info, doctor selector (`Dr. Krishna Chaitanya ₹200/-`, `Dr. Doctor 2 ₹500/-`, `Dr. Doctor 3 ₹500/-`, `Dr. Doctor 4 ₹1,000/-`), live consultation bill & `Print`, plus Recent OP Registrations table.
  - **Add Lab Tests** — Load patient by `Ref. No`, ranked shortcut search (e.g. `cue` → Complete Urine Examination), bill generation, `Print`, payment confirmation, and `Send` to LAB.
  - **Old Patient** — Search by `Ref. No`, print-only Lab Reports automatically synced from LAB, and dated Receipts (OP, Lab, Pharmacy).
- **LAB (Diagnostic Laboratory)**
  - **All Sent Tests** · **Pending / Upload** · **Completed Reports**
  - Search by `Ref. No`, click `Completed` → `Upload Photos` (click or drag-and-drop), automatically synced to **OP → Old Patient**.
- **PHARMA (Pharmacy Counter)**
  - **New Bill** — Load patient by `Ref. No`, alphabetical A–Z medicine autocomplete (e.g. `do` → Dolo 500, Dolo 650, ...), quantity steppers, `Print` bill.
  - **Pharmacy Receipts** — Search & reprint all issued pharmacy bills with dates.
  - **Medicine Catalog** — Browse the A–Z catalog with form filters (`TAB`, `SYRUP`, `CAP`, etc.).

## Sample Ref. Nos

- `104821` (Ramesh Kumar) — Completed lab reports ready to print in OP → Old Patient.
- `209344` (Lakshmi Narayana) — Pending tests waiting in LAB (`LIPID`, `HBA1C`, `TSH`).
- `317652` (Ananya Reddy) — Existing consultation and pharmacy receipts.

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Deploying to Vercel

This project is pre-configured for zero-config Vercel deployment.

1. Push the repository to GitHub, GitLab, or Bitbucket.
2. Import the repository in [Vercel](https://vercel.com/new).
3. **Important:** Set **Root Directory** to `hospital-app`.
4. Leave **Framework Preset** as `Next.js` (Build Command: `npm run build`, Output Directory: default).
5. No environment variables are required for this demo mode.
6. Click **Deploy**.

> **Note:** Demo records (patients, bills, uploaded lab report photos) are stored in the browser's `localStorage`. For multi-device hospital production use, connect a database (e.g., Postgres/Supabase) and server-side authentication.
