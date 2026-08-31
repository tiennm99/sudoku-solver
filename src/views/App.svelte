<script>
	import { CELLS, EMPTY, emptyGrid, formatGrid, parseGrid } from '../lib/sudoku/grid.js';
	import { findConflicts, solve } from '../lib/sudoku/solver.js';
	import SudokuGrid from './SudokuGrid.svelte';

	/** The puzzle the original PHP README used as its worked example. */
	const EXAMPLE = '530070000600195000098000060800060003400803001700020006060000280000419005000080079';

	let values = $state(emptyGrid());
	/** Cells that were filled before solving, so the solution reads differently. */
	let givens = $state(new Set());
	let solved = $state(false);
	let status = $state({ kind: 'idle', text: 'Type the puzzle, then solve.' });

	const conflicts = $derived(solved ? new Set() : findConflicts(values));
	const filledCount = $derived(values.filter((value) => value !== EMPTY).length);

	/**
	 * @param {number} index
	 * @param {number} value
	 */
	function setCell(index, value) {
		if (solved) return;
		values[index] = value;
		status = { kind: 'idle', text: 'Type the puzzle, then solve.' };
	}

	function handleSolve() {
		if (filledCount === 0) {
			status = { kind: 'error', text: 'Enter at least one digit first.' };
			return;
		}
		if (conflicts.size > 0) {
			status = { kind: 'error', text: 'Two highlighted cells repeat a digit — fix them first.' };
			return;
		}

		const started = performance.now();
		const result = solve(values);
		const elapsed = Math.round(performance.now() - started);

		if (result === null) {
			status = { kind: 'error', text: 'This puzzle has no solution.' };
			return;
		}

		givens = new Set(values.flatMap((value, index) => (value === EMPTY ? [] : [index])));
		values = result;
		solved = true;
		status = { kind: 'ok', text: `Solved in ${elapsed} ms.` };
	}

	function handleClear() {
		values = emptyGrid();
		givens = new Set();
		solved = false;
		status = { kind: 'idle', text: 'Type the puzzle, then solve.' };
	}

	function loadExample() {
		values = parseGrid(EXAMPLE);
		givens = new Set();
		solved = false;
		status = { kind: 'idle', text: 'Example loaded — now solve it.' };
	}
</script>

<main>
	<h1>Sudoku Solver</h1>
	<p class="lede">
		Fill in the digits you know and the rest is worked out by recursive backtracking, entirely in
		your browser.
	</p>

	<SudokuGrid {values} {givens} {conflicts} readonly={solved} onchange={setCell} />

	<p class="status {status.kind}" role="status">{status.text}</p>

	<div class="actions">
		<button class="primary" onclick={handleSolve} disabled={solved}>Solve</button>
		<button onclick={loadExample}>Load example</button>
		<button onclick={handleClear}>Clear</button>
	</div>

	<p class="count">{filledCount} of {CELLS} cells filled</p>

	<details>
		<summary>Puzzle as text</summary>
		<p class="hint">
			81 characters, row by row, <code>0</code> for a blank — the format the original command-line version
			read.
		</p>
		<code class="text-form">{formatGrid(values)}</code>
	</details>
</main>

<style>
	main {
		max-width: 34rem;
		margin-inline: auto;
		padding: 2rem 1rem 3rem;
		text-align: center;
	}

	h1 {
		margin: 0 0 0.25rem;
		font-size: clamp(1.5rem, 6vw, 2rem);
	}

	.lede {
		margin: 0 0 1.5rem;
		color: var(--ink-muted);
		text-wrap: balance;
	}

	.status {
		margin: 1rem 0 0.5rem;
		min-height: 1.5em;
		font-weight: 600;
	}

	.status.idle {
		color: var(--ink-muted);
		font-weight: 400;
	}

	.status.ok {
		color: var(--ok);
	}

	.status.error {
		color: var(--ink-conflict);
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		justify-content: center;
	}

	button {
		padding: 0.6rem 1.2rem;
		border: 1px solid var(--rule-strong);
		border-radius: 0.4rem;
		background: var(--cell-bg);
		color: inherit;
		font: inherit;
		cursor: pointer;
	}

	button:hover:not(:disabled) {
		background: var(--cell-hover);
	}

	button:disabled {
		opacity: 0.5;
		cursor: default;
	}

	.primary {
		background: var(--accent);
		border-color: var(--accent);
		color: var(--accent-ink);
		font-weight: 600;
	}

	.count {
		margin: 1rem 0 0;
		font-size: 0.85rem;
		color: var(--ink-muted);
	}

	details {
		margin-top: 1.5rem;
		text-align: left;
	}

	summary {
		cursor: pointer;
		color: var(--ink-muted);
	}

	.hint {
		font-size: 0.85rem;
		color: var(--ink-muted);
	}

	.text-form {
		display: block;
		overflow-wrap: anywhere;
		padding: 0.5rem;
		border-radius: 0.3rem;
		background: var(--cell-hover);
		font-size: 0.8rem;
	}
</style>
