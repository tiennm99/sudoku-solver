import { describe, expect, it } from 'vitest';

import { CELLS, EMPTY, emptyGrid, formatGrid, parseGrid, peersOf } from './grid.js';
import { findConflicts, isValidPlacement, solve } from './solver.js';

/** The puzzle the original PHP README used as its worked example. */
const EXAMPLE = '530070000600195000098000060800060003400803001700020006060000280000419005000080079';

describe('parseGrid', () => {
	it('reads digits and blanks row-major', () => {
		const grid = parseGrid(EXAMPLE);
		expect(grid).toHaveLength(CELLS);
		expect(grid.slice(0, 9)).toEqual([5, 3, 0, 0, 7, 0, 0, 0, 0]);
	});

	it('ignores whitespace so pasted grids work', () => {
		const spaced = `${EXAMPLE.slice(0, 9)}\n${EXAMPLE.slice(9)}`;
		expect(parseGrid(spaced)).toEqual(parseGrid(EXAMPLE));
	});

	it('accepts a custom blank character', () => {
		expect(parseGrid('.'.repeat(CELLS), '.')).toEqual(emptyGrid());
	});

	it('rejects the wrong number of cells', () => {
		expect(() => parseGrid('123')).toThrow(/expected 81/);
	});

	it('rejects characters that are neither digit nor blank', () => {
		expect(() => parseGrid(`x${EXAMPLE.slice(1)}`)).toThrow(/invalid character/);
	});
});

describe('formatGrid', () => {
	it('round-trips through parseGrid', () => {
		expect(formatGrid(parseGrid(EXAMPLE))).toBe(EXAMPLE);
	});
});

describe('peersOf', () => {
	it('covers the row, column and box without the cell itself', () => {
		const peers = peersOf(0);
		// 8 in the row + 8 in the column + 4 more in the box.
		expect(peers).toHaveLength(20);
		expect(peers).not.toContain(0);
		expect(peers).toContain(1); // same row
		expect(peers).toContain(9); // same column
		expect(peers).toContain(10); // same box
		expect(peers).not.toContain(80); // opposite corner shares nothing
	});
});

describe('isValidPlacement', () => {
	const grid = parseGrid(EXAMPLE);

	it('rejects a digit already in the row', () => {
		expect(isValidPlacement(grid, 2, 5)).toBe(false);
	});

	it('rejects a digit already in the column', () => {
		expect(isValidPlacement(grid, 9, 5)).toBe(false);
	});

	it('accepts a digit with no peer holding it', () => {
		expect(isValidPlacement(grid, 2, 4)).toBe(true);
	});
});

describe('findConflicts', () => {
	it('finds none in a well-formed puzzle', () => {
		expect(findConflicts(parseGrid(EXAMPLE)).size).toBe(0);
	});

	it('reports both cells of a repeated digit', () => {
		const grid = emptyGrid();
		grid[0] = 5;
		grid[1] = 5;
		expect(findConflicts(grid)).toEqual(new Set([0, 1]));
	});

	it('sees a repeat inside a box that shares no row or column', () => {
		const grid = emptyGrid();
		grid[0] = 7;
		grid[10] = 7;
		expect(findConflicts(grid)).toEqual(new Set([0, 10]));
	});

	it('ignores blanks', () => {
		expect(findConflicts(emptyGrid()).size).toBe(0);
	});
});

describe('solve', () => {
	it('solves the example puzzle', () => {
		const solved = solve(parseGrid(EXAMPLE));
		expect(solved).not.toBeNull();
		expect(formatGrid(solved).slice(0, 9)).toBe('534678912');
	});

	it('returns a grid that is complete and self-consistent', () => {
		const solved = solve(parseGrid(EXAMPLE));
		expect(solved.every((value) => value >= 1 && value <= 9)).toBe(true);
		expect(findConflicts(solved).size).toBe(0);
	});

	it('keeps every given exactly where it was', () => {
		const puzzle = parseGrid(EXAMPLE);
		const solved = solve(puzzle);
		puzzle.forEach((value, index) => {
			if (value !== EMPTY) expect(solved[index]).toBe(value);
		});
	});

	it('leaves the caller grid untouched', () => {
		const puzzle = parseGrid(EXAMPLE);
		solve(puzzle);
		expect(formatGrid(puzzle)).toBe(EXAMPLE);
	});

	it('fills a blank grid', () => {
		const solved = solve(emptyGrid());
		expect(findConflicts(solved).size).toBe(0);
	});

	// Backtracking validates only the digits it places, so contradictory givens
	// would otherwise survive into a grid reported as solved.
	it('refuses givens that already contradict each other', () => {
		const grid = emptyGrid();
		grid[0] = 5;
		grid[1] = 5;
		expect(solve(grid)).toBeNull();
	});

	it('returns null when no completion exists', () => {
		// Row 0 holds 1-8 with a blank; the 9 that must go there is blocked by
		// the 9 sitting in the same column.
		const grid = parseGrid('123456780' + '000000009' + '0'.repeat(63));
		expect(solve(grid)).toBeNull();
	});
});
