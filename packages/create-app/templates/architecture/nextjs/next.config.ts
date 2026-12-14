import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    // Add dependencies here that ship raw CSS/SCSS imports from uncompiled ESM source
    // (e.g. "sideEffects": ["**/*.css"] packages) so Next processes their styles instead
    // of trying to require() them directly during SSR.
    transpilePackages: [],
};

export default nextConfig;
