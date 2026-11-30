/**
 * The reader's place from their browser, kept in `localStorage` so the permission is asked once and a reload does not locate again
 * (client only). Shared by the top bar weather, which asks and saves it, and the "Noticias cerca de ti" list, which follows it.
 * The value is the place rounded to ~1 km (`{ asked, lat, lon, at }`), or just `{ asked }` when the reader said no.
 */
export const STORAGE_KEY = "macronews:browser-location";
const EVENT = "macronews:browser-location";

/** Raw saved string (stable between reads, as `useSyncExternalStore` needs), or null. */
export function getSnapshot() {
	try {
		return window.localStorage.getItem(STORAGE_KEY);
	} catch {
		return null;
	}
}

/** @param {string | null} raw */
export function parse(raw) {
	try {
		const value = JSON.parse(raw ?? "null");
		return value && typeof value === "object" ? value : null;
	} catch {
		return null;
	}
}

export const readSaved = () => parse(getSnapshot());
export const hasPlace = (saved) => Number.isFinite(saved?.lat) && Number.isFinite(saved?.lon);

/** @param {object | null} value `null` forgets everything */
export function save(value) {
	try {
		if (value) {
			window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value));
		} else {
			window.localStorage.removeItem(STORAGE_KEY);
		}
	} catch {
		// Storage blocked (private window): it just asks again next time.
	}
	window.dispatchEvent(new Event(EVENT));
}

export function subscribe(onChange) {
	window.addEventListener(EVENT, onChange);
	window.addEventListener("storage", onChange);
	return () => {
		window.removeEventListener(EVENT, onChange);
		window.removeEventListener("storage", onChange);
	};
}
