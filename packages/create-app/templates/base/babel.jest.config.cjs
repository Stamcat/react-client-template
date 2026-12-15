// Needed for babel-jest to down-compile ESM-only compiled library code under node_modules.
// Named babel.jest.config.cjs (not babel.config.cjs) so Next.js's Babel auto-detection doesn't
// pick it up — its loader rejects .cjs/.mjs config files and disables SWC for the whole app.
module.exports = {
    presets: [["@babel/preset-env", { targets: { node: "current" } }]],
};
