# Sticky Footer with 3D Model - Implementation Plan

## [x] Task 1: Create Vue Component Template and Styling
- **Priority**: P0
- **Depends On**: None
- **Description**: 
  - Implement the template structure with page-wrapper, main-content, and footer-container
  - Add CSS styles for sticky footer layout, canvas container, and UI elements
  - Set up proper positioning and z-index hierarchy
- **Acceptance Criteria Addressed**: AC-1, AC-5
- **Test Requirements**:
  - `human-judgement` TR-1.1: Verify the footer sticks to the bottom when scrolling
  - `human-judgement` TR-1.2: Confirm UI elements (left text and right links) are visible
- **Notes**: Follow the exact structure from StickyFooter.md

## [x] Task 2: Implement Three.js Setup and Model Loading
- **Priority**: P0
- **Depends On**: Task 1
- **Description**:
  - Initialize Three.js scene, camera, and renderer
  - Set up lighting (ambient and directional lights)
  - Load the octopus_plant.glb model using GLTFLoader
  - Center and scale the model appropriately
- **Acceptance Criteria Addressed**: AC-2
- **Test Requirements**:
  - `programmatic` TR-2.1: Verify model loads without errors (check console logs)
  - `human-judgement` TR-2.2: Confirm model is visible and properly positioned
- **Notes**: Use the correct path: `${import.meta.env.BASE_URL}models/octopus_plant.glb`

## [x] Task 3: Implement Mouse Interaction for 3D Model
- **Priority**: P1
- **Depends On**: Task 2
- **Description**:
  - Set up mouse movement tracking
  - Implement smooth rotation of the model based on mouse position
  - Add subtle floating animation for the model
- **Acceptance Criteria Addressed**: AC-3
- **Test Requirements**:
  - `human-judgement` TR-3.1: Verify model rotates smoothly when moving mouse
  - `human-judgement` TR-3.2: Confirm floating animation is present
- **Notes**: Use lerp for smooth transitions

## [x] Task 4: Implement Scroll-Based Animations
- **Priority**: P1
- **Depends On**: Task 2
- **Description**:
  - Set up GSAP ScrollTrigger for footer animation
  - Implement footer升起 effect as user scrolls
  - Add model transformation (scale and position) based on scroll progress
- **Acceptance Criteria Addressed**: AC-4
- **Test Requirements**:
  - `human-judgement` TR-4.1: Verify footer rises when scrolling through it
  - `human-judgement` TR-4.2: Confirm model transforms with scroll
- **Notes**: Use scrub parameter for smooth scroll animations

## [x] Task 5: Add Responsive Resizing and Cleanup
- **Priority**: P2
- **Depends On**: Task 2
- **Description**:
  - Implement window resize handler for Three.js canvas
  - Add proper cleanup in onUnmounted (event listeners, animation frame, etc.)
  - Ensure no memory leaks
- **Acceptance Criteria Addressed**: NFR-3, NFR-4
- **Test Requirements**:
  - `human-judgement` TR-5.1: Verify canvas resizes correctly when window is resized
  - `programmatic` TR-5.2: Check for no memory leaks after component unmount
- **Notes**: Use cancelAnimationFrame and remove event listeners

## [x] Task 6: Replace Existing StickyFooter.vue Component
- **Priority**: P0
- **Depends On**: Tasks 1-5
- **Description**:
  - Replace the existing StickyFooter.vue file with the new implementation
  - Ensure all imports and dependencies are properly included
- **Acceptance Criteria Addressed**: All
- **Test Requirements**:
  - `programmatic` TR-6.1: Verify component compiles without errors
  - `human-judgement` TR-6.2: Confirm the component works as expected in the application
- **Notes**: Backup the original file if needed
