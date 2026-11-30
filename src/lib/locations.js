/**
 * Municipalities of Quintana Roo the site knows (the CMS `news_location` terms, with their INEGI key, core
 * `.docs/Components/NewsCarousel`, "Ubicación"). The CMS table (`postal-codes.php`) maps postal codes to these keys and has no
 * coordinates, so to know where a position (the reader's browser) is we keep the coordinates of each municipal seat here.
 * `name` is the public name of the term: the CMS matches the city it receives against it. `reach` says how far the municipality
 * extends around its seat compared with the others (Benito Juárez reaches the whole hotel zone, much farther than its city), so
 * the nearest seat is not always the right municipality: the distance is divided by it before comparing.
 * @type {{ slug: string, name: string, inegi: string, latitude: number, longitude: number, reach?: number }[]}
 */
export const MUNICIPALITIES = [
	{ slug: "cancun", name: "Cancún", inegi: "23005", latitude: 21.1619, longitude: -86.8515, reach: 2 },
	{ slug: "playa-del-carmen", name: "Playa del Carmen", inegi: "23008", latitude: 20.6296, longitude: -87.0739, reach: 1.3 },
	{ slug: "puerto-morelos", name: "Puerto Morelos", inegi: "23011", latitude: 20.847, longitude: -86.875 },
	{ slug: "cozumel", name: "Cozumel", inegi: "23001", latitude: 20.5083, longitude: -86.9458 },
	{ slug: "isla-mujeres", name: "Isla Mujeres", inegi: "23003", latitude: 21.2311, longitude: -86.7311 },
	{ slug: "tulum", name: "Tulum", inegi: "23009", latitude: 20.2114, longitude: -87.4654 },
	{ slug: "carrillo", name: "Felipe Carrillo Puerto", inegi: "23002", latitude: 19.5797, longitude: -88.0446 },
	{ slug: "morelos", name: "José María Morelos", inegi: "23006", latitude: 19.7458, longitude: -88.7014 },
	{ slug: "lazaro-cardenas", name: "Lázaro Cárdenas", inegi: "23007", latitude: 21.099, longitude: -87.458, reach: 2 },
	{ slug: "chetumal", name: "Chetumal", inegi: "23004", latitude: 18.5001, longitude: -88.2961 },
	{ slug: "bacalar", name: "Bacalar", inegi: "23010", latitude: 18.6775, longitude: -88.3953 },
];

/** Beyond this distance from every municipal seat the position is not placed (the state is wide and these are coarse points). */
const MAX_KM = 70;

/** Great-circle distance in km. */
function distanceKm(aLat, aLon, bLat, bLon) {
	const rad = Math.PI / 180;
	const dLat = (bLat - aLat) * rad;
	const dLon = (bLon - aLon) * rad;
	const h = Math.sin(dLat / 2) ** 2 + Math.cos(aLat * rad) * Math.cos(bLat * rad) * Math.sin(dLon / 2) ** 2;
	return 2 * 6371 * Math.asin(Math.sqrt(h));
}

/**
 * The municipality whose seat is nearest to a position, or null when none is within 70 km (the reader is elsewhere).
 * @param {number} latitude
 * @param {number} longitude
 */
export function nearestMunicipality(latitude, longitude) {
	if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
		return null;
	}
	let best = null;
	for (const municipality of MUNICIPALITIES) {
		const km = distanceKm(latitude, longitude, municipality.latitude, municipality.longitude);
		const score = km / (municipality.reach ?? 1);
		if (km <= MAX_KM && (!best || score < best.score)) {
			best = { ...municipality, km, score };
		}
	}
	return best;
}
