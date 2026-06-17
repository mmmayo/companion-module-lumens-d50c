/**
 * Variable definitions for the Lumens OIP-D50C.
 */
module.exports = function (self) {
	self.setVariableDefinitions([
		{
			variableId: 'last_macro',
			name: 'Last macro run (reported by controller)',
		},
		{
			variableId: 'connected',
			name: 'Connected to controller (true/false)',
		},
	])
}
