// The Mac has no node_modules, so the EAS CLI cannot resolve config plugins here.
// NAUTANKI_NO_PLUGINS=1 is set only for the CLI on this Mac; the build server and dock see every plugin.
module.exports = ({ config }) => (process.env.NAUTANKI_NO_PLUGINS ? { ...config, plugins: [] } : config);
