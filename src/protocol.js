/**
 * Pure (I/O-free) protocol helpers for the Lumens OIP-D50C.
 *
 * Reverse-engineered from the Lumens OIP-D50C Crestron control module:
 *   - TX command:  "set macro <N> run" + CR        (N = 1..MAX_MACROS)
 *   - Terminator:  carriage return ("\r"); commands are not executed without it
 *   - RX status:   "status : macro <N> run"        (spacing/casing varies by firmware)
 *
 * Keeping these here (separate from the network glue in main.js) makes the wire
 * contract independently unit-testable.
 */

/** Line terminator required after every command. */
const CMD_TERMINATOR = '\r'

/** Highest macro ID the controller accepts. */
const MAX_MACROS = 128

/**
 * Clamp/parse a macro ID to a valid integer in [1, max].
 * @param {number|string} id
 * @param {number} [max=MAX_MACROS]
 * @returns {number}
 */
function clampMacroId(id, max = MAX_MACROS) {
	return Math.max(1, Math.min(max, parseInt(id, 10) || 0))
}

/**
 * Build the wire command that runs a macro, including the terminator.
 * @param {number|string} id
 * @param {number} [max=MAX_MACROS]
 * @returns {string} e.g. "set macro 5 run\r"
 */
function buildRunMacro(id, max = MAX_MACROS) {
	return `set macro ${clampMacroId(id, max)} run${CMD_TERMINATOR}`
}

/**
 * Append the terminator to a raw command string.
 * @param {string} cmd
 * @returns {string}
 */
function terminate(cmd) {
	return `${cmd}${CMD_TERMINATOR}`
}

/**
 * Parse a single line of device output for a macro status report.
 * @param {string} line
 * @returns {number|null} the macro ID, or null if the line is not a status report
 */
function parseStatusLine(line) {
	const match = String(line).match(/status\s*:\s*macro\s+(\d+)\s+run/i)
	return match ? parseInt(match[1], 10) : null
}

/**
 * Split an accumulated receive buffer into complete lines, returning the lines
 * and any trailing partial fragment to carry over to the next read.
 * @param {string} buffer
 * @returns {{ lines: string[], remainder: string }}
 */
function splitLines(buffer) {
	const parts = buffer.split(/\r\n|\r|\n/)
	const remainder = parts.pop() ?? ''
	return { lines: parts, remainder }
}

module.exports = {
	CMD_TERMINATOR,
	MAX_MACROS,
	clampMacroId,
	buildRunMacro,
	terminate,
	parseStatusLine,
	splitLines,
}
