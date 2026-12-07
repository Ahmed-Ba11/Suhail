# Coding Agent Prompt — Saudi Tourism iPhone Web App Welcome Screens

## Role & Objective
You are implementing the full-bleed city welcome screens for a Saudi tourism iPhone Web App / PWA.

- **Brand Color Palette:**
  - **Ivory (Primary Text / Sky Tone):** `#F5F0E6` / `#F2ECE1`
  - **Amber (Primary Accent / CTA):** `#C89B62`
  - **Deep Espresso (Scrim / Dark Base):** `#130F0B`
- **Visual Direction:** Calm, luxury editorial travel UI — an uncluttered, airy ivory sky in the upper 35–40% for the minimal brand mark, a crisp iconic landmark in the center, and a velvety espresso-amber fade in the lower third so typography and CTA buttons pop with high contrast.

---

## 1. Image Asset Strategy & Maximum Quality Rules (Zero Quality Loss)

We have pre-exported high-resolution `@3x` iPhone Retina assets (`1290×2796 px`, WebP quality `92` with subtle anti-banding micro-grain) inside `02_WebP_Clean_ForCSSGradient/`.

### Mandatory Rules
1. **Use the Clean WebP Assets (`02_WebP_Clean_ForCSSGradient/`):**
   - Place the files in `/public/images/welcome/` (or your project's static assets folder).
   - Prefer the clean versions over the pre-baked scrim versions so the bottom gradient is rendered natively by CSS at full display color depth (zero compression banding on iPhone OLED screens and automatic adaptation across different iPhone aspect ratios).
2. **Prevent Double-Compression & Blur:**
   - Never pass these WebP files through lossy build-time image compressors or downscalers.
   - If using **Next.js `<Image>`**, pass `unoptimized` (or `quality={95}` with `sizes="100vw"`) so Next.js does not re-encode the pre-optimized `@3x` WebP.
   - If using standard HTML/React `<img>`, serve the `1290×2796` WebP directly.
3. **Instant Perceived Loading (Zero White Flash):**
   - Set `background-color: #130F0B;` on the root welcome container so no white flash appears before the image paints.
   - On the active city hero `<img>`, always include `fetchpriority="high"`, `loading="eager"`, and `decoding="async"`.
   - Preload the default city image in `<head>`:
     ```html
     <link
       rel="preload"
       as="image"
       type="image/webp"
       href="/images/welcome/01_makkah_jabal_al_nour_1290x2796_clean.webp"
     />
     ```
   - When switching cities, preload the target city image in memory (`const img = new Image(); img.src = nextSrc;`) before triggering the crossfade transition.

### Asset Map & Recommended Focal Framing (`object-position`)

| City / Variant | Filename (`02_WebP_Clean_ForCSSGradient/`) | Recommended `object-position` |
| --- | --- | --- |
| Makkah — Jabal al-Nour | `01_makkah_jabal_al_nour_1290x2796_clean.webp` | `center 52%` |
| Jeddah — Al-Balad Roshan | `02_jeddah_al_balad_roshan_1290x2796_clean.webp` | `center 42%` |
| Riyadh — Diriyah Alley | `03_riyadh_diriyah_alley_1290x2796_clean.webp` | `center 44%` |
| Riyadh — Al Masmak | `04_riyadh_al_masmak_1290x2796_clean.webp` | `center 44%` |
| Riyadh — Kingdom Centre (Minimal) | `05_riyadh_kingdom_centre_minimal_1290x2796_clean.webp` | `center 45%` |
| Riyadh — Metro & KAFD | `06_riyadh_metro_kafd_bright_1290x2796_clean.webp` | `center 52%` |
| Riyadh — Kingdom Centre (Real) | `07_riyadh_kingdom_centre_real_1290x2796_clean.webp` | `center 42%` |

---

## 2. Full-Bleed iPhone Safari & PWA Layout Architecture

1. **HTML `<head>` Configuration:**
   ```html
   <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
   <meta name="theme-color" content="#130F0B" />
   <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
   ```
   `viewport-fit=cover` ensures the background image extends cleanly behind the iPhone Dynamic Island / notch and Home Indicator.

2. **Dynamic Viewport Height (Avoid Safari Toolbar Clipping):**
   - Always use `height: 100dvh; min-height: -webkit-fill-available;` on the welcome container (never `100vh`, which causes Safari's collapsing address bar to clip bottom buttons).

3. **Zero-Distortion Scaling & Safe Areas:**
   ```css
   .welcome-screen {
     position: relative;
     width: 100%;
     height: 100dvh;
     min-height: -webkit-fill-available;
     overflow: hidden;
     background-color: #130F0B;
   }

   .welcome-bg-img {
     position: absolute;
     inset: 0;
     width: 100%;
     height: 100%;
     object-fit: cover;
     object-position: center 45%;
     pointer-events: none;
     user-select: none;
     -webkit-user-drag: none;
     transform: translateZ(0); /* Crisp GPU compositing on iOS Safari */
   }

   .welcome-content {
     position: relative;
     z-index: 2;
     height: 100%;
     display: flex;
     flex-direction: column;
     justify-content: space-between;
     padding-top: calc(env(safe-area-inset-top) + 20px);
     padding-bottom: calc(env(safe-area-inset-bottom) + 28px);
     padding-inline: 24px;
   }
   ```

---

## 3. Multi-Stop Eased Scrim Gradients (Zero Banding)

### Why Multi-Stop Easing Matters
A basic 2-stop gradient (`rgba(0,0,0,0.8)` to `transparent`) creates a harsh mid-screen seam and muddies the airy ivory atmosphere. Use a dedicated `.welcome-scrim` overlay `<div>` above the `<img>` and below `.welcome-content` with **two layered multi-stop cubic-eased gradients**:

```css
.welcome-scrim {
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  background:
    /* Layer 1: Subtle top status-bar protection over bright Ivory sky */
    linear-gradient(
      to bottom,
      rgba(19, 15, 11, 0.24) 0%,
      rgba(19, 15, 11, 0.09) 9%,
      rgba(19, 15, 11, 0.00) 19%
    ),
    /* Layer 2: Velvety 5-stop bottom espresso scrim (WCAG AA+ contrast) */
    linear-gradient(
      to top,
      rgba(19, 15, 11, 0.95) 0%,
      rgba(19, 15, 11, 0.84) 17%,
      rgba(19, 15, 11, 0.54) 33%,
      rgba(19, 15, 11, 0.20) 47%,
      rgba(19, 15, 11, 0.00) 60%
    );
}
```

- **Key Rule:** Keep the middle band (`19%` to `40%` from the top) at `0%` opacity so the landmark and ivory sky remain crisp, bright, and untouched.

---

## 4. Foreground UI Composition & Native-Like Motion

1. **Top Zone (`0%–18%`):** Keep minimal — only a subtle centered brand mark or compact back/language control. Never place heavy cards or text over the ivory sky.
2. **Middle Zone (`18%–60%`):** Leave completely open so the landmark silhouette breathes cleanly.
3. **Bottom Zone (`60%–100%`):**
   - **Headline:** `#F5F0E6` (Ivory), crisp semi-bold weight, subtle `text-shadow: 0 2px 16px rgba(19, 15, 11, 0.35)`.
   - **Subtitle / City Label:** `rgba(245, 240, 230, 0.78)`, maximum 2 concise lines.
   - **Primary CTA Button (choose one style consistently):**
     - *Frosted Glass Pill (Editorial):*
       ```css
       .cta-glass {
         background: rgba(245, 240, 230, 0.14);
         backdrop-filter: blur(14px);
         -webkit-backdrop-filter: blur(14px);
         border: 1px solid rgba(245, 240, 230, 0.26);
         color: #F5F0E6;
         border-radius: 9999px;
       }
       ```
     - *Solid Amber Pill (High Contrast):*
       ```css
       .cta-amber {
         background: #C89B62;
         color: #130F0B;
         font-weight: 600;
         border-radius: 9999px;
       }
       ```
4. **Smooth City-Switch Transition:**
   - Crossfade between city images using `opacity` (`350ms cubic-bezier(0.22, 1, 0.36, 1)`) paired with a subtle settle scale (`scale(1.03)` -> `scale(1)`).
   - Respect `@media (prefers-reduced-motion: reduce)` by disabling scale animations and falling back to a quick opacity fade.

---

## 5. Final Verification Checklist
- [ ] Zero image stretching, blur, or double-compression across iPhone SE (`375×667`), iPhone 15/16 (`393×852`), and iPhone 16 Pro Max (`430×932`).
- [ ] `100dvh` and `env(safe-area-inset-*)` verified in iOS Safari (address bar collapsed and expanded) and standalone PWA mode.
- [ ] `-webkit-backdrop-filter` renders cleanly on iOS Safari.
- [ ] Zero white flash on initial page load and when switching cities.
- [ ] Ivory text and CTA buttons meet WCAG AA+ contrast across all 7 city screens.
