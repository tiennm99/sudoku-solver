import { CELLS, EMPTY, SIZE, peersOf } from './grid.js';

/** @typedef {import('./grid.js').Grid} Grid */

/**
 * Whether `value` may go in `index` without repeating in that cell's row,
 * column, or box. The cell's own current value is ignored.
 *
 * @param {Grid} grid
 * @param {number} index
 * @param {number} value
 * @returns {boolean}
 */
export function isValidPlacement(grid, index, value) {
	return peersOf(index).every((peer) => grid[peer] !== value);
}

/**
 * Indices of filled cells that repeat a value already held by a peer.
 *
 * Both offending cells are reported, since neither is more wrong than the
 * other, and the UI highlights them as a pair.
 *
 * @param {Grid} grid
 * @returns {Set<number>}
 */
export function findConflicts(grid) {
	const conflicts = new Set();

	for (let index = 0; index < CELLS; index++) {
		const value = grid[index];
		if (value === EMPTY) continue;

		for (const peer of peersOf(index)) {
			if (grid[peer] === value) {
				conflicts.add(index);
				conflicts.add(peer);
			}
		}
	}

	return conflicts;
}

/**
 * Fills every blank by recursive backtracking, leaving the caller's grid
 * untouched.
 *
 * The givens are checked first. Backtracking only ever validates the digits it
 * places, so a puzzle whose givens already contradict each other could
 * otherwise come back "solved" with that contradiction still in it.
 *
 * @param {Grid} grid
 * @returns {Grid|null} the completed grid, or null if it cannot be solved
 */
export function solve(grid) {
	if (findConflicts(grid).size > 0) return null;

	const work = [...grid];
	return fill(work, 0) ? work : null;
}

/**
 * @param {Grid} grid mutated in place while searching
 * @param {number} index first cell to consider
 * @returns {boolean} whether the grid could be completed from here
 */
function fill(grid, index) {
	if (index === CELLS) return true;
	if (grid[index] !== EMPTY) return fill(grid, index + 1);

	for (let value = 1; value <= SIZE; value++) {
		if (isValidPlacement(grid, index, value)) {
			grid[index] = value;
			if (fill(grid, index + 1)) return true;
			grid[index] = EMPTY;
		}
	}

	return false;
}
