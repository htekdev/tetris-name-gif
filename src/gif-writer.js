/**
 * GIF encoding pipeline for the Tetris Name GIF generator.
 * Takes animation frames, renders them to canvas, and encodes into a GIF.
 */

import GIFEncoder from 'gif-encoder-2';
import { createCanvas } from '@napi-rs/canvas';
import { writeFileSync, mkdirSync } from 'fs';
import { dirname } from 'path';
import { renderFrame } from './renderer.js';
import { generateFrames, calculateLayout } from './animation.js';

/**
 * Generate a Tetris name GIF and write it to disk.
 *
 * @param {Object} options
 * @param {string} options.name - The text to render
 * @param {string} options.output - Output file path
 * @param {string} options.theme - Color theme name
 * @param {string} options.speed - Animation speed preset
 * @param {number} options.blockSize - Block size in pixels
 * @param {number} [options.width] - Canvas width override
 * @param {number} [options.height] - Canvas height override
 * @returns {Object} Result with {path, width, height, frames, fileSize}
 */
export function generateGif(options) {
  const {
    name = 'HECTOR',
    output = './tetris-name.gif',
    theme = 'neon',
    speed = 'normal',
    blockSize = 20,
    width: canvasWidth,
    height: canvasHeight,
  } = options;

  // Calculate layout
  const layout = calculateLayout(name, blockSize, canvasWidth, canvasHeight);
  const { width, height, offsetX, offsetY, gridCols, gridRows } = layout;

  // Generate animation frames
  const frames = generateFrames(name, theme, speed);

  // Create canvas
  const canvas = createCanvas(width, height);
  const ctx = canvas.getContext('2d');

  // Create GIF encoder
  const encoder = new GIFEncoder(width, height, 'octree', false, frames.length);
  encoder.setDelay(60); // ~16 FPS
  encoder.setRepeat(0); // Loop forever
  encoder.setQuality(15);
  encoder.start();

  // Render each frame
  const totalFrames = frames.length;
  const progressInterval = Math.max(1, Math.floor(totalFrames / 20));

  for (let i = 0; i < totalFrames; i++) {
    renderFrame(ctx, width, height, frames[i], theme, blockSize, offsetX, offsetY, gridCols, gridRows);
    encoder.addFrame(ctx);

    if (i % progressInterval === 0 || i === totalFrames - 1) {
      const pct = Math.round(((i + 1) / totalFrames) * 100);
      process.stdout.write(`\r  Rendering: ${'█'.repeat(Math.floor(pct / 5))}${'░'.repeat(20 - Math.floor(pct / 5))} ${pct}%`);
    }
  }

  encoder.finish();
  process.stdout.write('\n');

  // Write to file
  const outputDir = dirname(output);
  if (outputDir && outputDir !== '.') {
    mkdirSync(outputDir, { recursive: true });
  }

  const buffer = encoder.out.getData();
  writeFileSync(output, buffer);

  const fileSizeKb = Math.round(buffer.length / 1024);
  return {
    path: output,
    width,
    height,
    frames: totalFrames,
    fileSize: `${fileSizeKb}KB`,
  };
}
