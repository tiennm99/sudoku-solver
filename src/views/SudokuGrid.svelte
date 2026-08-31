<script>
	import { EMPTY, SIZE, columnOf, rowOf } from '../lib/sudoku/grid.js';

	let { values, givens, conflicts, readonly = false, onchange } = $props();

	/**
	 * Keeps only a single digit 1-9, so a pasted or held key cannot leave the
	 * cell holding something the solver would reject.
	 * @param {Event} event
	 * @param {number} index
	 */
	function handleInput(event, index) {
		const typed = event.target.value.replace(/[^1-9]/g, '').slice(-1);
		event.target.value = typed;
		onchange?.(index, typed === '' ? EMPTY : Number(typed));
	}

	/**
	 * Backspace and delete clear a cell; arrows move between cells.
	 * @param {KeyboardEvent} event
	 * @param {number} index
	 */
	function handleKeydown(event, index) {
		const moves = {
			ArrowRight: 1,
			ArrowLeft: -1,
			ArrowDown: SIZE,
			ArrowUp: -SIZE
		};

		const step = moves[event.key];
		if (step === undefined) return;

		event.preventDefault();
		const target = index + step;
		if (target >= 0 && target < values.length) {
			document.getElementById(`cell-${target}`)?.focus();
		}
	}
</script>

<div class="grid" role="group" aria-label="Sudoku grid">
	{#each values as value, index (index)}
		<input
			id="cell-{index}"
			class="cell"
			class:given={givens.has(index)}
			class:conflict={conflicts.has(index)}
			class:box-right={columnOf(index) % 3 === 2 && columnOf(index) !== SIZE - 1}
			class:box-bottom={rowOf(index) % 3 === 2 && rowOf(index) !== SIZE - 1}
			type="text"
			inputmode="numeric"
			autocomplete="off"
			maxlength="1"
			{readonly}
			aria-label="Row {rowOf(index) + 1}, column {columnOf(index) + 1}"
			aria-invalid={conflicts.has(index)}
			value={value === EMPTY ? '' : value}
			oninput={(event) => handleInput(event, index)}
			onkeydown={(event) => handleKeydown(event, index)}
		/>
	{/each}
</div>

<style>
	.grid {
		display: grid;
		grid-template-columns: repeat(9, 1fr);
		width: min(90vw, 30rem);
		aspect-ratio: 1;
		margin-inline: auto;
		border: 3px solid var(--rule-strong);
		background: var(--rule-strong);
		gap: 1px;
	}

	.cell {
		width: 100%;
		height: 100%;
		min-width: 0;
		padding: 0;
		border: none;
		border-radius: 0;
		text-align: center;
		font-size: clamp(1rem, 5vw, 1.6rem);
		font-variant-numeric: tabular-nums;
		color: var(--ink-solved);
		background: var(--cell-bg);
	}

	/* Thicker rules mark the 3x3 boxes; the outer edge is the grid's own border. */
	.box-right {
		margin-right: 2px;
	}

	.box-bottom {
		margin-bottom: 2px;
	}

	.cell:focus {
		outline: 2px solid var(--focus);
		outline-offset: -2px;
	}

	.given {
		color: var(--ink-given);
		font-weight: 700;
	}

	.conflict {
		background: var(--cell-conflict);
		color: var(--ink-conflict);
	}

	.cell:read-only {
		cursor: default;
	}
</style>
