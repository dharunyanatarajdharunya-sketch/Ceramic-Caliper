# Ceramic Caliper 2D

A 2D web game built with HTML5 Canvas, CSS, and JavaScript where you slide the caliper jaw to measure ceramic objects in millimeters across rounds and levels.

## Controls
- **Slider:** Drag `jawSlider` (`0 mm` – `100 mm`, step `0.5`).
- **Canvas Drag:** Mouse drag or touch drag on the caliper beam.
- **Input:** Enter measurement in `mm` and click **Check**, then **Next Item**.

## Project Files
- `index.html` — HUD, canvas, controls, and script links.
- `style.css` — Layout, dark theme, HUD, slider, and button styles.
- `levels.js` — Ceramic shapes, scale constants, and level/round configuration.
- `game.js` — Round generation, caliper rendering, collision/tolerance check, and progression logic.
