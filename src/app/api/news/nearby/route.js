import { NextResponse } from "next/server";
import { MUNICIPALITIES, nearestMunicipality } from "@/lib/locations";
import { getNearbyNews } from "@/server/services/news-nearby";

const CRITERIA = ["latest", "featured", "random"];
const ids = (value) => String(value ?? "").split(",").map(Number).filter((id) => Number.isInteger(id) && id > 0).slice(0, 20);

/**
 * Public face of the CMS `news/nearby` endpoint for the browser, which must never hold the CMS key.
 * Validates the query, adds the reader's location (from the browser position when it comes, else from the IP headers) and answers `private, no-store`.
 */
export async function GET(request) {
	const query = request.nextUrl.searchParams;
	const criteria = query.get("selectionCriteria");
	const params = {
		selectionCriteria: CRITERIA.includes(criteria) ? criteria : "latest",
		postsLimit: Math.min(20, Math.max(1, Number(query.get("postsLimit")) || 8)),
		categories: ids(query.get("categories")),
		tags: ids(query.get("tags")),
		dateRange: /^[a-z0-9_]{1,20}$/.test(query.get("dateRange") ?? "") ? query.get("dateRange") : null,
		lang: /^[a-z]{2,3}$/.test(query.get("lang") ?? "") ? query.get("lang") : null,
		topics: query.get("topics") === "1",
		topicsLimit: Math.min(10, Math.max(1, Number(query.get("topicsLimit")) || 6)),
		// The reader's browser position (`lat`, `lon`), when they gave it: the municipality of Quintana Roo it is in. Elsewhere, or
		// without a position, the location comes from the IP as before.
		place: MUNICIPALITIES.find((municipality) => municipality.slug === query.get("place")) ?? (query.has("lat") && query.has("lon") ? nearestMunicipality(Number(query.get("lat")), Number(query.get("lon"))) : null),
	};
	// With `?place=<slug>` the URL is the same for every reader of that municipality, so the CDN can answer it; without it the answer
	// depends on the reader's IP and stays private.
	const shared = MUNICIPALITIES.some((municipality) => municipality.slug === query.get("place"));
	const cacheControl = shared ? "public, s-maxage=300, stale-while-revalidate=600" : "private, no-store";
	try {
		const result = await getNearbyNews(params, request.headers);
		return NextResponse.json(result ?? { location: null, items: [], topics: [] }, { headers: { "Cache-Control": cacheControl } });
	} catch (error) {
		console.error("[news-nearby] could not load the nearby news:", error.message);
		return NextResponse.json({ location: null, items: [] }, { status: 502, headers: { "Cache-Control": "private, no-store" } });
	}
}
