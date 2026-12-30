# Haris Shahnawaz - Portfolio Website

A modern, responsive portfolio website built with React, Vite, and Tailwind CSS v4, showcasing my projects, skills, and experience as a **MERN Stack Developer** (using TypeScript in projects).

## 🌐 Live Demo
[View Live](https://harisshahnawaz.vercel.app/)

## 📸 Preview
![Portfolio Preview](./screenshot.png)

## 🛠️ Built With
- **React 19** - Frontend library
- **Tailwind CSS v4** - Utility-first styling with light/dark theme support
- **Vite** - Build tool & production bundling
- **Framer Motion** - Animations with reduced-motion support
- **React Icons** - Icon library
- **React Router DOM** - Client-side routing
- **EmailJS** - Contact form email delivery

## ✨ Features
- Fully responsive design (mobile, tablet, desktop)
- Light / dark theme toggle persisted in `localStorage`
- Smooth scroll navigation
- Animated sections with Framer Motion
- Projects showcase with live demo links
- Skills section with categorized tech stack
- About section with education timeline, stats, and downloadable resume
- Contact form powered by EmailJS with validation and spam protection
- Social media links

## 📂 Project Structure
```
├── public/
│   ├── logo.png
│   └── resume.pdf
├── scripts/
│   └── compress-images.mjs
├── src/
│   ├── assets/
│   │   ├── assets.js       # Navigation, profile asset & project data
│   │   ├── techStack.js    # Categorized tech stack data
│   │   └── *.webp          # Optimized WebP images
│   ├── components/
│   │   ├── Navbar.jsx
│   │   ├── Hero.jsx
│   │   ├── Work.jsx
│   │   ├── Skills.jsx
│   │   ├── About.jsx
│   │   ├── Contact.jsx
│   │   └── Footer.jsx
│   ├── context/
│   │   ├── ThemeContext.jsx
│   │   └── useTheme.js
│   ├── pages/
│   │   └── Home.jsx
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env.example
├── index.html
├── LICENSE
└── vite.config.js
```

## 🚀 Getting Started

### Prerequisites
- Node.js
- npm

### Installation
1. Clone the repository
```bash
git clone https://github.com/HarisShahnawaz/My-Portfolio-Website.git
```

2. Navigate to project directory
```bash
cd My-Portfolio-Website
```

3. Install dependencies
```bash
npm install
```

4. Configure environment variables
Copy `.env.example` to `.env` and add your EmailJS credentials:
```bash
VITE_EMAILJS_SERVICE_ID=your_service_id
VITE_EMAILJS_TEMPLATE_ID=your_template_id
VITE_EMAILJS_PUBLIC_KEY=your_public_key
```

5. Run development server
```bash
npm run dev
```

6. Open browser and visit
```
http://localhost:5173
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
