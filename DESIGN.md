---
version: alpha
name: Studytomy Portal
description: A clear, educator-led interface for curriculum learning and teaching.
colours:
  light:
    primary: "hsl(201 100% 14%)"
    primary-foreground: "hsl(0 0% 98%)"
    background: "hsl(0 0% 100%)"
    foreground: "hsl(201 100% 10%)"
    surface: "hsl(0 0% 100%)"
    secondary: "hsl(264 40% 97%)"
    muted: "hsl(201 20% 95%)"
    muted-foreground: "hsl(201 25% 42%)"
    accent: "hsl(264.7 39.53% 91.57%)"
    destructive: "hsl(0 69% 50%)"
    border: "hsl(201 20% 88%)"
    focus: "hsl(31 100% 48%)"
  dark:
    primary: "hsl(40 97% 64%)"
    primary-foreground: "hsl(201 100% 14%)"
    background: "hsl(201 65% 8%)"
    foreground: "hsl(0 0% 98%)"
    surface: "hsl(201 60% 10%)"
    secondary: "hsl(201 45% 16%)"
    muted: "hsl(201 45% 16%)"
    muted-foreground: "hsl(201 20% 70%)"
    accent: "hsl(201 45% 18%)"
    destructive: "hsl(0 62.8% 40%)"
    border: "hsl(201 40% 18%)"
    focus: "hsl(31 100% 48%)"
typography:
  body:
    fontFamily: "Wix Madefor Text, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "-0.02em"
  page-title:
    fontFamily: "Wix Madefor Text, sans-serif"
    fontSize: "20px"
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  arabic:
    fontFamily: "Tajawal, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "0em"
rounded:
  sm: "4px"
  md: "6px"
  lg: "8px"
  full: "9999px"
spacing:
  unit: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  primary-button:
    backgroundColor: "{colors.light.primary}"
    textColor: "{colors.light.primary-foreground}"
    rounded: "{rounded.md}"
    height: "36px"
  input:
    textColor: "{colors.light.foreground}"
    rounded: "{rounded.md}"
    height: "36px"
---

## Overview

Studytomy Portal is an educator-led learning workspace. Its interface should feel calm, direct, and dependable while helping students focus on the next learning task and helping educators scan their work efficiently. The existing visual language uses a deep blue foundation, soft lavender highlights, a single sans-serif family, and familiar navigation patterns. Preserve this system and refine it through consistent hierarchy, accessible controls, and clear content states. Source evidence: @apps/web/styles/globals.css and @apps/web/app/layout.tsx.

## Colors

The light theme pairs a deep blue primary with white surfaces, quiet blue-grey secondary text, and soft lavender mist (#E8E1F2) on welcome panels and interactive highlights. Use lighter lavender for adjacent sections. Reserve the warm focus colour for keyboard focus and meaningful highlights. Use destructive colours only for errors or destructive actions. Dark mode uses deep blue surfaces and a warm primary action colour. Keep status meaning visible in text or icons as well as colour.

## Typography

Wix Madefor Text is the Latin UI family for headings, body copy, buttons, and labels. Do not introduce a decorative display face into dashboards or learning tools. Arabic interfaces use Tajawal and remove the Latin tracking adjustment so joined Arabic letterforms remain readable. Keep explanatory copy comfortably readable; use compact sizes only for secondary metadata. Source evidence: @apps/web/app/layout.tsx and @apps/web/styles/globals.css.

## Layout

Use the existing responsive organisation shell and Tailwind breakpoints: compact navigation and stacked content on small screens, with side navigation and multi-column work areas on larger screens. The organisation mobile tab bar is available below the large breakpoint; phone lesson and dialog surfaces account for safe areas. Course lists progress from one column on narrow screens to two, three, and four columns as room allows. Keep the primary task and its status near the top of each screen. The spacing scale follows Tailwind's four-pixel base rhythm. Source evidence: @apps/web/styles/mobile.css, @apps/web/components/Objects/Menus/MobileNav.tsx, and @apps/web/components/Landings/LandingClassic.tsx.

## Elevation & Depth

Use a clear surface, border, or restrained shadow to distinguish a work area. Existing cards and controls use subtle neutral shadows; keep them secondary to typography and spacing. Avoid stacking a strong outline and a broad shadow on every panel. Dialogs and menus must remain visible above scrolling content and respect the existing overlay layers.

## Shapes

The shared controls use compact rounded corners, with larger corners reserved for prominent panels and bottom sheets. Full pills are for compact chips and selected states. Keep a consistent shape within the same control family. Source evidence: @apps/web/components/ui/button.tsx, @apps/web/components/ui/input.tsx, and @apps/web/styles/mobile.css.

## Motion & Micro-interaction

Use motion to confirm a state change, reveal a surface, or show direct manipulation. Keep frequent controls immediate; use short transitions for hover, focus, and pressed states. Prefer transform and opacity for movement, and honour `prefers-reduced-motion` for newly authored animation. Do not add page-load choreography to dashboards or learning flows. Existing mobile sheets and board interactions have specialised motion rules in @apps/web/styles/mobile.css and @apps/web/styles/globals.css.

## Voice & Content Strategy

Write the brand as **Studytomy** and the product as **Studytomy Portal**. Use short, action-led labels and explain what a student can do next. The initial launch subject names are **English**, **Maths**, and **Science**; do not present other subjects as launch offerings. Show course completion, assessment results, and demonstrated mastery as distinct concepts. Never use illustrative progress, scores, curriculum approval, or availability as if they were real learner data.

## Components

- **Navigation:** Keep desktop and mobile navigation destinations consistent. Provide a clear selected state and accessible names for icon-only controls. Mobile tab labels maintain at least 4.5:1 contrast against the translucent bar's worst-case surface; darken a tenant accent only when its original colour does not meet that threshold.
- **Buttons:** Use the shared button variants and preserve visible keyboard focus, disabled, loading, and error states. Compact desktop controls may stay dense; controls intended for touch should provide at least a 44 by 44 CSS-pixel target.
- **Inputs:** Place a visible label before each field. Use helper text for format guidance and associate it with the input. Never rely on placeholder text as the field's only name.
- **Public home page:** Signed-out visitors see a marketing page unless the owner has built a custom landing page. It uses flat full-width bands in brand tokens, the Studytomy mark in the hero, and small working activities whose answers are calculated in code. The hero mark is traced from the logo artwork (@apps/web/components/Landings/Studytomy/studytomyMark.ts) and keeps its exact shapes and gradients, which are the one exception to flat colour. On the first screen its circuit lines are drawn at page size: three stripes in brand orange, red and navy cross the lavender ground in light mode, each carries one thing the Portal is for, and they turn up into the brain and leave on the other side. Keep an edge in the ground colour around the mark wherever it crosses a stripe. One signal at a time travels through, never behind text, and a visitor can pick a stripe or pause it. Other motion belongs to the activities and the learning-steps trace, and all of it stops under `prefers-reduced-motion`. The activities run in one WebGL2 world of small solid blocks (@apps/web/components/Landings/Studytomy/world/engine.ts): the same blocks form the brain and then each lesson, on the subject's flat brand colour. Its movement must show the idea being taught, such as equal bars lining up or dominoes running from a cause to its result, and then settle. Physical scenes follow real laws of motion, worked out in code, and their objects hold together. The controls beside the scene must do everything a drag can. The code loads separately, and visitors without WebGL2, with a slow device or with reduced motion get the flat pictures with the same controls and answers. Describe a feature only when the organisation's settings have it on, and never add testimonials, learner numbers or results that aren't real. Source evidence: @apps/web/components/Landings/Studytomy/StudytomyLanding.tsx.
- **Sign-in and account pages:** Pair the form with a flat lavender (`accent`) brand panel that shows the full-colour Studytomy wordmark and a close crop of its lobes and circuit traces in brand tokens. Never invert or recolor the wordmark. An organisation's own photo or logo replaces the wordmark; over a photo, the small Studytomy mark is a single-colour silhouette. Keep one page-level heading, in the form. Source evidence: @apps/web/components/Auth/AuthBrandingPanel.tsx and @apps/web/components/Auth/AuthBrandArt.tsx.
- **Organisation recovery:** Keep the Studytomy Portal identity visible, label the organisation field, show the tenant domain beside the slug, and explain invalid slugs next to the field. Keep redirects constrained to the validated tenant pattern and preserve the existing safe redirect check.
- **Learning lists and empty states:** Use one page-level heading, then section headings. Explain why content is unavailable and offer the next safe action without implying an empty course catalogue when visibility depends on sign-in.
- **Dialogs:** Follow the existing responsive dialog behaviour, including bottom sheets and safe-area padding on phones. Keep keyboard focus managed by the dialog primitive.

## Do's and Don'ts

- Do keep curriculum, assessment, and progress screens scan-friendly and explicit about review or approval state.
- Do keep learner-facing labels concrete and make keyboard focus visible.
- Do preserve the existing Studytomy wordmark asset and spell the brand in text as **Studytomy**.
- Don't add decorative gradients, emoji as interface icons, or motion without a clear interaction purpose.
- Don't invent course availability, learner metrics, progress, or mastery evidence.
- Don't collapse assessment score, course completion, and concept mastery into one visual measure.
- Don't display additional launch subjects beyond English, Maths, and Science.
