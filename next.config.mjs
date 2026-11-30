/** @type {import('next').NextConfig} */
const nextConfig = {
	output: "standalone",
	images: {
		remotePatterns: [
			{ protocol: "https", hostname: "cms.macronews.mx", pathname: "/wp-content/**" },
			// The CMS moved its media library to this host (2026-11): the URLs it sends are `https://media.macronews.mx/uploads/...`.
			{ protocol: "https", hostname: "media.macronews.mx", pathname: "/uploads/**" },
			{ protocol: "http", hostname: "localhost", pathname: "/**" },
		],
		minimumCacheTTL: 60 * 60 * 24 * 30,
	},
	async rewrites() {
		// The CMS (Site Settings > Advanced) calls /revalidate; the handler lives under /api.
		return [{ source: "/revalidate", destination: "/api/revalidate" }];
	},
};

export default nextConfig;
