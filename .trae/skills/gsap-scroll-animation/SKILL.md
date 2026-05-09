---
name: "gsap-scroll-animation"
description: "Generates Vue 3 components with GSAP ScrollTrigger animations. Invoke when user needs complex scroll-based animations with zoom effects, scene transitions, and horizontal scrolling."
---

# GSAP Scroll Animation Creator

## 🎯 Task Objective

Create a complex scroll-triggered animation component (`ShowcaseScroll.vue`) for Vue 3 + Vite landing pages using GSAP ScrollTrigger. The component implements a three-stage washing animation based on mouse scroll:

1. **Z-axis Visual Suction (Zoom-in Suction)**: A central UI/video card surrounded by other cards (3x3 grid or scattered layout). As user scrolls down, the central card rapidly scales up to fill the entire screen, while surrounding cards scatter and fade out.

2. **Scene Transition**: After the central card fills the screen, it becomes the new background/container, and a set of horizontally arranged new cards emerge.

3. **Horizontal Scroll**: Continue scrolling down, and the horizontal cards smoothly slide from right to left until the last card is displayed. After completing all actions, unpin and allow normal page scrolling.

## 🛠 Technology Stack

- Vue 3 (`<script setup>`, Composition API)
- GSAP + ScrollTrigger plugin
- CSS (native/SCSS/Tailwind, focusing on `position: absolute` and `transform`)

## 📐 DOM Structure Design Requirements

```html
<div class="scroll-sequence-wrapper" ref="wrapperRef">
  <div class="sticky-container h-screen w-full overflow-hidden relative">
    <!-- Stage 1: Suction Animation Layer -->
    <div class="zoom-layer absolute inset-0 flex items-center justify-center">
      <!-- Surrounding cards (absolute positioning) -->
      <div class="peripheral-cards">...</div>
      <!-- Central hero card to be zoomed -->
      <div class="center-hero-card relative z-10" ref="centerCardRef">
        <!-- Video or dark background -->
      </div>
    </div>

    <!-- Stage 2 & 3: Horizontal Scroll Layer (initially transparent) -->
    <div class="horizontal-layer absolute inset-0 flex items-center z-20 opacity-0" ref="horizontalLayerRef">
      <!-- Long container with multiple cards -->
      <div class="cards-track flex gap-8 px-[10vw]" ref="cardsTrackRef">
        <div class="card-item w-[300px] h-[400px] bg-white rounded-xl shadow-lg">...</div>
        <!-- Multiple cards -->
      </div>
    </div>

  </div>
</div>
```

## 🎬 GSAP Timeline Logic

Create a gsap.timeline({ scrollTrigger: {...} }) in the onMounted hook:

### ScrollTrigger Settings
- trigger: wrapperRef
- start: top top (trigger when container reaches viewport top)
- end: +=4000 (4000px scroll distance for smooth animation)
- scrub: 1 (1 second delay for smooth washing effect)
- pin: true (pin the container)

### Timeline Steps
1. Step 1: .to() - Scale up centerCardRef (e.g., scale: 15) to fill screen, while scaling down/translating and fading out .peripheral-cards to opacity: 0.

2. Step 2: .to() - Increase horizontalLayerRef opacity to 1, making horizontal cards visible.

3. Step 3: .to() - Move cardsTrackRef on X-axis, calculated as: x: () => -(cardsTrackRef.scrollWidth - window.innerWidth).

## 💻 Output Requirements

- Provide complete single-file component code (`ShowcaseScroll.vue`).
- Include full GSAP imports and ScrollTrigger registration (`gsap.registerPlugin(ScrollTrigger)`).
- CSS: Focus on card rounded corners, shadow quality, and spacing between cards during horizontal scrolling.
- Add Chinese comments explaining each animation's ScrollTrigger logic.

## 💡 Professional Development Tips

1. **`transform: scale` vs changing width/height**:
   For optimal performance (especially with Three.js and Lottie), always use `scale` instead of animating `width` and `height`. Browsers hardware accelerate `transform` (scale, translate) for butter-smooth animations.

2. **Calculating "horizontal scroll end point"**:
   Use dynamic calculation: total track width minus current screen width (`trackWidth - windowWidth`). This ensures the last card always stops at the right edge regardless of screen size.

3. **3D model integration**:
   During the second stage (horizontal card sliding), consider adding 3D models floating in front of the cards (higher Z-index), with Lottie/TresJS interactions that respond to card movement for enhanced visual impact.