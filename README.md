# 🎮 tetris-name-gif

> Generate stunning animated GIFs of Tetris blocks falling and assembling to spell your name.

<p align="center">
  <img src="demo/hector-tetris.gif" alt="HECTOR spelled out in Tetris blocks" />
</p>

## ✨ Features

- 🧱 **Tetris-style block animation** — blocks fall from the top with gravity, ghost trails, and lock into place
- 🎨 **4 color themes** — Neon, Classic, Pastel, Monochrome
- ⚡ **3 speed presets** — Slow, Normal, Fast
- 🔤 **Full alphabet + digits** — Supports A–Z, 0–9, and spaces
- 🌈 **3D beveled blocks** — with inner glow, specular highlights, and particle sparkles
- 🔁 **Infinite loop GIF** — perfect for READMEs, presentations, and social media
- 📐 **Customizable** — block size, canvas dimensions, and output path

## 🚀 Quick Start

```bash
# Clone the repo
git clone https://github.com/htekdev/tetris-name-gif.git
cd tetris-name-gif

# Install dependencies
npm install

# Generate the default "HECTOR" GIF
npm start
```

## 📦 Installation

```bash
npm install
```

> **Note:** This project uses [`@napi-rs/canvas`](https://github.com/nicknisi/napi-rs-canvas) for rendering, which ships prebuilt binaries — no native build tools required.

## 🎮 Usage

### Basic

```bash
# Generate default "HECTOR" GIF
node bin/tetris-name-gif.js

# Custom name
node bin/tetris-name-gif.js --name "YOUR NAME"

# With all options
node bin/tetris-name-gif.js --name "HELLO" --output ./hello.gif --theme neon --speed fast --block-size 16
```

### CLI Options

| Option | Description | Default |
|--------|-------------|---------|
| `-n, --name <text>` | Text to render in Tetris blocks | `HECTOR` |
| `-o, --output <path>` | Output GIF file path | `./tetris-name.gif` |
| `-s, --speed <speed>` | Animation speed: `slow` \| `normal` \| `fast` | `normal` |
| `-t, --theme <theme>` | Color theme: `neon` \| `classic` \| `pastel` \| `monochrome` | `neon` |
| `-w, --width <px>` | Canvas width (auto-calculated if omitted) | auto |
| `--height <px>` | Canvas height | auto |
| `-b, --block-size <px>` | Block size in pixels | `20` |

### Example Output

```
  ╔══════════════════════════════════════════╗
  ║     🎮  TETRIS NAME GIF GENERATOR  🎮    ║
  ╚══════════════════════════════════════════╝

  Name:       "HECTOR"
  Theme:      neon
  Speed:      normal
  Block size: 18px
  Output:     ./demo/hector-tetris.gif

  Rendering: ████████████████████ 100%

  ✅ GIF generated successfully!
  📐 Dimensions: 828×270px
  🎞️  Frames:     274
  📦 File size:  4233KB
  📁 Saved to:   ./demo/hector-tetris.gif
```

## 🎨 Themes

| Theme | Description |
|-------|-------------|
| `neon` | Vibrant neon colors on dark background with CRT scanlines |
| `classic` | Traditional Tetris colors with subtle effects |
| `pastel` | Soft, muted pastel tones |
| `monochrome` | Grayscale with high contrast |

## 🏗️ How It Works

1. **Font Engine** (`src/font.js`) — Each letter is defined as a 5×7 grid of blocks (like pixel art)
2. **Animation Sequencer** (`src/animation.js`) — Groups blocks by column and drops them with gravity physics, then runs a glow reveal sweep
3. **Renderer** (`src/renderer.js`) — Draws each frame to a canvas with 3D beveled blocks, ghost trails, particle effects, and scanline overlays
4. **GIF Writer** (`src/gif-writer.js`) — Encodes all frames into an animated GIF using the octree quantization algorithm

## 🧪 Testing

```bash
npm test
```

Runs the full test suite with coverage:
- **34 tests** across 4 test files
- **96%+** statement coverage
- Tests font validation, animation sequencing, rendering output, and GIF file integrity

## 📁 Project Structure

```
tetris-name-gif/
├── bin/
│   └── tetris-name-gif.js    # CLI entry point
├── src/
│   ├── index.js               # Main exports
│   ├── font.js                # 5×7 block letter definitions (A-Z, 0-9)
│   ├── animation.js           # Animation frame sequencer
│   ├── renderer.js            # Canvas rendering engine
│   ├── gif-writer.js          # GIF encoding pipeline
│   └── colors.js              # Color themes and utilities
├── test/
│   ├── font.test.js
│   ├── animation.test.js
│   ├── renderer.test.js
│   └── gif-writer.test.js
├── demo/
│   └── hector-tetris.gif      # Generated demo GIF
└── package.json
```

## 📄 License

MIT
