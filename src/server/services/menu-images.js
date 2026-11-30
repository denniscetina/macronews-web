import "server-only";
import { getPage } from "./pages";

/** Slug of the CMS page a menu item points to (the last segment of its path), or "" for an external or empty link. */
function slugOf(item) {
	if (!item.href || item.external || !item.href.startsWith("/")) {
		return "";
	}
	return item.href.split(/[?#]/)[0].split("/").filter(Boolean).pop() ?? "";
}

/**
 * The full menu shows a photo behind the list for the item the reader is on (Figma `Full Menu - Secciones` / `Regiones`). The CMS menu
 * has no image per item, so each item uses the background image of the first `Banner` of the page it links to (the cover the page
 * already has); a page without a Banner, or with a Banner without an image, has none and the menu keeps its plain background.
 * The pages are read through `getPage`, so they share the cache of the page tags and are refreshed with them.
 * @template {{ href: string | null, external?: boolean }} T
 * @param {T[]} items
 * @param {string} lang
 * @returns {Promise<(T & { image: string | null })[]>}
 */
export async function withMenuImages(items, lang) {
	return Promise.all(
		items.map(async (item) => {
			const slug = slugOf(item);
			if (!slug) {
				return { ...item, image: null };
			}
			try {
				const page = await getPage(slug, lang);
				const banner = page?.modules.find((module) => module.type === "Banner");
				const image = banner?.data?.background?.image?.desktop ?? null;
				return { ...item, image: image?.url ?? null };
			} catch {
				// A page that fails to load only loses its photo.
				return { ...item, image: null };
			}
		}),
	);
}
