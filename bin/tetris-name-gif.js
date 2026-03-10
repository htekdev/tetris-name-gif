#!/usr/bin/env node

/**
 * tetris-name-gif — CLI tool to generate stunning Tetris-style name GIFs
 *
 * Usage:
 *   tetris-name-gif --name HECTOR --output ./my-name.gif --theme neon --speed normal
 */

import { Command } from 'commander';
import { resolve } from 'path';
import { generateGif } from '../src/gif-writer.js';

const program = new Command();

program
  .name('tetris-name-gif')
  .description('Generate stunning animated GIFs of Tetris blocks falling and assembling to spell your name')
  .version('1.0.0')
  .option('-n, --name <text>', 'Text to render in Tetris blocks', 'HECTOR')
  .option('-o, --output <path>', 'Output GIF file path', './tetris-name.gif')
  .option('-s, --speed <speed>', 'Animation speed: slow | normal | fast', 'normal')
  .option('-t, --theme <theme>', 'Color theme: neon | classic | pastel | monochrome', 'neon')
  .option('-w, --width <pixels>', 'Canvas width in pixels (auto-calculated if omitted)', (v) => parseInt(v, 10))
  .option('--height <pixels>', 'Canvas height in pixels', (v) => parseInt(v, 10))
  .option('-b, --block-size <pixels>', 'Block size in pixels (default: 20)', (v) => parseInt(v, 10), 20)
  .action((options) => {
    const validSpeeds = ['slow', 'normal', 'fast'];
    const validThemes = ['neon', 'classic', 'pastel', 'monochrome'];

    if (!validSpeeds.includes(options.speed)) {
      console.error(`\n  ❌ Invalid speed "${options.speed}". Choose: ${validSpeeds.join(', ')}`);
      process.exit(1);
    }

    if (!validThemes.includes(options.theme)) {
      console.error(`\n  ❌ Invalid theme "${options.theme}". Choose: ${validThemes.join(', ')}`);
      process.exit(1);
    }

    // Validate name contains only supported characters
    const upperName = options.name.toUpperCase();
    const supported = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 ';
    for (const ch of upperName) {
      if (!supported.includes(ch)) {
        console.error(`\n  ❌ Unsupported character "${ch}". Use A-Z, 0-9, or space.`);
        process.exit(1);
      }
    }

    if (upperName.trim().length === 0) {
      console.error('\n  ❌ Name cannot be empty.');
      process.exit(1);
    }

    const outputPath = resolve(options.output);

    console.log('');
    console.log('  ╔══════════════════════════════════════════╗');
    console.log('  ║     🎮  TETRIS NAME GIF GENERATOR  🎮    ║');
    console.log('  ╚══════════════════════════════════════════╝');
    console.log('');
    console.log(`  Name:       "${upperName}"`);
    console.log(`  Theme:      ${options.theme}`);
    console.log(`  Speed:      ${options.speed}`);
    console.log(`  Block size: ${options.blockSize}px`);
    console.log(`  Output:     ${outputPath}`);
    console.log('');

    try {
      const result = generateGif({
        name: upperName,
        output: outputPath,
        theme: options.theme,
        speed: options.speed,
        blockSize: options.blockSize,
        width: options.width,
        height: options.height,
      });

      console.log('');
      console.log('  ✅ GIF generated successfully!');
      console.log(`  📐 Dimensions: ${result.width}×${result.height}px`);
      console.log(`  🎞️  Frames:     ${result.frames}`);
      console.log(`  📦 File size:  ${result.fileSize}`);
      console.log(`  📁 Saved to:   ${result.path}`);
      console.log('');
    } catch (err) {
      console.error(`\n  ❌ Error generating GIF: ${err.message}`);
      if (process.env.DEBUG) {
        console.error(err.stack);
      }
      process.exit(1);
    }
  });

program.parse();
