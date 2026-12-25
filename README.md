# LALITA PASHU KHADYA BHANDAR (`ललिता पशु खाद्य भांडार`)

> पेंड, भुसा, चुनी व पशुखाद्याचे रिटेल व होलसेल विक्रेते

Complete, production-ready full-stack website featuring an interactive cinematic countryside environment, six individually navigable animal catalogues (`Cow`, `Horses`, `Goats`, `Sheep`, `Hens`, `Buffaloes`), WhatsApp & phone enquiry integration, and a private authenticated administrator dashboard.

---

## Verified Business Identity
- **Business Name:** `LALITA PASHU KHADYA BHANDAR`
- **Marathi Name:** `ललिता पशु खाद्य भांडार`
- **Description:** `पेंड, भुसा, चुनी व पशुखाद्याचे रिटेल व होलसेल विक्रेते`
- **Contact Numbers:** `9422033035`, `9404314103`, `7498503346`

No prices, no sample products, no invented business history, no fake shop photographs, and no customer registration exist anywhere in this project.

---

## Architecture Highlights
- **Frontend:** Next.js 16 (App Router) + React 19 + TypeScript (strict) + Tailwind CSS v4
- **Interactive Countryside Environment:**
  - **Desktop (`>= 1024px` with WebGL):** Three.js + React Three Fiber 3D scene with curved photorealistic Sahyadri countryside backdrop, rolling grass meadow terrain, instanced swaying 3D grass blades, drifting clouds, flying birds, and all 6 photorealistic cutout animals with individual raycast hover/click navigation, contact shadows, gentle breathing motion, and GSAP ScrollTrigger camera flight.
  - **Mobile / Low-power / Reduced Motion / WebGL fallback:** Ultra-fast photorealistic layered meadow with touch-friendly non-overlapping animal targets and an optional 3D Live View toggle.
  - **Accessibility:** Full keyboard-accessible Animal World card grid right below the meadow so 3D is never the only navigation method.
- **Database & Media Storage:**
  - **Production:** Native **Supabase PostgreSQL + Supabase Storage** adapter with strict Row Level Security (`supabase/schema.sql`).
  - **Local / Self-Contained Mode:** Automatic built-in `node:sqlite` database (`.data/lalita.db`) + validated local disk image storage (`.data/uploads/` served safely via `/api/media/[filename]`).
- **Private Admin Security (`/admin`):**
  - Credentials read exclusively from server-side environment variables (`ADMIN_USERNAME`, `ADMIN_INITIAL_PASSWORD`) on first bootstrap and immediately hashed with `crypto.scryptSync` + per-user random salt.
  - HMAC-SHA256 hashed session tokens stored in `admin_sessions` with `HttpOnly`, `SameSite=Lax`, and `Secure` (on HTTPS) cookies.
  - Login rate limiting, logout session revocation, password change (revokes other sessions), zero public registration, and server-side authorization on every `/api/admin/*` route.
  - Image upload validation checking file size (≤ 5 MB), MIME type (`JPEG`, `PNG`, `WebP`), AND binary magic bytes.
- **No Pricing Anywhere:** Strictly four product form fields (`Image`, `Name`, `Description`, `Animal Catalogue`) plus publish/availability flags.

---

## Local Development

1. Install dependencies:
   ```bash
   npm install --legacy-peer-deps
   ```
2. Copy `.env.example` to `.env.local` and fill in your values:
   - `NEXT_PUBLIC_SITE_URL`
   - `ADMIN_USERNAME`
   - `ADMIN_INITIAL_PASSWORD`
   - `SESSION_SECRET` (generate with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`)
3. Start development server:
   ```bash
   npm run dev
   ```
4. Build & verify:
   ```bash
   npm run typecheck
   npm run lint
   npm run build
   ```

---

## Production Deployment (Vercel + Supabase)

1. Create a new Supabase project and run [`supabase/schema.sql`](supabase/schema.sql) in the SQL Editor.
   This creates all tables, enables Row Level Security (RLS), inserts the 6 empty animal categories, sets the verified contact details, and creates the `lalita-media` storage bucket.
2. Push this repository to GitHub (`.env.local` and `.data/` are automatically excluded by `.gitignore`).
3. Import the GitHub repository into **Vercel** and configure these Environment Variables:
   - `NEXT_PUBLIC_SITE_URL` (your production HTTPS domain)
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `SUPABASE_STORAGE_BUCKET=lalita-media`
   - `ADMIN_USERNAME`
   - `ADMIN_INITIAL_PASSWORD`
   - `SESSION_SECRET` (32+ random hex chars)
4. Deploy and verify `/`, all `/catalogue/[slug]` pages, `/contact`, `/robots.txt`, `/sitemap.xml`, and `/admin` sign-in.

---

## Current Visual Asset Note
Because Blender was not available in the local build environment, the 3D countryside scene uses high-resolution, lighting-matched photorealistic animal cutout textures (`public/images/cutouts/*.png`) grounded onto a real interactive 3D WebGL meadow with swaying grass blades, drifting clouds, flying birds, contact shadows, and GSAP ScrollTrigger camera motion. This avoids artificial/cartoonish primitive 3D geometry while staying fast and realistic. Custom Blender `.glb` models can be swapped into `src/components/CountrysideScene3D.tsx` at any time if desired.
