# AmaShop Frontend

Standalone Vite multi-page e-commerce frontend ready for deployment on Vercel.

## Features
- Home page with category cards and Top Sellers product scroller
- Category filtering (`phones`, `tvs`, `laptops`)
- Sign-up, sign-in, and demo Google sign-in
- Shopping cart (add, view, delete, checkout)
- Automatic `localStorage` demo fallback when the Spring Boot backend is not connected (set `VITE_DEMO_MODE=true` to force demo mode)

## Local Development
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
```

## Deploy to Vercel
Import this repository in Vercel and deploy directly — `vercel.json` is already configured. Optionally add the environment variable `VITE_DEMO_MODE=true` to avoid probing backend routes.
