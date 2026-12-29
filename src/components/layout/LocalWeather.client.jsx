"use client";

import { useEffect, useState } from "react";
import { hasPlace, readSaved, save } from "@/lib/browser-location";
import { nearestMunicipality } from "@/lib/locations";

function PinIcon() {
	return (
		<svg viewBox="0 0 24 24" aria-hidden="true" className="size-3.5 shrink-0 fill-none stroke-primary stroke-[1.5]">
			<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z" />
			<circle cx="12" cy="10" r="3" />
		</svg>
	);
}

const POSITION_OPTIONS = { enableHighAccuracy: false, timeout: 8000, maximumAge: 600000 };

/** With the permission granted the position is refreshed (silently) after a day; without it, a saved place is used up to a week. */
const REFRESH_MS = 24 * 60 * 60 * 1000;
const KEEP_MS = 7 * 24 * 60 * 60 * 1000;

/** Coordinates rounded to ~1 km: all that is kept, and all the server receives. */
const round = (value) => Math.round(value * 100) / 100;

/**
 * Weather of the reader's location in the top bar. The page is cached (ISR) and the same for everyone, so the server
 * renders the default city (Cancún) only as a placeholder that keeps the width, invisible. The browser then uses the reader's
 * position: it asks for it **once** (the permission prompt is the reader's choice) and keeps the answer in `localStorage` (the
 * place rounded to ~1 km, or that the reader said no), so a reload neither asks again nor locates again; `/api/weather?lat=&lon=`
 * answers the weather and the name of that place. While the permission is undecided, if the reader denies it, or without
 * geolocation, the place the edge detects from the IP (`/api/weather`) is shown, or the default city. The name is the municipality of
 * Quintana Roo the position is in (`lib/locations.js`); elsewhere it says "Tu ubicación".
 * @param {{ initial: { label: string, temperature: number, condition: string }, conditions: Record<string, string>, label: string, yourLocation: string, lang: string }} props
 */
export default function LocalWeather({ initial, conditions, label, yourLocation, lang }) {
	const [state, setState] = useState({ weather: initial, ready: false });
	useEffect(() => {
		const controller = new AbortController();
		const show = (weather) => setState({ weather: weather ? { ...weather, label: weather.label || yourLocation } : initial, ready: true });
		const request = (query) =>
			fetch(`/api/weather${query}`, { signal: controller.signal })
				.then((response) => (response.ok ? response.json() : null))
				.then((data) => show(data?.weather ?? null))
				.catch((error) => {
					if (error.name !== "AbortError") {
						show(null);
					}
				});
		const byIp = () => request("");
		// In a municipality of Quintana Roo the URL is the same for all its readers (the CDN answers it); elsewhere it carries the position.
		const byPlace = (lat, lon) => {
			const municipality = nearestMunicipality(lat, lon);
			request(`?${new URLSearchParams(municipality ? { place: municipality.slug, lang } : { lat: String(lat), lon: String(lon), lang })}`);
		};
		/** Asks the browser for its position; saves it (or that the reader said no) and shows the weather there. */
		const locate = ({ fallbackToIp }) =>
			navigator.geolocation.getCurrentPosition(
				({ coords }) => {
					const lat = round(coords.latitude);
					const lon = round(coords.longitude);
					save({ asked: true, lat, lon, at: Date.now() });
					byPlace(lat, lon);
				},
				() => {
					save({ asked: true, at: Date.now() });
					if (fallbackToIp) {
						byIp();
					}
				},
				POSITION_OPTIONS,
			);

		const saved = readSaved();
		const fresh = hasPlace(saved) && Date.now() - saved.at < KEEP_MS;
		if (!("geolocation" in navigator)) {
			byIp();
			return () => controller.abort();
		}
		const decide = (permission) => {
			if (permission === "denied") {
				// Said no (or revoked it): forget the place, keep the answer, use the IP.
				save({ asked: true, at: Date.now() });
				byIp();
			} else if (permission === "granted") {
				if (fresh && Date.now() - saved.at < REFRESH_MS) {
					byPlace(saved.lat, saved.lon);
				} else {
					locate({ fallbackToIp: true });
				}
			} else if (fresh) {
				// Undecided (or a browser that forgets): the saved place, without asking again.
				byPlace(saved.lat, saved.lon);
			} else if (saved?.asked) {
				// Already asked once and no place came out of it: do not ask on every visit.
				byIp();
			} else {
				// First time: show the IP place now and ask once; the answer replaces it if the reader accepts.
				byIp();
				locate({ fallbackToIp: false });
			}
		};
		if (navigator.permissions?.query) {
			navigator.permissions
				.query({ name: "geolocation" })
				.then((permission) => decide(permission.state))
				.catch(() => decide("prompt"));
		} else {
			decide("prompt");
		}
		return () => controller.abort();
	}, [initial, yourLocation, lang]);
	const { weather, ready } = state;
	return (
		<p className={`flex min-w-0 items-center gap-2 text-[10px] sm:text-[11px] ${ready ? "" : "invisible"}`} aria-label={label} aria-hidden={!ready}>
			<PinIcon />
			{/* A long place name gets "…"; the temperature and condition always stay. */}
			<span className="flex min-w-0 items-center">
				<span className="min-w-0 truncate">{weather.label}</span>
				<span className="shrink-0 whitespace-pre">
					{" · "}
					{weather.temperature}°C {conditions[weather.condition]}
				</span>
			</span>
		</p>
	);
}
