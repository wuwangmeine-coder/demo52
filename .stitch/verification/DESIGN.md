---
name: Luminous Dashboard
colors:
  surface: '#faf8ff'
  surface-dim: '#d2d9f4'
  surface-bright: '#faf8ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f2f3ff'
  surface-container: '#eaedff'
  surface-container-high: '#e2e7ff'
  surface-container-highest: '#dae2fd'
  on-surface: '#131b2e'
  on-surface-variant: '#4a4453'
  inverse-surface: '#283044'
  inverse-on-surface: '#eef0ff'
  outline: '#7b7484'
  outline-variant: '#ccc3d5'
  surface-tint: '#7042c4'
  primary: '#7042c4'
  on-primary: '#ffffff'
  primary-container: '#a87bff'
  on-primary-container: '#3b0085'
  inverse-primary: '#d3bbff'
  secondary: '#505f76'
  on-secondary: '#ffffff'
  secondary-container: '#d0e1fb'
  on-secondary-container: '#54647a'
  tertiary: '#5c5f61'
  on-tertiary: '#ffffff'
  tertiary-container: '#929597'
  on-tertiary-container: '#2a2e30'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ebddff'
  primary-fixed-dim: '#d3bbff'
  on-primary-fixed: '#250059'
  on-primary-fixed-variant: '#5724aa'
  secondary-fixed: '#d3e4fe'
  secondary-fixed-dim: '#b7c8e1'
  on-secondary-fixed: '#0b1c30'
  on-secondary-fixed-variant: '#38485d'
  tertiary-fixed: '#e0e3e5'
  tertiary-fixed-dim: '#c4c7c9'
  on-tertiary-fixed: '#191c1e'
  on-tertiary-fixed-variant: '#444749'
  background: '#faf8ff'
  on-background: '#131b2e'
  surface-variant: '#dae2fd'
typography:
  h1:
    fontFamily: Inter
    fontSize: 48px
    fontWeight: '700'
    lineHeight: '1.2'
    letterSpacing: -0.02em
  h2:
    fontFamily: Inter
    fontSize: 36px
    fontWeight: '600'
    lineHeight: '1.2'
    letterSpacing: -0.02em
  h3:
    fontFamily: Inter
    fontSize: 30px
    fontWeight: '600'
    lineHeight: '1.3'
    letterSpacing: -0.01em
  h4:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: '1.3'
    letterSpacing: -0.01em
  body-lg:
    fontFamily: Inter
    fontSize: 18px
    fontWeight: '400'
    lineHeight: '1.6'
    letterSpacing: '0'
  body-md:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.5'
    letterSpacing: '0'
  body-sm:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: '1.5'
    letterSpacing: '0'
  label-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '600'
    lineHeight: '1'
    letterSpacing: 0.02em
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: '1'
    letterSpacing: 0.04em
  caption:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: '1.4'
    letterSpacing: '0'
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 8px
  container-max: 1440px
  gutter: 24px
  margin-page: 40px
  stack-xs: 4px
  stack-sm: 8px
  stack-md: 16px
  stack-lg: 24px
  stack-xl: 48px
---

## Brand & Style
The brand personality of the design system is centered on clarity, precision, and a sophisticated technological edge. It is designed for high-performance SaaS environments where data density must coexist with visual breathing room. The target audience includes analysts, executives, and power users who require a focused, distraction-free interface.

This design system utilizes a **Corporate / Modern** style with a heavy emphasis on **Minimalism**. It prioritizes functional aesthetics through the use of generous whitespace, a restricted color palette, and high-quality typography. The visual language conveys reliability and efficiency, ensuring that complex information remains accessible and aesthetically pleasing.

## Colors
The color strategy for the design system is anchored by a vibrant, digital-first primary purple (`#A87BFF`). This color is reserved for high-priority actions, active navigational states, and critical data accents to ensure high visibility against a neutral backdrop.

The palette relies on a sophisticated range of slate grays for text and secondary UI elements, while the background uses off-white and cool-toned grays to maintain a clean, "airy" feel. Success, warning, and error states should be handled with muted versions of green, amber, and red to ensure they do not compete with the primary purple signature.

## Typography
The design system exclusively uses **Inter** to achieve a systematic, utilitarian aesthetic that excels in dashboard environments. The typographic hierarchy is built on a modular scale to ensure clear information architecture. 

Headlines utilize tighter letter spacing and heavier weights to provide strong visual anchors. Body text is optimized for readability with a generous line height. For small labels and metadata, a slightly increased letter spacing and medium-to-semibold weights are used to maintain legibility at reduced sizes.

## Layout & Spacing
The layout philosophy follows a **Fluid Grid** model based on a 12-column system. This allows the dashboard to adapt seamlessly to various screen dimensions while maintaining strict alignment. 

A 8px base unit (0.5rem) dictates the rhythm of the design system. Vertical rhythm is established through consistent stack spacing, while horizontal layout integrity is maintained via standard 24px gutters. Large dashboard containers should utilize the `margin-page` token to provide a frame that emphasizes the content cards within.

## Elevation & Depth
Depth in the design system is conveyed through **ambient shadows** and **tonal layers**. Surfaces are organized into tiers:
1. **Background:** The base layer (usually Tertiary color), providing a neutral canvas.
2. **Cards/Containers:** Pure white surfaces with subtle, extra-diffused shadows (`0 4px 20px -2px rgba(0,0,0,0.05)`). These cards appear to lift slightly off the background.
3. **Interactive Overlays:** Modals and dropdowns use a more pronounced shadow to indicate higher elevation and priority.

To maintain a clean look, avoid heavy borders. Instead, use thin, low-contrast outlines (`1px solid #E2E8F0`) to define boundaries where tonal separation is insufficient.

## Shapes
The shape language of the design system is defined by a **Rounded** aesthetic. This approach softens the professional tone of the dashboard, making the interface feel more approachable and modern. 

The standard border radius for buttons and input fields is 0.5rem. Content cards and larger containers utilize the `rounded-lg` (1rem) or `rounded-xl` (1.5rem) tokens to create a distinct visual container for data. This consistency in rounding helps unify disparate components like charts, tables, and forms.

## Components
- **Primary Buttons:** Styled with the `#A87BFF` background, white text, and a 0.5rem corner radius. On hover, the color should slightly deepen.
- **Clean Cards:** Use a white background, the defined soft shadow, and 1rem rounded corners. Internal padding should follow the `stack-lg` (24px) spacing token.
- **Input Fields:** Use a subtle `1px` border with 0.5rem rounding. The active/focus state is indicated by a 2px border using `#A87BFF` or a subtle glow effect.
- **Chips & Tags:** Small, low-height components with 1rem (pill) rounding. Active chips should use a light tint of the primary purple with deep purple text.
- **Lists:** Clean rows with subtle dividers and 12px vertical padding. Active list items use a left-edge accent bar in `#A87BFF`.
- **Checkboxes & Radios:** Should utilize the primary purple for the checked state to ensure clear user feedback.
- **Data Visualizations:** Charts should use the primary purple as the main data series color, complemented by a palette of secondary cool tones.