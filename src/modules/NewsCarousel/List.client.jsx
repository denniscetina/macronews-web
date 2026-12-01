"use client";

import { useEffect, useState } from "react";
import { hasPlace, readSaved, subscribe } from "@/lib/browser-location";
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
		<div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-neutral-200 bg-neutral-100 p-4 max-md:flex-col max-md:items-start max-md:gap-3 max-md:rounded-none max-md:border-[#ddddda] max-md:bg-transparent max-md:p-5 max-md:dark:rounded-xl max-md:dark:border-[#383835]">
			<div className="flex min-w-0 items-center gap-4 max-md:w-full">
				<span className="max-md:hidden">
					<NoticeIcon icon={notice.icon} />
				</span>
				<p className="text-sm/6 text-muted max-md:flex max-md:flex-col max-md:gap-3 max-md:font-[family-name:var(--font-work-sans)] max-md:text-sm/[1.5] max-md:text-[#626262] max-md:dark:text-[#bdbdb8]">
					{notice.title ? <strong className="block font-bold text-ink max-md:text-[18px]/[1.17] max-md:text-[#171717] max-md:dark:text-[#f8f8f7]">{notice.title}</strong> : null}
					<span className="font-medium max-md:font-normal">{notice.message}</span>
				</p>
			</div>
			{notice.cta ? (
				<SiteLink href={notice.cta.href} external={notice.cta.external} target={notice.cta.target ?? undefined} className={`${NOTICE_BUTTON} max-md:rounded-lg max-md:bg-[#c5111a] max-md:px-3 max-md:py-2 max-md:font-display max-md:text-sm/6 max-md:tracking-[-0.18px]`}>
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
				query.set("lat", lat);
				query.set("lon", lon);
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
				className="grid gap-6 max-md:hidden lg:grid-cols-12 lg:gap-x-12"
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
								<li key={item.id} className={index === 0 ? "-mt-[25px]" : ""}>
									<SiteLink
										href={item.url}
										aria-current={isActive}
										onMouseEnter={() => setActive(index)}
										onFocus={() => setActive(index)}
										onTouchStart={() => setActive(index)}
										className={`block space-y-1.5 border-y border-l-4 pb-6 pt-6 transition-[color,background-color] duration-150 focus-visible:outline-none ${
											isActive
												? "rounded-r border-burgundy bg-surface/60 pl-4"
												: `-ml-1 border-transparent ${grayTop ? "border-t-neutral-200" : ""}`
										}`}
									>
										<h3 className={`min-h-14 text-lg/7 font-bold ${isActive ? "text-burgundy" : "text-[#171717]"}`}>{item.title}</h3>
										{card.showExcerpt && item.excerpt ? <p className="line-clamp-2 text-sm/5 text-[#525252]">{item.excerpt}</p> : null}
										<CardMeta item={item} meta={card.meta} labels={labels} lang={lang} className={`text-xs/4 ${isActive ? "font-medium text-burgundy" : "text-muted"}`} dot={isActive ? "bg-burgundy" : "bg-muted"} />
									</SiteLink>
								</li>
							);
						})}
					</ul>
				</div>

				<div className="space-y-6 lg:col-span-7" aria-live={playback.autoplay && !paused ? "off" : "polite"}>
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
			{/*
			 * Mobile (Figma "Editorial móvil" > Noticias cerca de ti, 24px between pieces): the titles as a text list (Local update: 20px above
			 * and below, 10px apart, 1px #DDDDDA line; headline Work Sans 700 20/130 %, excerpt 14/150 % and meta 11/150 %, #626262), then
			 * the first news as a feature (350x270 photo, category Space Grotesk 700 10 red, excerpt 13/150 %, "Leer más" Work Sans 600 13
			 * red) and the notice. The feature is not repeated in the list.
			 */}
			<div className="flex flex-col gap-6 font-[family-name:var(--font-work-sans)] md:hidden">
				{items.length > 1 ? (
					<ul>
						{items.slice(1).map((item) => (
							<li key={item.id} className="border-b border-[#ddddda] py-5 dark:border-[#383835]">
								<SiteLink href={item.url} className="flex flex-col gap-2.5">
									<h3 className="text-xl/[1.3] font-bold text-[#171717] dark:font-[family-name:var(--font-space-grotesk)] dark:text-[#f8f8f7]">{item.title}</h3>
									{card.showExcerpt && item.excerpt ? <p className="line-clamp-3 text-sm/[1.5] text-[#626262] dark:text-[#bdbdb8]">{item.excerpt}</p> : null}
									<CardMeta item={item} meta={card.meta} labels={labels} lang={lang} className="text-[11px]/[1.5] text-[#626262] dark:text-[#bdbdb8]" dot="bg-[#626262]" />
								</SiteLink>
							</li>
						))}
					</ul>
				) : null}
				<article className="flex flex-col gap-3 dark:order-first">
					<SiteLink href={items[0].url} className="relative block aspect-[350/270] overflow-hidden bg-neutral-100 dark:aspect-square dark:rounded-xl">
						<NewsImage image={items[0].image} sizes="100vw" />
						{items[0].format === "reel" ? <PlayBadge label={labels.reel} /> : null}
					</SiteLink>
					{card.showCategory && items[0].kicker ? <p className="font-[family-name:var(--font-space-grotesk)] text-[10px]/[10px] font-bold uppercase text-[#c5111a] dark:text-[#ffee04]">{items[0].kicker}</p> : null}
					<h3 className="text-xl/[1.3] font-bold text-[#171717] dark:font-[family-name:var(--font-space-grotesk)] dark:text-[#f8f8f7]">
						<SiteLink href={items[0].url}>{items[0].title}</SiteLink>
					</h3>
					{card.showExcerpt && items[0].excerpt ? <p className="text-[13px]/[1.5] text-[#626262] dark:text-[#bdbdb8]">{items[0].excerpt}</p> : null}
					<SiteLink href={items[0].url} className="text-[13px]/[13px] font-semibold text-[#c5111a] dark:text-[#ffee04]">
						{labels.readMore}
					</SiteLink>
				</article>
				{notice ? <Notice notice={notice} /> : null}
			</div>
		</>
	);
}
