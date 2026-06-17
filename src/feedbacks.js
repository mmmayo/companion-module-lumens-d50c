const { combineRgb } = require('@companion-module/base')

/**
 * Feedback definitions for the Lumens OIP-D50C.
 */
module.exports = function (self) {
	self.setFeedbackDefinitions({
		macro_active: {
			name: 'Macro is the last one run',
			type: 'boolean',
			description:
				'Change the button style when the specified macro was the most recent one the controller reported as run ' +
				'(based on the "status : macro N run" reply).',
			defaultStyle: {
				bgcolor: combineRgb(0, 153, 51),
				color: combineRgb(255, 255, 255),
			},
			options: [
				{
					type: 'number',
					id: 'macro',
					label: 'Macro ID',
					default: 1,
					min: 1,
					max: self.MAX_MACROS,
				},
			],
			callback: (feedback) => {
				return self.lastMacro === Number(feedback.options.macro)
			},
		},

		connection_status: {
			name: 'Connection status',
			type: 'boolean',
			description: 'Change the button style based on whether the module is connected to the controller.',
			defaultStyle: {
				bgcolor: combineRgb(0, 102, 0),
				color: combineRgb(255, 255, 255),
			},
			options: [],
			callback: () => {
				return self.socket !== undefined && self.socket.isConnected === true
			},
		},
	})
}
