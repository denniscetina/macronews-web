/** @type {import('next').NextConfig} */
const nextConfig = {
	output: "standalone",
	images: {
		// The CMS media library (R2/CDN, `media.macronews.mx`) already serves the images treated (compressed, right size and format),
		// so Next does not process them again: `next/image` keeps its layout, lazy loading and `priority`, but the browser loads
		// the file straight from the media host. This also leaves the image optimization API (`/_next/image`) unused.
		unoptimized: true,
		remotePatterns: [
			{ protocol: "https", hostname: "cms.macronews.mx", pathname: "/wp-content/**" },
			// The CMS moved its media library to this host (2026-11): the URLs it sends are `https://media.macronews.mx/uploads/...`.
			{ protocol: "https", hostname: "media.macronews.mx", pathname: "/uploads/**" },
			{ protocol: "http", hostname: "localhost", pathname: "/**" },
		],
	},
	async rewrites() {
		// The CMS (Site Settings > Advanced) calls /revalidate; the handler lives under /api.
		return [{ source: "/revalidate", destination: "/api/revalidate" }];
	},
};

export default nextConfig;
