---
name: Modern_Tech_Minimalism
description: Generates UI components following Modern Tech Minimalism (Zen/Linear) principles. Invoke when designing landing pages, dashboards, or refining UI for high-end SaaS aesthetics.
---

# Modern Tech Minimalism Skill

This skill enforces a specific design language inspired by high-end SaaS products (Linear, Stripe, Raycast, Zen). It focuses on rigorous spacing, clear hierarchy, and sophisticated visual treatments.

## 1. Core Design Principles

### Space & Layout (空间留白)
- **Macro Spacing**: Sections must have ample breathing room. Use `py-24` (96px) or `py-32` (128px) for major sections.
- **Micro Spacing**: Elements within a component should be clearly separated. Use `gap-6` (24px) or `gap-8` (32px).
- **Container**: Standard container max-width is `max-w-7xl` (1280px) or `max-w-5xl` (1024px) for focused content.
- **Grid**: Use CSS Grid for layouts. Bento grids (irregular grid cells) are preferred for features.
  - **Bento Ratio**: Use `grid-cols-12`. Typical split: `col-span-8` (main) + `col-span-4` (supplementary) for visual rhythm.

### Hierarchy (层级关系)
- **Primary**: H1 Headlines (High contrast, 48px-72px, `tracking-tight`), Primary Buttons (Solid background, brand color).
- **Secondary**: Subheadings (Muted text `text-muted-foreground`, 18px-20px), Secondary Buttons (Outline or Ghost), Card Titles.
- **Tertiary**: Borders (`border-white/10` or `border-black/5`), Background patterns, Decorative gradients.

### Component Order (组件顺序)
Strictly follow this flow for Landing Pages:
1.  **Navbar**: Sticky, backdrop-blur. Logo (Left) -> Links (Center) -> CTA/Auth (Right).
2.  **Hero**: Center-aligned or Split.
    -   Badge/Announcement Pill (Optional).
    -   H1 Headline (Huge, `text-balance`).
    -   Subtext (Muted, `text-balance`, max-width constrained).
    -   CTA Group (Primary + Secondary/Video).
    -   **Visual Anchor**: High-fidelity dashboard mock, app screenshot, or abstract 3D element.
        -   **Container**: Use `p-2` outer wrapper with `border-white/10` and `bg-white/5` (glassmorphism).
        -   **Shadow**: Image must have `shadow-2xl`, rounded corners > `rounded-xl`.
        -   **Perspective**: Optional subtle tilt (`perspective-1000 rotate-x-2`) or flat.
3.  **Social Proof**: "Trusted by..." logos. Default: `grayscale contrast-0`. Hover: Reveal color or `opacity-80` (Interaction State).
4.  **Value/Features**: Bento Grid layout or Zig-Zag layout. Cards with subtle borders and hover effects.
5.  **Testimonials/Metrics**: Social validation.
6.  **CTA Section**: Final conversion push. Large, high contrast.
7.  **Footer**: Clean, multi-column.

### Advanced Visual Refinement (高级质感进阶)
- **Atmospheric Lighting**: 
  - Behind the main visual, insert: `<div className="absolute -z-10 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-primary/20 blur-[150px] rounded-full" />`
- **The "Linear" Border**: 
  - Instead of standard borders, use: `border-[0.5px] border-white/10` (Dark) or `border-black/5` (Light).
- **Interactive Depth**:
  - Cards must have a subtle `hover:-translate-y-1` and `hover:border-white/20` transition for a tactile feel.
- **Typography Detail**: 
  - H1 Letter Spacing: `-0.04em`. 
  - Body Leading: `leading-relaxed`.


## 2. Implementation Rules (Tailwind CSS)

### Typography
- **Font**: Inter, Plus Jakarta Sans, or SF Pro Display.
- **Headings**: `font-semibold` or `font-bold`, `tracking-tight` (-0.02em to -0.04em).
- **Balance**: For H1 and Subtext, always apply `text-balance` for even line distribution.
- **Colors**:
    - Dark Mode Text: `text-white` (Primary), `text-zinc-400` (Secondary).
    - Light Mode Text: `text-zinc-900` (Primary), `text-zinc-500` (Secondary).

### Visual Effects
- **Glassmorphism**: `bg-white/5` or `bg-black/5` + `backdrop-blur-md`.
- **Borders**: Subtle! `border border-white/10` (Dark) or `border-black/5` (Light).
- **Shadows**: Colored shadows or glow effects behind key elements. `shadow-[0_0_40px_-10px_rgba(var(--primary-rgb),0.3)]`.
- **Gradients**: Use text gradients for emphasis (e.g., `bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent`).
- **Background Glow**: Always include a subtle background glow behind the Hero Visual Anchor (`absolute blur-[120px] opacity-20`, brand color).

### Code Example (Hero Section Structure)

```tsx
<section className="relative pt-32 pb-20 overflow-hidden">
  {/* Background Effects */}
  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[500px] bg-purple-500/20 blur-[120px] rounded-full" />

  <div className="container px-4 mx-auto relative z-10">
    <div className="text-center max-w-3xl mx-auto space-y-8">
      {/* Badge */}
      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-sm text-zinc-300">
        <span>New Feature</span>
        <ArrowRight className="w-4 h-4" />
      </div>

      {/* Heading */}
      <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-white text-balance">
        Empower your digital <br />
        <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
          evolution
        </span>
      </h1>

      {/* Subtext */}
      <p className="text-lg md:text-xl text-zinc-400 leading-relaxed text-balance">
        We provide expert legal assistance tailored to your unique needs.
        Innovation and excellence with confidence.
      </p>

      {/* CTAs */}
      <div className="flex items-center justify-center gap-4">
        <Button size="lg" className="rounded-full h-12 px-8">Try For Free</Button>
        <Button variant="ghost" size="lg" className="rounded-full h-12 px-8">
          Explore Pages <ChevronRight className="w-4 h-4 ml-1" />
        </Button>
      </div>
    </div>

    {/* Visual Anchor */}
    <div className="mt-20 relative rounded-xl border border-white/10 bg-white/5 p-2 backdrop-blur-sm shadow-2xl">
      <img src="/dashboard-preview.png" alt="Dashboard" className="rounded-lg w-full" />
    </div>
  </div>
</section>
```

## 3. Checklist for Generated Code
- [ ] Are margins and paddings large enough? (Avoid `m-4`, prefer `m-12+` for layout).
- [ ] Is the hierarchy clear? (H1 vs H2 vs Body).
- [ ] Are borders subtle? (No thick borders).
- [ ] Is there a "Glow" or "Gradient" accent?
- [ ] Are corners rounded appropriately? (`rounded-xl` or `rounded-2xl` for cards).