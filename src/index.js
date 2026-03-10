/**
 * Main orchestrator — re-exports everything for library usage.
 */

export { generateGif } from './gif-writer.js';
export { generateFrames, calculateLayout, SPEED_PRESETS } from './animation.js';
export { textToBlocks, getTextWidth, validateFont, FONT, GRID_ROWS, GRID_COLS, LETTER_SPACING } from './font.js';
export { getTheme, getBlockColor, THEMES, hexToRgb, lightenColor, darkenColor } from './colors.js';
export { renderFrame, drawBlock, drawBackground, drawParticles, drawBlockGlow } from './renderer.js';
