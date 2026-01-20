# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a custom offline wheel spinner web application. The core concept is:
- Users configure a wheel (title, options, weights, theme) in an editor interface
- The app generates a **single self-contained HTML file** that can be downloaded
- The downloaded HTML file runs completely offline with all assets embedded (CSS, JS, audio as Base64)
- When opened, it displays only the playable wheel (no editor), with the configuration baked in

## Technical Approach

**DO NOT use Next.js or React** for this project. The recommended stack is:

1. **Vite + Vanilla JavaScript** (preferred for modern DX)
2. **Pure HTML/CSS/JS** (alternative for simplicity)

Rationale:
- The final output must be a single HTML file with all resources inlined
- No routing, SSR, or backend needed
- Frameworks add unnecessary complexity and bundle size
- Canvas-based wheel rendering doesn't benefit from virtual DOM

## Architecture

### Two Modes in One App

**Development/Editor Mode:**
- Left panel: Live wheel preview (Canvas)
- Right panel: Configuration form (title, options, weights, theme selector)
- "Generate" button that creates the downloadable HTML

**Play Mode (Generated File):**
- Only the wheel is visible
- Configuration is hardcoded: `const SAVED_CONFIG = {...};`
- Detects `SAVED_CONFIG` presence to auto-hide editor UI
- Includes spin button, result modal, sound effects

### Key Implementation Files (Recommended Structure)

```
index.html          # Main editor interface
src/
  ├── wheel.js      # Canvas rendering + spin physics
  ├── exporter.js   # Generates self-contained HTML blob
  ├── config.js     # Theme presets, default settings
  └── sounds/       # Tick + win audio (convert to Base64 in build)
```

## Critical Technical Requirements

### 1. Wheel Rendering (Canvas)
- Calculate slice angles: `(weight / totalWeight) * 2 * Math.PI`
- Draw unequal sectors based on weights
- Implement pointer at top-center position
- Use `requestAnimationFrame` for 60fps rotation

### 2. Spin Physics
- **Three phases:** acceleration → constant speed → damping deceleration
- **Random offset:** Final stop position should vary within the winning sector (not always dead center)
- Easing function for natural feel

### 3. Audio Integration
- **Tick sound:** Play when pointer crosses sector boundaries
- **Win sound:** Play after wheel stops
- Convert audio files to Base64 strings: `data:audio/mp3;base64,...`
- Embed directly in exported HTML (no external file references)

### 4. HTML Export Logic
```javascript
// Template structure for exporter.js
const template = `
<!DOCTYPE html>
<html>
<head>
  <style>${inlineCSS}</style>
</head>
<body>
  <script>
    const SAVED_CONFIG = ${JSON.stringify(userConfig)};
    // Paste entire wheel.js logic here
    // Auto-initialize if SAVED_CONFIG exists
  </script>
</body>
</html>
`;
```

Use `Blob` + `URL.createObjectURL()` + `<a>` click to trigger download.

### 5. No External Dependencies
- **Forbidden:** CDN links (Google Fonts, jQuery, etc.)
- All assets must be embedded or inlined
- Test by opening the generated HTML in airplane mode

## Common Pitfalls to Avoid

1. **Don't use React/Vue state management** - Simple vanilla JS object is sufficient
2. **Don't split generated HTML into multiple files** - Defeats the offline requirement
3. **Don't use relative asset paths in exported HTML** - Everything must be embedded
4. **Don't forget audio CORS** - Base64 embedding solves this

## Development Workflow (if using Vite)

```bash
# Start dev server
npm run dev

# Build for production (if needed for the editor itself)
npm run build

# Preview production build
npm run preview
```

Note: The "build" here is for the editor interface only. The wheel files users download are generated dynamically by the exporter logic, not by Vite build.

## Testing the Export

1. Generate a wheel HTML file through the editor
2. Open it in a browser with network disabled
3. Verify:
   - Wheel renders correctly
   - Spin animation is smooth
   - Sounds play (tick + win)
   - No console errors about missing resources
   - Result modal displays correctly

## Theme System

Store theme presets as objects:
```javascript
const themes = {
  candy: { colors: ['#FF6B9D', '#C44569', ...], bg: '#FFF' },
  cyberpunk: { colors: ['#00F0FF', '#FF006E', ...], bg: '#0D0221' },
  // ...
};
```

Apply colors sequentially to wheel sectors during Canvas rendering.
