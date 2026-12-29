"use client";

import { useEffect, useRef, useState } from "react";
import { hasPlace, readSaved, subscribe } from "@/lib/browser-location";
import { nearestMunicipality } from "@/lib/locations";
import SiteLink from "@/components/ui/SiteLink";
import EmptyState from "@/components/ui/EmptyState";
import PlayBadge from "@/components/ui/PlayBadge";
import { NewsImage } from "./Cards";
import CardMeta from "./CardMeta";
import Topics from "./Topics";

const NOTICE_BUTTON = "shrink-0 rounded-md bg-burgundy px-4 py-2.5 text-xs/4 font-medium uppercase tracking-[0.6px] text-surface transition hover:bg-ink";

function NoticeIcon({ icon }) {
	const common = "size-4 fill-none stroke-current stroke-2";
	return (
		<span aria-hidden="true" className="flex size-8 shrink-0 items-center justify-center rounded-full bg-burgundy text-xs font-bold text-white">
			{icon === "alert" ? "!" : null}
			{icon === "info" ? "i" : null}
			{icon === "megaphone" ? (
				<svg viewBox="0 0 24 24" className={common}>
					<path d="M3 11v2a1 1 0 0 0 1 1h3l6 4V6L7 10H4a1 1 0 0 0-1 1Zm14-3a5 5 0 0 1 0 8" strokeLinecap="round" strokeLinejoin="round" />
				</svg>
			) : null}
			{icon === "mail" ? (
				<svg viewBox="0 0 24 24" className={common}>
					<path d="M4 6h16v12H4zM4 7l8 6 8-6" strokeLinejoin="round" />
				</svg>
			) : null}
		</span>
	);
}

/** Banner under the featured news ("Tu voz cuenta..."): Figma "Secondary micro-banner", #F5F5F5, 1px #E5E5E5, radius 12. */
function Notice({ notice }) {
	return (
		<div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-neutral-200 bg-neutral-100 p-4">
			<div className="flex min-w-0 items-center gap-4">
				<NoticeIcon icon={notice.icon} />
				<p className="text-sm/6 text-muted">
					{notice.title ? <strong className="block font-bold text-ink">{notice.title}</strong> : null}
					<span className="font-medium">{notice.message}</span>
				</p>
			</div>
			{notice.cta ? (
				<SiteLink href={notice.cta.href} external={notice.cta.external} target={notice.cta.target ?? undefined} className={NOTICE_BUTTON}>
					{notice.cta.label}
				</SiteLink>
			) : null}
		</div>
	);
}

function Skeleton({ label }) {
	return (
		<div role="status" aria-label={label} className="grid animate-pulse gap-6 lg:grid-cols-12 lg:gap-x-12">
			<div className="space-y-6 lg:col-span-5">
				{[0, 1, 2, 3].map((i) => (
					<div key={i} className="space-y-3 border-t border-neutral-200 pt-6 first:border-t-0 first:pt-0">
						<div className="h-5 w-4/5 rounded bg-neutral-200" />
						<div className="h-3 w-2/5 rounded bg-neutral-200" />
					</div>
				))}
			</div>
			<div className="aspect-[689/474] rounded-2xl bg-neutral-200 lg:col-span-7" />
		</div>
	);
}

/**
 * `list` variant: titles on the left (5 of 12 columns), the active one featured on the right (7 of 12).
 * The featured news follows the cursor / focus / tap, or rotates by itself when autoplay is on (it stops on hover,
 * focus and prefers-reduced-motion). With `nearby` the items are asked at run time to `/api/news/nearby`, which
 * adds the reader's location: the page itself stays cached and identical for everybody.
 */
export default function List({ items: initialItems, nearby, notice, playback, card, labels, emptyState, lang }) {
	const [items, setItems] = useState(initialItems);
	const [topics, setTopics] = useState([]);
	const [status, setStatus] = useState(nearby ? "loading" : "ready");
	const [active, setActive] = useState(0);
	const [paused, setPaused] = useState(false);
	const pointerType = useRef("mouse");
	const [reducedMotion, setReducedMotion] = useState(false);

	// The reader's place from their browser (saved by the top bar weather after they accept the prompt): the news follow it instead of
	// the IP location. It is read here, when the effect runs in the browser (not during render), so there is no extra request made
	// before the saved place is known, and the list refreshes if they accept the prompt while the page is open.
	useEffect(() => {
		if (!nearby) {
			return undefined;
		}
		let controller = new AbortController();
		let lastKey = null;
		const load = () => {
			const saved = readSaved();
			const key = hasPlace(saved) ? `${saved.lat},${saved.lon}` : "";
			if (key === lastKey) {
				return;
			}
			lastKey = key;
			controller.abort();
			controller = new AbortController();
			const query = new URLSearchParams({ selectionCriteria: nearby.selectionCriteria, postsLimit: String(nearby.postsLimit) });
			if (nearby.categories.length) query.set("categories", nearby.categories.join(","));
			if (nearby.tags.length) query.set("tags", nearby.tags.join(","));
			if (nearby.dateRange) query.set("dateRange", nearby.dateRange);
			if (nearby.lang) query.set("lang", nearby.lang);
			if (nearby.topics) {
				query.set("topics", "1");
				query.set("topicsLimit", String(nearby.topicsLimit));
			}
			if (key) {
				const [lat, lon] = key.split(",");
				const municipality = nearestMunicipality(Number(lat), Number(lon));
				if (municipality) {
					// The same URL for every reader of the municipality: the CDN answers it.
					query.set("place", municipality.slug);
				} else {
					query.set("lat", lat);
					query.set("lon", lon);
				}
			}
			fetch(`/api/news/nearby?${query}`, { signal: controller.signal })
				.then((response) => (response.ok ? response.json() : Promise.reject(new Error(`HTTP ${response.status}`))))
				.then((result) => {
					setItems(result.items ?? []);
					setTopics(result.topics ?? []);
					setStatus("ready");
				})
				.catch((error) => {
					if (error.name !== "AbortError") setStatus("ready");
				});
		};
		load();
		const unsubscribe = subscribe(load);
		return () => {
			controller.abort();
			unsubscribe();
		};
	}, [nearby]);

	useEffect(() => {
		const query = window.matchMedia("(prefers-reduced-motion: reduce)");
		const update = () => setReducedMotion(query.matches);
		update();
		query.addEventListener("change", update);
		return () => query.removeEventListener("change", update);
	}, []);

	useEffect(() => {
		if (!playback.autoplay || items.length < 2 || paused || reducedMotion) {
			return undefined;
		}
		const timer = setInterval(() => setActive((current) => (current + 1) % items.length), playback.autoplayInterval);
		return () => clearInterval(timer);
	}, [playback.autoplay, playback.autoplayInterval, items.length, paused, reducedMotion]);

	if (status === "loading") {
		return <Skeleton label={labels.loading} />;
	}
	if (items.length === 0) {
		return <EmptyState title={emptyState.title} text={emptyState.text} />;
	}

	const current = items[Math.min(active, items.length - 1)];

	return (
		<>
			{topics.length > 0 ? <Topics topics={topics} label={labels.topics} /> : null}
			<div
				className="grid gap-6 lg:grid-cols-12 lg:gap-x-12"
				onMouseEnter={() => setPaused(true)}
				onMouseLeave={() => setPaused(false)}
				onFocus={() => setPaused(true)}
				onBlur={() => setPaused(false)}
			>
				<div className="lg:col-span-5">
					<ul>
						{items.map((item, index) => {
							const isActive = index === active;
							// Every item has the SAME box in both states (1px top and bottom lines, 4px left line, 24px above and
							// below, the excerpt always shown): only colors change. If the active item changed the layout, the
							// item under the pointer would move away and the list would flicker between two news on hover.
							// The line above an item is gray, except the first one and the one that follows the active item
							// (the active item draws its own red lines).
							const grayTop = index > 0 && index - 1 !== active;
							return (
								<li key={item.id} className={index === 0 ? "lg:-mt-[25px]" : ""}>
									<SiteLink
										href={item.url}
										aria-current={isActive}
										onPointerDown={(event) => {
											pointerType.current = event.pointerType;
										}}
										onMouseEnter={() => {
											// A tap also fires mouseenter: only a real mouse chooses by hover.
											if (pointerType.current === "mouse") {
												setActive(index);
											}
										}}
										onFocus={() => setActive(index)}
										onClick={(event) => {
											// Mobile design: the first tap opens the item (photo, excerpt, "Leer más"); the next one reads it.
											if (!isActive && window.matchMedia("(max-width: 1023px)").matches) {
												event.preventDefault();
												setActive(index);
											}
										}}
										className={`block space-y-1.5 border-y border-l-4 pb-6 pt-6 transition-[color,background-color] duration-150 focus-visible:outline-none max-lg:space-y-2 max-lg:border-l-0 max-lg:pb-5 max-lg:pt-5 ${
											isActive
												? "rounded-r border-burgundy bg-surface/60 pl-4 max-lg:rounded-none max-lg:bg-transparent max-lg:pl-0"
												: `-ml-1 border-transparent max-lg:ml-0 ${grayTop ? "border-t-neutral-200" : ""}`
										}`}
									>
										{isActive ? (
											<div className="relative mb-3 aspect-[340/200] overflow-hidden rounded-xl bg-neutral-100 lg:hidden">
												<NewsImage image={item.image} sizes="100vw" />
												{card.showCategory && item.kicker ? (
													<span className="absolute left-3 top-3 rounded-full bg-burgundy px-[9px] py-1 text-[10px]/[14px] font-extrabold uppercase tracking-[0.45px] text-white">{item.kicker}</span>
												) : null}
											</div>
										) : null}
										<h3 className={`min-h-14 text-lg/7 font-bold max-lg:min-h-0 max-lg:text-base/6 ${isActive ? "text-burgundy max-lg:underline max-lg:underline-offset-2" : "text-[#171717]"}`}>{item.title}</h3>
										{card.showExcerpt && item.excerpt ? <p className={`line-clamp-2 text-sm/5 text-[#525252] ${isActive ? "max-lg:line-clamp-4 max-lg:text-xs/[18px]" : "max-lg:hidden"}`}>{item.excerpt}</p> : null}
										<CardMeta item={item} meta={card.meta} labels={labels} lang={lang} className={`text-xs/4 ${isActive ? "font-medium text-burgundy" : "text-muted"}`} dot={isActive ? "bg-burgundy" : "bg-muted"} />
										{isActive ? <span className="mt-3 flex h-10 items-center justify-center rounded bg-primary text-sm/5 font-semibold text-white lg:hidden">{labels.readMore}</span> : null}
									</SiteLink>
								</li>
							);
						})}
					</ul>
				</div>

				<div className="hidden space-y-6 lg:col-span-7 lg:block" aria-live={playback.autoplay && !paused ? "off" : "polite"}>
					<figure>
						<SiteLink href={current.url} className="relative block aspect-[689/474] overflow-hidden rounded-2xl bg-neutral-100 shadow-[0_2px_4px_-2px_rgba(0,0,0,0.1),0_4px_6px_-1px_rgba(0,0,0,0.1)]">
							<NewsImage key={current.id} image={current.image} sizes="(min-width: 1280px) 689px, 100vw" />
						{current.format === "reel" ? <PlayBadge label={labels.reel} /> : null}
							{card.showCategory && current.kicker ? (
								<span className="absolute left-4 top-4 rounded-full bg-primary px-3 py-1 text-[11px]/4 font-bold uppercase tracking-[0.55px] text-white">{current.kicker}</span>
							) : null}
						</SiteLink>
						{card.showExcerpt && current.excerpt ? (
							<figcaption className="mt-4 text-sm/5 text-[#404040]">
								{current.excerpt}{" "}
								<SiteLink href={current.url} className="text-primary underline underline-offset-2">
									{labels.readMore}
								</SiteLink>
							</figcaption>
						) : null}
					</figure>
					{notice ? <Notice notice={notice} /> : null}
				</div>
			</div>
		</>
	);
}
