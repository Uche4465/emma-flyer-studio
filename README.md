# ✨ Emma Flyer Studio — Premium Flyer Designer

A professional, browser-based flyer design studio built with React + Vite. Create stunning marketing flyers with 4 premium templates, drag-and-drop editing, AI-powered copywriting, and high-resolution export.

![Emma Flyer Studio](https://img.shields.io/badge/React-Vite-blue?style=flat-square) ![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-v4-38B2AC?style=flat-square) ![License](https://img.shields.io/badge/License-MIT-green?style=flat-square)

## 🎨 Features

- **4 Premium Templates** — Glow, Split, Torn Paper, Event/Conference
- **Drag & Drop Editor** — Move and resize every element freely
- **AI Copywriter** — Generate high-converting marketing copy with Google Gemini
- **Dark/Light Themes** — Professional themes across all templates
- **High-Res Export** — Download print-ready PNG at 3x resolution
- **Custom Backgrounds** — Upload and adjust position/zoom for top & bottom images
- **Extras Layer System** — Add pricing cards, images, shapes, and dot grids
- **Edge Styles** — Torn, slant, arrow, and straight divider options (T3/T4)

## 🚀 Quick Start

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

## 🔑 AI Copywriter Setup (Optional)

To enable the AI copy generation feature:

1. Get a free API key from [Google AI Studio](https://aistudio.google.com/apikey)
2. Create a `.env` file in the project root:

```env
VITE_GEMINI_API_KEY=your_api_key_here
```

3. Restart the dev server

## 🏗️ Tech Stack

- **React 19** — UI framework
- **Vite 8** — Build tool
- **Tailwind CSS v4** — Styling
- **html2canvas-pro** — High-res image export
- **Lucide React** — Premium icons
- **Google Gemini API** — AI copywriting

## 📦 Build for Production

```bash
npm run build
```

## 🌐 Deploy to Vercel

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

1. Push to GitHub
2. Import the repo in Vercel
3. Add `VITE_GEMINI_API_KEY` as an environment variable (optional)
4. Deploy!

## 📄 License

MIT — Built with ❤️ by Emma Creatives
