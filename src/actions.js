/**
 * Action definitions for the Lumens OIP-D50C.
 *
 * The controller's TCP protocol (reverse-engineered from the Lumens Crestron
 * control module) only exposes a single control verb:
 *
 *     set macro <N> run\r        (N = 1-128)
 *
 * which immediately executes a macro that was pre-configured in the controller's
 * web GUI. A free-form "Send Custom Command" action is also provided for
 * advanced / future use.
 */
module.exports = function (self) {
	self.setActionDefinitions({
		run_macro: {
			name: 'Run Macro',
			options: [
				{
					type: 'number',
					id: 'macro',
					label: 'Macro ID',
					default: 1,
					min: 1,
					max: self.MAX_MACROS,
					required: true,
					tooltip: `Macro ID (1-${self.MAX_MACROS}) as configured in the OIP-D50C web GUI`,
				},
			],
			callback: async (action) => {
				await self.runMacro(action.options.macro)
			},
		},

		run_macro_variable: {
			name: 'Run Macro (from variable / expression)',
			description: 'Run a macro whose ID comes from a variable or expression. Useful for dynamic selection.',
			options: [
				{
					type: 'textinput',
					id: 'macro',
					label: 'Macro ID',
					default: '1',
					useVariables: true,
					tooltip: 'Supports variables, e.g. $(internal:custom_macro). Result must be a number 1-128.',
				},
			],
			callback: async (action) => {
				const parsed = await self.parseVariablesInString(action.options.macro)
				await self.runMacro(parsed)
			},
		},

		send_command: {
			name: 'Send Custom Command',
			description: 'Send a raw command string. A carriage return is appended automatically.',
			options: [
				{
					type: 'textinput',
					id: 'command',
					label: 'Command',
					default: 'set macro 1 run',
					useVariables: true,
				},
			],
			callback: async (action) => {
				const cmd = await self.parseVariablesInString(action.options.command)
				await self.sendCommand(cmd)
			},
		},
	})
}
