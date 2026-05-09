---
name: Epitome Dashboard
colors:
  surface: '#f9f9ff'
  surface-dim: '#d0daf0'
  surface-bright: '#f9f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f0f3ff'
  surface-container: '#e7eeff'
  surface-container-high: '#dee8ff'
  surface-container-highest: '#d9e3f9'
  on-surface: '#121c2c'
  on-surface-variant: '#4a4452'
  inverse-surface: '#273141'
  inverse-on-surface: '#ebf1ff'
  outline: '#7b7483'
  outline-variant: '#ccc3d4'
  surface-tint: '#6d48b5'
  primary: '#6b46b2'
  on-primary: '#ffffff'
  primary-container: '#845fcd'
  on-primary-container: '#fffbff'
  inverse-primary: '#d2bbff'
  secondary: '#595f63'
  on-secondary: '#ffffff'
  secondary-container: '#dbe0e5'
  on-secondary-container: '#5e6368'
  tertiary: '#6d5e00'
  on-tertiary: '#ffffff'
  tertiary-container: '#c3ab29'
  on-tertiary-container: '#4a3f00'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#eaddff'
  primary-fixed-dim: '#d2bbff'
  on-primary-fixed: '#25005a'
  on-primary-fixed-variant: '#552e9b'
  secondary-fixed: '#dee3e8'
  secondary-fixed-dim: '#c2c7cc'
  on-secondary-fixed: '#171c20'
  on-secondary-fixed-variant: '#42474c'
  tertiary-fixed: '#fde25d'
  tertiary-fixed-dim: '#e0c644'
  on-tertiary-fixed: '#211b00'
  on-tertiary-fixed-variant: '#524600'
  background: '#f9f9ff'
  on-background: '#121c2c'
  surface-variant: '#d9e3f9'
typography:
  h1:
    fontFamily: Inter
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.02em
  h2:
    fontFamily: Inter
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
    letterSpacing: -0.01em
  h3:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 24px
  body-lg:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  body-md:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  label-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
    letterSpacing: 0.05em
  stat-val:
    fontFamily: Inter
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 34px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 4px
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 32px
  container-padding: 32px
  gutter: 24px
---

## Brand & Style

The design system is built on a **Corporate / Modern** aesthetic that prioritizes clarity, efficiency, and professional trust. It is designed for SaaS and enterprise environments where data density must be balanced with visual breathing room. 

The style utilizes a "Soft Layering" approach: pure white surfaces sit atop a cool, neutral background to create a clear sense of information hierarchy. By avoiding heavy borders and opting for ambient shadows and generous whitespace, the system achieves a lightweight feel that reduces cognitive load for the user.

## Colors

The palette is anchored by a vibrant **Primary Purple**, used intentionally for key actions, active states, and brand highlights. 

- **Primary:** Used for buttons, active navigation states, and data visualization peaks.
- **Surface & Background:** A high-contrast relationship between a light-gray canvas and white cards ensures that the content area is the focal point.
- **Text:** The dark charcoal gray provides high readability while appearing softer and more modern than pure black.
- **Status:** Functional colors (Green/Red) are used for trend indicators and alerts, maintaining a similar saturation level to the primary purple.

## Typography

The design system utilizes **Inter** for its exceptional legibility in digital interfaces and its neutral, systematic tone. 

The typographic scale emphasizes a clear hierarchy between data points and descriptive text. Headings use semi-bold weights with slight negative letter-spacing to feel compact and authoritative. Secondary labels and "Overline" text styles use uppercase tracking to distinguish metadata from body content. Small semantic colors (green/red) are applied to sub-labels for quick-glance performance monitoring.

## Layout & Spacing

This design system employs a **Fluid Grid** model with fixed outer margins. The sidebar is fixed at 260px, while the main content area expands to fill the viewport.

- **The 8px Rule:** All spacing between elements follows an 8px (2-unit) increment system to ensure visual rhythm.
- **Card Padding:** Internal card padding is set to 24px (lg) to give data visualizations and lists ample room.
- **Sidebar:** Navigation items are spaced with 8px vertical gaps, grouped under uppercase section headers with 24px of top-margin separation.

## Elevation & Depth

Hierarchy is established through **Ambient Shadows** and tonal layering rather than borders. 

- **Base Level (0):** The background (#F7FAFC) acts as the canvas.
- **Card Level (1):** White surfaces feature a very soft, diffused shadow (e.g., `0px 4px 6px -1px rgba(0, 0, 0, 0.05)`). This makes the cards appear slightly lifted without feeling heavy.
- **Interactive Level (2):** On hover, buttons and interactive cards may increase shadow spread or add a 1px border in the primary color to indicate focus.
- **Navigation:** The sidebar uses a flat treatment with a subtle 1px right-border to maintain a clean vertical split.

## Shapes

The shape language is consistently **Rounded**, evoking a user-friendly and approachable feel.

- **Cards:** Use a 12px radius (`rounded-lg`) to soften the large data containers.
- **Buttons & Inputs:** Use an 8px radius (`rounded-md`) for a precise, modern look.
- **Icon Enclosures:** Small decorative icons within cards use a soft 8px radius with a light tinted background of the icon's color.
- **Progress Bars:** Use fully rounded (pill-shaped) caps for a smooth, organic feel.

## Components

### Buttons
Primary buttons use a solid #9F7AEA fill with white text. Secondary buttons utilize the Light Gray background with Dark Text. All buttons feature a 48px height for high touch/click targets in a dashboard environment.

### Cards
Cards are the primary container for all content. They must always have a white background and the defined soft shadow. Headers within cards should be consistently padded and separated by a subtle 1px divider when necessary.

### Sidebar Navigation
The sidebar uses simple linear icons (20px). Active states are indicated by the Primary Purple color for both the icon and the text, often accompanied by a light purple background tint for the entire row.

### Data Inputs & Search
Search bars are styled with a light gray background and integrated linear magnifying glass icons. Input fields use a 1px border in a light gray, which transitions to the primary purple on focus.

### Statistics & Indicators
"Stat Cards" feature a prominent bold value, a descriptive label, and a small "Trend" component (a colored pill or text string with an arrow) to provide immediate context to the data.