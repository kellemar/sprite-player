# Sprite Sheet Player

A lightweight browser-based sprite sheet previewer and GIF exporter.

This project lets you load a sprite sheet image, define its grid, preview individual frames on a canvas, scrub through the animation, and export a selected frame range as an animated GIF.

## Features

- Load a local sprite sheet with drag and drop or the file picker
- Configure sprite sheet columns and rows
- Preview animation playback at a custom FPS
- Change preview scale without affecting export size
- Limit playback to a selected start and end frame
- Toggle looping playback
- Step frame-by-frame manually
- Inspect the active frame on the full sheet overlay
- Export the current frame range as an animated GIF

## Project Structure

```text
.
├── app.js
├── assets/
│   └── reference-spritesheet.png
├── index.html
├── style.css
└── README.md
```

## How To Run

This is a static front-end project with no build step.

1. Open the project in a simple local web server.
2. Visit `index.html` in your browser through that server.

Examples:

```bash
python3 -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000).

You can also open `index.html` directly in some browsers, but using a local server is the most reliable option.

## How To Use

1. Load a sprite sheet using the drop zone or file picker.
2. Set the number of `Columns` and `Rows` to match the sheet layout.
3. Adjust `FPS`, `Scale`, `Start frame`, `End frame`, and `Loop playback`.
4. Use `Pause`, `Play`, the frame slider, or the step buttons to inspect the animation.
5. Click `Export GIF` to download the currently selected frame range.

## Default Behavior

- The app starts with `assets/reference-spritesheet.png`
- Default grid: `4 columns x 3 rows`
- Default playback speed: `10 FPS`
- Default frame range: `1-12`
- Default scale: `1.5x`

## Dependencies

- [gif.js](https://cdnjs.cloudflare.com/ajax/libs/gif.js/0.2.0/gif.js) for GIF export
- Google Fonts for the interface typography

## Notes

- GIF export uses the active frame range, FPS, and loop setting
- Preview scaling changes the canvas display size only
- The app expects evenly divided sprite sheets, since frame width and height are derived from image size divided by columns and rows
