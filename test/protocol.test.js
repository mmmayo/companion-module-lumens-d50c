const assert = require('assert')
const protocol = require('../src/protocol')

// --- buildRunMacro: must match the Crestron module's TX params + CR terminator ---
assert.strictEqual(protocol.buildRunMacro(1), 'set macro 1 run\r')
assert.strictEqual(protocol.buildRunMacro(16), 'set macro 16 run\r')
assert.strictEqual(protocol.buildRunMacro(128), 'set macro 128 run\r')
assert.strictEqual(protocol.buildRunMacro('5'), 'set macro 5 run\r')

// --- clamping: out-of-range / garbage IDs are coerced into [1,128] ---
assert.strictEqual(protocol.clampMacroId(0), 1)
assert.strictEqual(protocol.clampMacroId(-3), 1)
assert.strictEqual(protocol.clampMacroId(999), 128)
assert.strictEqual(protocol.clampMacroId('abc'), 1)
assert.strictEqual(protocol.clampMacroId(7), 7)

// --- parseStatusLine: must match the Crestron module's RX params ---
assert.strictEqual(protocol.parseStatusLine('status : macro 5 run'), 5) // exact documented form
assert.strictEqual(protocol.parseStatusLine('status:macro 12 run'), 12) // tight spacing
assert.strictEqual(protocol.parseStatusLine('STATUS : MACRO 3 RUN'), 3) // case-insensitive
assert.strictEqual(protocol.parseStatusLine('set macro 7 run'), null) // command echo ignored
assert.strictEqual(protocol.parseStatusLine('random noise'), null)

// --- splitLines: handles partial reads and mixed terminators ---
let r = protocol.splitLines('status : macro 1 run\r\nstatus : macro 2 run\rpartial')
assert.deepStrictEqual(r.lines, ['status : macro 1 run', 'status : macro 2 run'])
assert.strictEqual(r.remainder, 'partial')

r = protocol.splitLines('no terminator yet')
assert.deepStrictEqual(r.lines, [])
assert.strictEqual(r.remainder, 'no terminator yet')

console.log('protocol.test.js: all assertions passed')
