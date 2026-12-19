# The9Gifts - Agent Guidelines

## 1. Project Overview & Business Logic

**The9Gifts** is a premium e-commerce platform specializing in high-end customization and corporate gifting.

- **Business Model:** Selling custom merchandise (t-shirts, shirts, bottles, mugs), curated gift hampers, corporate bulk gifting, and seasonal festive gifts.
- **Brand Vibe:** "Boutique, Elegant, Minimalist, Premium". It relies heavily on a clean, light aesthetic inspired by modern magazine layouts and boutique fashion sites (e.g., Commerza theme).
- **Core Technology:** Built on a modern Next.js 15 (App Router) and Payload CMS 3.0 stack. The architecture is dual-track: Payload handles the backend/content schemas, and Next.js handles the frontend rendering.

## 2. Folder Structure & Architecture Rules

### `src/app` (Next.js Frontend)

- Contains all Next.js App Router pages and layouts.
- `(app)` group handles the frontend user-facing website.
- `(payload)` group handles the Payload CMS admin panel.
- **Rule:** Never mix Payload CMS configuration files into the Next.js routing directories.

### `src/blocks` (Payload Blocks & React Components)

- This is where the magic happens. Every major section of a page (Hero, Grid, Slider) is a "Block".
- Each block folder (e.g., `src/blocks/PromoSlider`) MUST contain two files:
  1. `config.ts`: The Payload CMS schema definition (fields for the admin panel).
  2. `Component.tsx`: The React component that renders the frontend UI based on the Payload data.
- **Rule:** If you create a new block, you MUST register it in `src/collections/Pages/index.ts` (Payload) AND `src/blocks/RenderBlocks.tsx` (Next.js).

### `src/collections` (Payload Schemas)

- Defines the database schemas for Pages, Users, Products, Media, etc.
- **Rule:** Do not write frontend React code here. This is strictly for CMS schema definitions.

### `src/components` (Global React Components)

- Contains reusable UI elements that are NOT Payload blocks (e.g., Header, Footer, generic UI buttons, input fields).
- Divided into subfolders like `ui/` (for generic small components) and `Header/` / `Footer/`.

## 3. Styling & Aesthetic Guidelines

When generating or modifying UI components, Agents MUST adhere to the following rules based on the `DESIGN.md` system:

- **Typography:**
  - Use `font-serif italic` (Playfair Display) for large headers, hooks, and hero titles.
  - Use `font-sans` (Inter) for all body text.
  - Use `uppercase tracking-widest text-xs font-semibold` for sub-headers, eyebrows, and button labels.
- **Shapes:**
  - Avoid `rounded-full` (pill buttons). Use sharp corners `rounded-none` or subtle `rounded-sm` for a premium feel.
- **Spacing:**
  - Whitespace is luxury. Use large padding (e.g., `py-16`, `py-24`) for major sections. Do not cramp content.
- **Colors:**
  - Base sections on `bg-background` (white) or `bg-muted` / `bg-accent`.
  - Avoid hardcoded colors. Use semantic Tailwind variables (`text-foreground`, `text-muted-foreground`, `bg-primary`).
- **Animations:**
  - Avoid chaotic 3D rotations or aggressive bouncing.
  - Prefer subtle fades (`opacity-0` to `opacity-100`), smooth sliding (`translate-y`), and slow image scaling on hover (`group-hover:scale-105 duration-700`).

## 4. Working with Images

- **Next.js `<Image>`:** Always use the Next.js `Image` component.
- **`fill` & `sizes` Prop:** If you use `fill` on an image (which is very common for full-bleed blocks), you **MUST** provide a `sizes` prop (e.g., `sizes="(max-width: 768px) 100vw, 50vw"`). Failing to do so will crash the Next.js 15 Turbopack build!
- **Payload Media:** Remember that Payload media fields return an object if populated (`{ url: string, alt: string }`), but might return a string (ID) if not populated. Always safely check: `const imageUrl = typeof item.image === 'object' ? item.image?.url : item.image`.

## 5. Agent Instructions

- **Read First:** Before making structural changes, always check `DESIGN.md` for the latest aesthetic rules and `src/collections` for the latest schema definitions.
- **Do Not Guess Imports:** Verify if the project uses `motion/react` or `framer-motion` before importing animation libraries. (Currently, it uses `motion/react`).
- **CMS Sync:** Any field you add to a `Component.tsx` props interface must be backed by a corresponding field in its `config.ts` Payload schema.
