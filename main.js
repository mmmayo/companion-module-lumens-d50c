const { InstanceBase, InstanceStatus, TCPHelper, runEntrypoint } = require('@companion-module/base')

const { getConfigFields } = require('./src/config')
const UpdateActions = require('./src/actions')
const UpdateFeedbacks = require('./src/feedbacks')
const UpdateVariableDefinitions = require('./src/variables')
const UpdatePresets = require('./src/presets')
const UpgradeScripts = require('./src/upgrades')
const protocol = require('./src/protocol')

/**
 * Number of macros the OIP-D50C exposes. The Crestron control module maps 128
 * macro IDs even though the public help file only documents 1-16, so we allow
 * the full range here.
 */
const MAX_MACROS = protocol.MAX_MACROS

class OIPD50CInstance extends InstanceBase {
	constructor(internal) {
		super(internal)

		this.MAX_MACROS = MAX_MACROS

		// Internal state
		this.socket = undefined
		this.receiveBuffer = ''
		this.lastMacro = 0 // 0 = unknown / none reported yet
	}

	async init(config) {
		this.config = config

		this.updateActions()
		this.updateFeedbacks()
		this.updateVariableDefinitions()
		this.updatePresets()

		this.setVariableValues({
			last_macro: 0,
			connected: false,
		})

		this.initTCP()
	}

	// Called when the module is removed or disabled
	async destroy() {
		this.destroyTCP()
		this.log('debug', 'destroyed')
	}

	async configUpdated(config) {
		this.config = config
		this.initTCP()
	}

	getConfigFields() {
		return getConfigFields()
	}

	updateActions() {
		UpdateActions(this)
	}

	updateFeedbacks() {
		UpdateFeedbacks(this)
	}

	updateVariableDefinitions() {
		UpdateVariableDefinitions(this)
	}

	updatePresets() {
		UpdatePresets(this)
	}

	// --- TCP connection handling -------------------------------------------------

	destroyTCP() {
		if (this.socket !== undefined) {
			this.socket.destroy()
			this.socket = undefined
		}
		this.receiveBuffer = ''
	}

	initTCP() {
		this.destroyTCP()

		if (!this.config.host) {
			this.updateStatus(InstanceStatus.BadConfig, 'No target IP address configured')
			return
		}

		const port = Number(this.config.port) || 23

		this.updateStatus(InstanceStatus.Connecting)

		this.socket = new TCPHelper(this.config.host, port)

		this.socket.on('status_change', (status, message) => {
			this.updateStatus(status, message)
		})

		this.socket.on('error', (err) => {
			this.log('error', `Network error: ${err.message}`)
			this.updateStatus(InstanceStatus.ConnectionFailure, err.message)
			this.setVariableValues({ connected: false })
			this.checkFeedbacks('connection_status')
		})

		this.socket.on('connect', () => {
			this.log('info', `Connected to OIP-D50C at ${this.config.host}:${port}`)
			this.updateStatus(InstanceStatus.Ok)
			this.setVariableValues({ connected: true })
			this.checkFeedbacks('connection_status')
		})

		this.socket.on('end', () => {
			this.log('debug', 'Connection closed by device')
			this.setVariableValues({ connected: false })
			this.checkFeedbacks('connection_status')
		})

		this.socket.on('data', (data) => {
			this.processIncoming(data)
		})
	}

	/**
	 * Send a raw command string to the controller. The carriage-return terminator
	 * is appended automatically (commands are not executed without it).
	 * @param {string} cmd command text, without terminator
	 * @returns {Promise<boolean>}
	 */
	async sendCommand(cmd) {
		if (this.socket === undefined || !this.socket.isConnected) {
			this.log('warn', `Cannot send "${cmd}" - not connected`)
			return false
		}

		this.log('debug', `Sending: ${cmd}`)
		try {
			return await this.socket.send(protocol.terminate(cmd))
		} catch (e) {
			this.log('error', `Send failed: ${e.message}`)
			return false
		}
	}

	/** Convenience helper for the run-macro action. */
	async runMacro(id) {
		const macro = protocol.clampMacroId(id, this.MAX_MACROS)
		return this.sendCommand(`set macro ${macro} run`)
	}

	/**
	 * Parse data coming back from the controller. The device echoes status lines
	 * of the form "status : macro <N> run" when a macro is triggered.
	 * @param {Buffer} data
	 */
	processIncoming(data) {
		this.receiveBuffer += data.toString('latin1')

		const { lines, remainder } = protocol.splitLines(this.receiveBuffer)
		// Keep the last (possibly partial) fragment for the next read
		this.receiveBuffer = remainder

		for (const line of lines) {
			const trimmed = line.trim()
			if (trimmed.length === 0) continue
			this.handleStatusLine(trimmed)
		}
	}

	handleStatusLine(line) {
		this.log('debug', `Received: ${line}`)

		// e.g. "status : macro 5 run"  (spacing around the colon varies by firmware)
		const macro = protocol.parseStatusLine(line)
		if (macro !== null) {
			this.lastMacro = macro
			this.setVariableValues({ last_macro: this.lastMacro })
			this.checkFeedbacks('macro_active')
		}
	}
}

runEntrypoint(OIPD50CInstance, UpgradeScripts)
