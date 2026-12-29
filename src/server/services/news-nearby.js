import "server-only";
import { cmsFetch } from "@/server/cms/client";
import { endpoints } from "@/server/cms/endpoints";
import { mapNewsItem, mapTopics } from "@/server/cms/mappers/sections";

/** Header sent to the CMS -> headers of the reader's request that carry the same datum (Cloudflare first, then Vercel). */
const VISITOR_HEADERS = {
	"X-MacroPress-Visitor-Country": ["cf-ipcountry", "x-vercel-ip-country"],
	"X-MacroPress-Visitor-Region-Code": ["cf-region-code", "x-vercel-ip-country-region"],
	"X-MacroPress-Visitor-City": ["cf-ipcity", "x-vercel-ip-city"],
	"X-MacroPress-Visitor-Postal-Code": ["cf-postal-code", "x-vercel-ip-postal-code"],
};

/**
 * Short memory of this server instance (not the Next data cache, whose every key is an ISR write on Vercel): readers of the same
 * place and query share the CMS answer for a couple of minutes instead of each one calling the CMS.
 */
const RECENT_TTL_MS = 2 * 60 * 1000;
const RECENT_MAX = 200;
const recent = new Map();

/**
 * News of the reader's location (`GET /news/nearby`). The CMS call leaves from the server and carries the
 * reader's location in its own headers, because a Cloudflare in front of the CMS would replace `cf-*` with ours.
 * Never cached: the answer depends on who asks. When the reader's browser gave its position, `params.place` is the municipality it is
 * in and replaces the IP location: the CMS gets Mexico, Quintana Roo and that municipality's public name as the city, which it
 * resolves to that municipality (rules 1-4 of the core "Reglas de resolución"; the city name is compared with the terms).
 * @param {{ selectionCriteria: string, postsLimit: number, categories: number[], tags: number[], dateRange: string | null, lang: string | null, topics: boolean, topicsLimit: number, place?: { name: string } | null }} params
 * @param {Headers} requestHeaders Headers of the reader's request
 * @returns {Promise<{ location: { name: string } | null, items: ReturnType<typeof mapNewsItem>[] } | null>}
 */
export async function getNearbyNews(params, requestHeaders) {
	const query = new URLSearchParams({ selectionCriteria: params.selectionCriteria, postsLimit: String(params.postsLimit) });
	if (params.categories.length) query.set("categories", params.categories.join(","));
	if (params.tags.length) query.set("tags", params.tags.join(","));
	if (params.dateRange) query.set("dateRange", params.dateRange);
	if (params.lang) query.set("lang", params.lang);
	if (params.topics) {
		query.set("topics", "1");
		query.set("topicsLimit", String(params.topicsLimit));
	}

	const headers = {};
	if (params.place) {
		headers["X-MacroPress-Visitor-Country"] = "MX";
		headers["X-MacroPress-Visitor-Region-Code"] = "ROO";
		headers["X-MacroPress-Visitor-City"] = params.place.name;
	} else {
		for (const [name, sources] of Object.entries(VISITOR_HEADERS)) {
			const value = sources.map((source) => requestHeaders.get(source)).find(Boolean);
			if (value) headers[name] = value;
		}
	}

	const cacheKey = `${query}|${JSON.stringify(headers)}`;
	const hit = recent.get(cacheKey);
	if (hit && hit.expires > Date.now()) {
		return hit.value;
	}
	const value = await load(query, headers);
	if (value) {
		if (recent.size >= RECENT_MAX) {
			recent.delete(recent.keys().next().value);
		}
		recent.set(cacheKey, { value, expires: Date.now() + RECENT_TTL_MS });
	}
	return value;
}

async function load(query, headers) {
	const raw = await cmsFetch(endpoints.newsNearby(query), { headers, noStore: true });
	if (!raw) {
		return null;
	}
	return {
		location: raw.location?.name ? { name: String(raw.location.name) } : null,
		items: (Array.isArray(raw.items) ? raw.items : []).map(mapNewsItem).filter((item) => item.title),
		topics: mapTopics(raw.topics),
	};
}
