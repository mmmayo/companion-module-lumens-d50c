const { combineRgb } = require('@companion-module/base')

/**
 * Ready-made preset buttons. One per macro for the documented 1-16 range, each
 * wired to the Run Macro action and lit up by the "macro is last run" feedback,
 * plus a connection-status indicator.
 */
module.exports = function (self) {
	const presets = {}

	const black = combineRgb(0, 0, 0)
	const white = combineRgb(255, 255, 255)
	const darkGrey = combineRgb(40, 40, 40)
	const green = combineRgb(0, 153, 51)

	// Number of macro presets to generate out of the box.
	const PRESET_MACRO_COUNT = 16

	for (let i = 1; i <= PRESET_MACRO_COUNT; i++) {
		presets[`macro_${i}`] = {
			type: 'button',
			category: 'Macros',
			name: `Run Macro ${i}`,
			style: {
				text: `Macro\\n${i}`,
				size: '18',
				color: white,
				bgcolor: darkGrey,
			},
			steps: [
				{
					down: [
						{
							actionId: 'run_macro',
							options: { macro: i },
						},
					],
					up: [],
				},
			],
			feedbacks: [
				{
					feedbackId: 'macro_active',
					options: { macro: i },
					style: {
						bgcolor: green,
						color: white,
					},
				},
			],
		}
	}

	presets['connection_status'] = {
		type: 'button',
		category: 'Status',
		name: 'Connection status',
		style: {
			text: 'OIP-D50C',
			size: '14',
			color: white,
			bgcolor: black,
		},
		steps: [{ down: [], up: [] }],
		feedbacks: [
			{
				feedbackId: 'connection_status',
				options: {},
				style: {
					bgcolor: green,
					color: white,
				},
			},
		],
	}

	self.setPresetDefinitions(presets)
}
