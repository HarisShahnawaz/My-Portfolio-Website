# Haris Shahnawaz - Portfolio Website

A modern, responsive portfolio website built with React 19, Vite, Tailwind CSS v4, and Framer Motion, showcasing my projects, skills, and experience as a **MERN Stack Developer** (using TypeScript in projects), complete with a privacy-focused visitor analytics backend and a private `/admin` dashboard.

## 🌐 Live Demo
[View Live](https://harisshahnawaz.vercel.app/)

## 📸 Preview
![Portfolio Preview](./screenshot.png)

## 🛠️ Built With
- **React 19** — Frontend library
- **Tailwind CSS v4** — Utility-first styling with CSS-variable light/dark theme support
- **Vite** — Build tool, manual chunking, and gzip/brotli asset compression
- **Framer Motion** — Animations with `MotionConfig reducedMotion="user"` and `useReducedMotion` support
- **React Icons** — Icon library
- **React Router DOM 7** — Client-side routing (`/` and lazy-loaded `/admin`)
- **EmailJS** — Contact form email delivery
- **Vercel Serverless Functions (`/api`) + MongoDB Atlas (Mongoose)** — Privacy-friendly visitor analytics and single-admin authentication (`bcryptjs` + `jsonwebtoken`)

## ✨ Features
- **Hero Section**: Responsive layout (portrait left, intro right on desktop; stacked on mobile) with subtle theme-aware 3D parallax background
- **Work Section**: Interactive 4-panel Featured Accordion (`Smart Community`, `TeyzixMarket`, `CV-Pulse`, `Vendor Management`) and responsive project grid
- **Skills Section**: Scroll-driven MERN exploded architecture view (`React`, `Express`, `Node.js`, `MongoDB`) plus categorized tech stack
- **About & Experience**: `Software Engineering Intern` at `Teyzix-Core`, education timeline, stats, and downloadable resume
- **Contact Form**: EmailJS integration with validation, loading/success/error feedback, honeypot spam protection, and cooldown
- **Theme & Effects**: Light/dark theme toggle with subtle non-blocking dither burst, light animated ASCII band above the footer, and full `prefers-reduced-motion` support
- **Privacy-Friendly Analytics & Private `/admin` Dashboard**:
  - Records anonymous random visitor/session IDs, page/section views, outbound link clicks, device/OS/browser, and approximate geo from Vercel headers (`x-vercel-ip-*`)
  - Keyed HMAC IP hashing (`IP_HASH_SECRET`) — raw IP addresses are never stored; 90-day MongoDB TTL auto-deletion; footer privacy notice
  - Single-admin `/admin` dashboard (lazy-loaded, `noindex, nofollow`, not linked in navbar) protected by bcrypt + JWT `HttpOnly; Secure; SameSite=Strict` cookies and DB-backed login rate limiting

## 📂 Project Structure
```
├── api/
│   ├── _lib/
│   │   ├── auth.js         # JWT cookie signing, verification & requireAdmin middleware
│   │   ├── db.js           # Cached Mongoose connection for serverless reuse
│   │   ├── models.js       # VisitEvent (90d TTL), LoginAttempt (90d TTL), RateLimit schemas
│   │   └── security.js     # Bot filter, HMAC IP hashing, UA/header/body helpers
│   ├── admin.js            # Authenticated overview, activity, visitor, login logs, CSV export, delete
│   ├── auth.js             # Single-admin login, logout, session verification & rate limiting
│   └── track.js            # Public POST /api/track endpoint (ignores bots & admin sessions)
├── public/
│   ├── logo.png
│   ├── og-preview.png
│   └── resume.pdf
├── scripts/
│   ├── compress-images.mjs # WebP conversion script
│   └── hash-password.mjs   # Bcrypt password hash generator for ADMIN_PASSWORD_HASH
├── src/
│   ├── assets/
│   │   ├── assets.js       # Navigation, profile asset & project data
│   │   ├── techStack.js    # Categorized tech stack data
│   │   └── *.webp          # Optimized WebP images
│   ├── components/
│   │   ├── admin/          # VisitsChart.jsx, VisitorModal.jsx
│   │   ├── effects/        # AsciiBand.jsx, DitherBurst.jsx
│   │   ├── hero/           # HeroParallaxBg.jsx
│   │   ├── skills/         # MernExplodedView.jsx
│   │   ├── work/           # FeaturedAccordion.jsx
│   │   ├── Navbar.jsx, Hero.jsx, Work.jsx, Skills.jsx, About.jsx, Contact.jsx, Footer.jsx
│   ├── context/
│   │   ├── ThemeContext.jsx
│   │   └── useTheme.js
│   ├── lib/
│   │   └── tracker.js      # Non-blocking client analytics helper
│   ├── pages/
│   │   ├── Home.jsx
│   │   └── Admin.jsx       # Lazy-loaded private dashboard
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env.example
├── index.html
├── LICENSE
├── vercel.json
└── vite.config.js
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- npm
- Vercel CLI (`npm i -g vercel`) for running `/api/*` locally with `vercel dev`
- MongoDB Atlas cluster

### Installation
1. Clone the repository
```bash
git clone https://github.com/HarisShahnawaz/My-Portfolio-Website.git
cd My-Portfolio-Website
```

2. Install dependencies
```bash
npm install
```

3. Generate your admin password hash
```bash
npm run hash-password
```

4. Configure environment variables
Copy `.env.example` to `.env` and fill in your values (never add a `VITE_` prefix to server secrets):
```bash
# Client-side EmailJS (public keys)
VITE_EMAILJS_SERVICE_ID=your_service_id
VITE_EMAILJS_TEMPLATE_ID=your_template_id
VITE_EMAILJS_PUBLIC_KEY=your_public_key

# Server-only (used exclusively by /api/*)
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/portfolio?retryWrites=true&w=majority
IP_HASH_SECRET=long_random_hex_secret
JWT_SECRET=long_random_hex_secret
ADMIN_EMAIL=harisshahnawaz97@gmail.com
ADMIN_PASSWORD_HASH=$2b$12$...
```

5. Run locally
- Frontend only (`vite`):
  ```bash
  npm run dev
  ```
- Full stack with `/api/*` serverless routes (recommended for testing tracking & `/admin`):
  ```bash
  vercel dev
  ```

6. Lint & production build
```bash
npm run lint
npm run build
```

## 📬 Contact
- **Email:** harisshahnawaz97@gmail.com
- **LinkedIn:** [Haris Shahnawaz](https://www.linkedin.com/in/harisshahnawaz/)
- **GitHub:** [HarisShahnawaz](https://github.com/HarisShahnawaz)
- **Instagram:** [shahnawaz.haris](https://www.instagram.com/shahnawaz.haris/)

## 📄 License
This project is open source and available under the [MIT License](LICENSE).

---
⭐ If you like this project, please give it a star on GitHub!
