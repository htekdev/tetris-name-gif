import { FONT, GRID_ROWS, GRID_COLS, textToBlocks, getTextWidth, validateFont } from '../src/font.js';

describe('Font module', () => {
  test('all font entries have correct grid dimensions (7 rows × 5 cols)', () => {
    const errors = validateFont();
    expect(errors).toEqual([]);
  });

  test('FONT contains all uppercase letters A-Z', () => {
    for (let code = 65; code <= 90; code++) {
      const char = String.fromCharCode(code);
      expect(FONT[char]).toBeDefined();
      expect(FONT[char].length).toBe(GRID_ROWS);
      for (const row of FONT[char]) {
        expect(row.length).toBe(GRID_COLS);
      }
    }
  });

  test('FONT contains digits 0-9', () => {
    for (let d = 0; d <= 9; d++) {
      const char = String.fromCharCode(48 + d);
      expect(FONT[char]).toBeDefined();
      expect(FONT[char].length).toBe(GRID_ROWS);
    }
  });

  test('FONT contains space character', () => {
    expect(FONT[' ']).toBeDefined();
    // Space should be all zeros
    for (const row of FONT[' ']) {
      for (const cell of row) {
        expect(cell).toBe(0);
      }
    }
  });

  test('font grids only contain 0 and 1 values', () => {
    for (const [char, grid] of Object.entries(FONT)) {
      for (let r = 0; r < grid.length; r++) {
        for (let c = 0; c < grid[r].length; c++) {
          expect([0, 1]).toContain(grid[r][c]);
        }
      }
    }
  });

  test('textToBlocks returns correct blocks for a single letter', () => {
    const blocks = textToBlocks('H');
    expect(blocks.length).toBeGreaterThan(0);
    // H has blocks — count filled cells in H grid
    const hGrid = FONT['H'];
    let expectedCount = 0;
    for (const row of hGrid) {
      for (const cell of row) {
        if (cell === 1) expectedCount++;
      }
    }
    expect(blocks.length).toBe(expectedCount);
  });

  test('textToBlocks handles multi-character text', () => {
    const blocks = textToBlocks('HI');
    expect(blocks.length).toBeGreaterThan(0);

    // All blocks should have valid col/row
    for (const block of blocks) {
      expect(block.col).toBeGreaterThanOrEqual(0);
      expect(block.row).toBeGreaterThanOrEqual(0);
      expect(block.row).toBeLessThan(GRID_ROWS);
    }
  });

  test('textToBlocks is case-insensitive', () => {
    const upper = textToBlocks('HECTOR');
    const lower = textToBlocks('hector');
    expect(upper.length).toBe(lower.length);
  });

  test('getTextWidth calculates correct width', () => {
    // Single letter: 5 cols
    expect(getTextWidth('A')).toBe(5);
    // Two letters: 5 + 2 (spacing) + 5 = 12
    expect(getTextWidth('AB')).toBe(12);
    // HECTOR: 6 letters × 5 cols + 5 spacings × 2 = 40
    expect(getTextWidth('HECTOR')).toBe(40);
  });

  test('getTextWidth returns 0 for empty string', () => {
    expect(getTextWidth('')).toBe(0);
  });

  test('blocks are ordered bottom-up per column', () => {
    const blocks = textToBlocks('I');
    // I letter has a vertical line — column 2 should have blocks from row 6 down to 0
    const col2Blocks = blocks.filter((b) => b.col === 2);
    for (let i = 0; i < col2Blocks.length - 1; i++) {
      // Each block's row should be >= the next (bottom-up ordering)
      expect(col2Blocks[i].row).toBeGreaterThanOrEqual(col2Blocks[i + 1].row);
    }
  });
});
