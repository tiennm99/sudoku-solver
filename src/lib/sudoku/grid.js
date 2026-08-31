/** Side length of the puzzle. */
export const SIZE = 9;

/** Side length of one box. */
export const BOX = 3;

/** Total number of cells. */
export const CELLS = SIZE * SIZE;

/** Value stored in a cell that has no digit yet. */
export const EMPTY = 0;

/**
 * A puzzle as a flat, row-major array of 81 digits, 0 meaning empty.
 * @typedef {number[]} Grid
 */

/**
 * Builds an empty puzzle.
 * @returns {Grid}
 */
export function emptyGrid() {
	return new Array(CELLS).fill(EMPTY);
}

/**
 * Parses the 81-character text form used by the original CLI: one character per
 * cell, row-major, with `emptyChar` marking a blank.
 *
 * @param {string} text
 * @param {string} [emptyChar] character standing for a blank cell
 * @returns {Grid}
 * @throws {Error} if the length is wrong or a character is not a digit or blank
 */
export function parseGrid(text, emptyChar = '0') {
	const trimmed = text.replace(/\s/g, '');
	if (trimmed.length !== CELLS) {
		throw new Error(`expected ${CELLS} characters, got ${trimmed.length}`);
	}

	return [...trimmed].map((char, index) => {
		if (char === emptyChar) return EMPTY;
		if (char >= '1' && char <= '9') return Number(char);
		throw new Error(`cell ${index} has invalid character ${JSON.stringify(char)}`);
	});
}

/**
 * Renders a puzzle back to its 81-character text form.
 * @param {Grid} grid
 * @param {string} [emptyChar]
 * @returns {string}
 */
export function formatGrid(grid, emptyChar = '0') {
	return grid.map((value) => (value === EMPTY ? emptyChar : String(value))).join('');
}

/**
 * Row index of a cell.
 * @param {number} index
 * @returns {number}
 */
export function rowOf(index) {
	return Math.floor(index / SIZE);
}

/**
 * Column index of a cell.
 * @param {number} index
 * @returns {number}
 */
export function columnOf(index) {
	return index % SIZE;
}

/**
 * Indices sharing a row, column, or box with the given cell, excluding the cell
 * itself. Every Sudoku constraint is "no peer repeats my value", so the solver
 * and the conflict check share this one definition.
 *
 * @param {number} index
 * @returns {number[]}
 */
export function peersOf(index) {
	const row = rowOf(index);
	const column = columnOf(index);
	const peers = new Set();

	for (let i = 0; i < SIZE; i++) {
		peers.add(row * SIZE + i);
		peers.add(i * SIZE + column);
	}

	const boxRow = Math.floor(row / BOX) * BOX;
	const boxColumn = Math.floor(column / BOX) * BOX;
	for (let r = boxRow; r < boxRow + BOX; r++) {
		for (let c = boxColumn; c < boxColumn + BOX; c++) {
			peers.add(r * SIZE + c);
		}
	}

	peers.delete(index);
	return [...peers];
}
