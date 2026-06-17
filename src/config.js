const { Regex } = require('@companion-module/base')

/**
 * Configuration fields shown in the Companion connection settings.
 */
function getConfigFields() {
	return [
		{
			type: 'static-text',
			id: 'info',
			width: 12,
			label: 'Information',
			value:
				'This module controls a <strong>Lumens OIP-D50C</strong> AV-over-IP controller over TCP (Telnet, default port 23).<br />' +
				'It triggers macros (scenes / routing presets / video-wall layouts) that you have configured in the OIP-D50C web GUI. ' +
				'Use the <em>Run Macro</em> action with the macro ID (1-128) you assigned in the controller.',
		},
		{
			type: 'textinput',
			id: 'host',
			label: 'Controller IP Address',
			width: 8,
			regex: Regex.IP,
		},
		{
			type: 'textinput',
			id: 'port',
			label: 'TCP Port',
			width: 4,
			default: '23',
			regex: Regex.PORT,
		},
	]
}

module.exports = { getConfigFields }
