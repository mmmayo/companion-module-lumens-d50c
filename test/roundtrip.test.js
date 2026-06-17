/**
 * Live round-trip test against a mock OIP-D50C TCP server.
 *
 * Uses the same TCPHelper the module uses to prove the on-the-wire contract:
 *   1. the module connects,
 *   2. the exact bytes "set macro 5 run\r" reach the device,
 *   3. a "status : macro 5 run" reply is parsed back into macro id 5.
 */
const assert = require('assert')
const net = require('net')
const { TCPHelper } = require('@companion-module/base')
const protocol = require('../src/protocol')

async function main() {
	const received = []

	// Mock controller: echoes a status reply for every "set macro N run" it gets.
	const server = net.createServer((socket) => {
		let buf = ''
		socket.on('data', (data) => {
			buf += data.toString('latin1')
			const { lines, remainder } = protocol.splitLines(buf)
			buf = remainder
			for (const line of lines) {
				received.push(line)
				const m = line.match(/set\s+macro\s+(\d+)\s+run/i)
				if (m) socket.write(`status : macro ${m[1]} run\r`)
			}
		})
	})

	await new Promise((res) => server.listen(0, '127.0.0.1', res))
	const port = server.address().port

	// Drive a TCPHelper exactly like main.js does.
	const socket = new TCPHelper('127.0.0.1', port)
	let rxBuffer = ''
	let parsedMacro = null

	socket.on('data', (data) => {
		rxBuffer += data.toString('latin1')
		const { lines, remainder } = protocol.splitLines(rxBuffer)
		rxBuffer = remainder
		for (const line of lines) {
			const macro = protocol.parseStatusLine(line.trim())
			if (macro !== null) parsedMacro = macro
		}
	})

	await new Promise((res, rej) => {
		socket.on('connect', res)
		socket.on('error', rej)
		setTimeout(() => rej(new Error('connect timeout')), 3000)
	})

	await socket.send(protocol.buildRunMacro(5))

	// wait for the reply to come back and be parsed
	await new Promise((res) => setTimeout(res, 300))

	assert.deepStrictEqual(received, ['set macro 5 run'], `device should receive "set macro 5 run", got ${JSON.stringify(received)}`)
	assert.strictEqual(parsedMacro, 5, `module should parse status reply into macro 5, got ${parsedMacro}`)

	socket.destroy()
	server.close()
	console.log('roundtrip.test.js: connect + TX "set macro 5 run\\r" + RX status parse -> macro 5  PASSED')
}

main().catch((e) => {
	console.error('roundtrip.test.js FAILED:', e.message)
	process.exit(1)
})
