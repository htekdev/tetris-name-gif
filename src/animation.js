/**
 * Animation sequencer for the Tetris Name GIF generator.
 * Generates frame-by-frame animation states: columns of blocks falling together,
 * locking into place, and a final reveal sweep.
 *
 * Optimized: blocks are grouped by column and drop simultaneously,
 * producing ~150-250 total frames instead of 1000+.
 */

import { textToBlocks, getTextWidth, GRID_ROWS } from './font.js';
import { getBlockColor } from './colors.js';

// Animation speed presets (frames per phase)
const SPEED_PRESETS = {
  slow: { fallFrames: 8, lockFrames: 3, pauseFrames: 1, revealFrames: 18, holdFrames: 25 },
  normal: { fallFrames: 6, lockFrames: 2, pauseFrames: 0, revealFrames: 14, holdFrames: 20 },
  fast: { fallFrames: 4, lockFrames: 2, pauseFrames: 0, revealFrames: 8, holdFrames: 12 },
};

/**
 * Generate a seeded pseudo-random number for deterministic color assignment.
 */
function seededRandom(seed) {
  let s = seed;
  return function () {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return (s >> 16) / 32767;
  };
}

/**
 * Group blocks by their column index so entire columns drop at once.
 */
function groupBlocksByColumn(blocks) {
  const columnMap = new Map();
  for (const block of blocks) {
    if (!columnMap.has(block.col)) {
      columnMap.set(block.col, []);
    }
    columnMap.get(block.col).push(block);
  }
  // Sort columns left-to-right, and within each column sort by row (top to bottom)
  const sortedCols = [...columnMap.keys()].sort((a, b) => a - b);
  return sortedCols.map((col) => ({
    col,
    blocks: columnMap.get(col).sort((a, b) => a.row - b.row),
  }));
}

/**
 * Generate all animation frames for the given text.
 * Returns an array of frame states, each containing:
 *   - lockedBlocks: array of {col, row, color, alpha, glowIntensity, particleProgress}
 *   - fallingBlock: {col, y, color, trail, squash} or null
 */
export function generateFrames(text, theme, speed = 'normal') {
  const timing = SPEED_PRESETS[speed] || SPEED_PRESETS.normal;
  const allBlocks = textToBlocks(text);
  const frames = [];
  const lockedBlocks = [];
  const rng = seededRandom(42);

  // Group blocks by column for efficient animation
  const columns = groupBlocksByColumn(allBlocks);

  // Assign a color per column for visual consistency
  const columnColors = new Map();
  for (const colGroup of columns) {
    columnColors.set(colGroup.col, getBlockColor(theme, Math.floor(rng() * 7)));
  }

  const startY = -2;

  // Phase 1: Drop columns one by one — all blocks in a column fall together
  for (let colIdx = 0; colIdx < columns.length; colIdx++) {
    const colGroup = columns[colIdx];
    const color = columnColors.get(colGroup.col);
    const targetBlocks = colGroup.blocks;
    const lowestRow = Math.max(...targetBlocks.map((b) => b.row));

    // Fall animation — drop the whole column
    for (let f = 0; f < timing.fallFrames; f++) {
      const progress = f / (timing.fallFrames - 1);
      const easedProgress = progress * progress; // gravity ease-in
      const yOffset = startY + (lowestRow - startY) * easedProgress;
      const shift = yOffset - lowestRow; // how far from target

      // Build falling blocks for this column
      const fallingColumnBlocks = targetBlocks.map((b) => ({
        col: b.col,
        y: b.row + shift,
        color,
        trail: f > 0
          ? [{ y: b.row + shift - 1.2, alpha: 0.10 }, { y: b.row + shift - 2.4, alpha: 0.04 }].filter((t) => t.y >= startY)
          : [],
        squash: 1.0,
      }));

      frames.push({
        lockedBlocks: lockedBlocks.map((lb) => ({ ...lb, particleProgress: 1 })),
        fallingBlocks: fallingColumnBlocks,
        fallingBlock: null,
      });
    }

    // Lock animation with particle burst
    for (let f = 0; f < timing.lockFrames; f++) {
      const progress = f / Math.max(1, timing.lockFrames - 1);
      const newLocked = targetBlocks.map((b) => ({
        col: b.col,
        row: b.row,
        color,
        alpha: 1.0,
        glowIntensity: 0,
        particleProgress: progress,
      }));

      frames.push({
        lockedBlocks: [...lockedBlocks.map((lb) => ({ ...lb, particleProgress: 1 })), ...newLocked],
        fallingBlocks: [],
        fallingBlock: null,
      });
    }

    // Add all column blocks to locked
    for (const b of targetBlocks) {
      lockedBlocks.push({
        col: b.col,
        row: b.row,
        color,
        alpha: 1.0,
        glowIntensity: 0,
        particleProgress: 1,
      });
    }

    // Pause between columns
    for (let f = 0; f < timing.pauseFrames; f++) {
      frames.push({
        lockedBlocks: lockedBlocks.map((lb) => ({ ...lb })),
        fallingBlocks: [],
        fallingBlock: null,
      });
    }
  }

  // Phase 2: Reveal sweep — glow wave left to right
  const textWidth = getTextWidth(text);
  for (let f = 0; f < timing.revealFrames; f++) {
    const sweepProgress = f / (timing.revealFrames - 1);
    const sweepX = sweepProgress * (textWidth + 6) - 3;

    const glowingBlocks = lockedBlocks.map((lb) => {
      const dist = Math.abs(lb.col - sweepX);
      const glowIntensity = Math.max(0, 1 - dist / 5);
      return { ...lb, glowIntensity };
    });

    frames.push({
      lockedBlocks: glowingBlocks,
      fallingBlocks: [],
      fallingBlock: null,
    });
  }

  // Phase 3: Hold with gentle pulse
  for (let f = 0; f < timing.holdFrames; f++) {
    const pulsePhase = (f / timing.holdFrames) * Math.PI * 2;
    const pulseIntensity = 0.15 + 0.15 * Math.sin(pulsePhase);

    const pulsingBlocks = lockedBlocks.map((lb) => ({
      ...lb,
      glowIntensity: pulseIntensity,
    }));

    frames.push({
      lockedBlocks: pulsingBlocks,
      fallingBlocks: [],
      fallingBlock: null,
    });
  }

  return frames;
}

/**
 * Calculate canvas dimensions and layout for the given text.
 */
export function calculateLayout(text, blockSize, canvasWidth, canvasHeight) {
  const textWidthBlocks = getTextWidth(text);
  const gridCols = textWidthBlocks;
  const gridRows = GRID_ROWS;

  // Auto-calculate canvas width if not specified
  const width = canvasWidth || Math.max(400, textWidthBlocks * blockSize + blockSize * 6);
  const height = canvasHeight || Math.max(200, GRID_ROWS * blockSize + blockSize * 8);

  // Center the text grid in the canvas
  const offsetX = Math.floor((width - textWidthBlocks * blockSize) / 2);
  const offsetY = Math.floor((height - GRID_ROWS * blockSize) / 2) + blockSize;

  return { width, height, offsetX, offsetY, gridCols, gridRows };
}

export { SPEED_PRESETS };
