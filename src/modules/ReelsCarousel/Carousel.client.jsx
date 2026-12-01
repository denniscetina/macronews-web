"use client";

import Image from "next/image";
import { useState } from "react";
import { Splide, SplideSlide, SplideTrack } from "@splidejs/react-splide";
import SiteLink from "@/components/ui/SiteLink";
import { isToday, timeAgo } from "@/lib/relative-time";
import Gallery from "./Gallery.client";

/** Figma "Component: Arrow": 32px circle, 14x14 icon with a 4.08x8.17 chevron and a 1.17px white stroke. */
function Chevron({ direction }) {
	return (
		<svg viewBox="0 0 14 14" aria-hidden="true" className="size-3.5 fill-none stroke-current" strokeWidth="1.17">
			<path d={direction === "prev" ? "M8.75 2.92 4.67 7l4.08 4.08" : "M5.25 2.92 9.33 7l-4.08 4.08"} />
		</svg>
	);
}

/** 45 -> "0:45", 161 -> "2:41"; null when the reel has no known duration. */
function formatDuration(seconds) {
	if (!seconds) {
		return "";
	}
	return `${Math.floor(seconds / 60)}:${String(Math.round(seconds % 60)).padStart(2, "0")}`;
}

/**
 * Reel card (clicking it opens the Reel Mode gallery; Figma "Reel", 286x508.44 = 9:16, radius 16, #171717, two soft shadows): vertical poster under a black
 * gradient (from-black via-black/30 to-transparent), 16px inside. Top: category pill (Inter 700 9/13.5, black at 75% with
 * a 4px blur, radius full) and duration pill (red #C5111A, radius 4). Bottom, 4px apart: a 40px yellow play button, the
 * title (Inter 700 14/20, white) and the date (10/15, #A3A3A3): "Hoy" when it was published today, else "Hace N ...". The
 * duration and the date use Space Grotesk in the design, a font the project does not load: Inter is used (pending with design).
 */
function ReelCard({ item, onOpen, labels, newsLabels, lang }) {
	const duration = formatDuration(item.video.duration);
	const ago = isToday(item.publishedAt) ? labels.today : timeAgo(item.publishedAt, newsLabels.ago, lang);
	return (
		<SiteLink
			href={item.url}
			aria-label={labels.card.replace("{title}", item.title)}
			onClick={(event) => {
				// A plain click opens the Reel Mode; modified clicks keep the link behavior.
				if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
					return;
				}
				event.preventDefault();
				onOpen();
			}}
			className="group relative isolate block aspect-[286/508.44] overflow-hidden rounded-2xl bg-[#171717] shadow-[0_4px_6px_-4px_rgb(0_0_0/0.1),0_10px_15px_-3px_rgb(0_0_0/0.1)]"
		>
			<Image
				src={item.poster.url}
				alt=""
				fill
				sizes="(min-width: 1280px) 286px, (min-width: 768px) 33vw, 70vw"
				className="object-cover transition duration-300 ease-out group-hover:scale-105"
			/>
			<div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
			<div className="absolute inset-0 flex flex-col justify-between p-4">
				<div className="flex items-start justify-between gap-2">
					{item.kicker ? (
						<span className="rounded-full bg-black/75 px-2 py-0.5 text-[9px]/[13.5px] font-bold uppercase text-white backdrop-blur-[4px]">{item.kicker}</span>
					) : (
						<span />
					)}
					{duration ? <span className="rounded bg-primary px-1.5 py-0.5 text-[9px]/[13.5px] font-bold text-white">{duration}</span> : null}
				</div>
				<div className="flex flex-col gap-1">
					<span className="flex size-10 items-center justify-center rounded-full bg-accent text-black" aria-hidden="true">
						<svg viewBox="0 0 24 24" className="size-6 fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
							<path d="M7 4.5 19 12 7 19.5z" />
						</svg>
					</span>
					<h3 className="pt-1 text-sm/5 font-bold text-white">{item.title}</h3>
					{ago ? <p className="text-[10px]/[15px] text-gray">{ago}</p> : null}
				</div>
			</div>
		</SiteLink>
	);
}

/**
 * Mobile reel (Figma "Editorial móvil" > Reel, 350 wide, 12px between parts): 350x360 cover (poster under a black 0 -> 80 %
 * gradient, 12px inside) with the 36px yellow play button (#FFEE04, #171717 triangle) on the left and the duration on the
 * right (Space Grotesk 400 11, #F8F8F7), then the category (Space Grotesk 700 10, #FFEE04), the title (Work Sans 700 20/130 %,
 * #F8F8F7) and the date (Work Sans 400 11/150 %, #BDBDB8). Clicking it opens the Reel Mode like the desktop card.
 * Dark ("Revista nocturna móvil" > Reels grid): two columns 16px apart (28px between rows), 167x262 cover with radius 12 and a 16px title.
 */
function MobileReel({ item, onOpen, labels, newsLabels, lang }) {
	const duration = formatDuration(item.video.duration);
	const ago = isToday(item.publishedAt) ? labels.today : timeAgo(item.publishedAt, newsLabels.ago, lang);
	return (
		<li className="min-w-0">
			<SiteLink
				href={item.url}
				aria-label={labels.card.replace("{title}", item.title)}
				onClick={(event) => {
					if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
						return;
					}
					event.preventDefault();
					onOpen();
				}}
				className="flex flex-col gap-3"
			>
				<span className="relative isolate flex h-[360px] items-end justify-between overflow-hidden bg-[#171717] p-3 dark:h-[262px] dark:rounded-xl">
					<Image src={item.poster.url} alt="" fill sizes="100vw" className="object-cover" />
					<span aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-black/0 to-black/80" />
					<span aria-hidden="true" className="relative flex size-9 items-center justify-center rounded-full bg-[#ffee04] text-[#171717]">
						<svg viewBox="0 0 24 24" className="size-5 fill-none stroke-current" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
							<path d="M7 4.5 19 12 7 19.5z" />
						</svg>
					</span>
					{duration ? <span className="relative font-[family-name:var(--font-space-grotesk)] text-[11px]/[11px] text-[#f8f8f7]">{duration}</span> : null}
				</span>
				{item.kicker ? <span className="font-[family-name:var(--font-space-grotesk)] text-[10px]/[10px] font-bold uppercase text-[#ffee04]">{item.kicker}</span> : null}
				<span className="font-[family-name:var(--font-work-sans)] text-xl/[1.3] font-bold text-[#f8f8f7] dark:text-base/[1.3]">{item.title}</span>
				{ago ? <span className="font-[family-name:var(--font-work-sans)] text-[11px]/[1.5] text-[#bdbdb8]">{ago}</span> : null}
			</SiteLink>
		</li>
	);
}

/**
 * Splide carousel of reel cards: `slidesPerView.desktop` columns from 1280px (4 in the design, 24px apart), 3 and 2 on
 * the way down, `slidesPerView.mobile` (decimals show a piece of the next card) under 768px.
 */
export default function Carousel({ items, slidesPerView, navigation, feed, settings, labels, newsLabels, carouselLabels, lang }) {
	const [opened, setOpened] = useState(null);
	const many = items.length > 1;
	const mobileWidth = `${(100 / slidesPerView.mobile).toFixed(2)}%`;
	return (
		<>
		<ul className="flex flex-col gap-8 md:hidden max-md:dark:grid max-md:dark:grid-cols-2 max-md:dark:gap-x-4 max-md:dark:gap-y-7" aria-label={labels.list}>
			{items.map((item, index) => (
				<MobileReel key={item.id} item={item} onOpen={() => setOpened(index)} labels={labels} newsLabels={newsLabels} lang={lang} />
			))}
		</ul>
		<Splide
			hasTrack={false}
			className="news-splide max-md:hidden"
			options={{
				type: "slide",
				perPage: slidesPerView.desktop,
				gap: "1.5rem",
				arrows: navigation.showArrows && many,
				pagination: navigation.showPagination && many,
				speed: 500,
				label: labels.list,
				reducedMotion: { speed: 0, rewindSpeed: 0, autoplay: "pause" },
				breakpoints: {
					1279: { perPage: Math.min(3, slidesPerView.desktop) },
					1023: { perPage: Math.min(2, slidesPerView.desktop) },
					767: { perPage: 1, fixedWidth: mobileWidth, gap: "1rem" },
				},
				i18n: {
					prev: carouselLabels.previous,
					next: carouselLabels.next,
					first: carouselLabels.first,
					last: carouselLabels.last,
					slideX: carouselLabels.goTo.replace("{n}", "%s"),
					pageX: carouselLabels.goTo.replace("{n}", "%s"),
					slideLabel: carouselLabels.slideLabel,
				},
			}}
		>
			<div className="relative">
				<SplideTrack>
					{items.map((item, index) => (
						<SplideSlide key={item.id}>
							<ReelCard item={item} onOpen={() => setOpened(index)} labels={labels} newsLabels={newsLabels} lang={lang} />
						</SplideSlide>
					))}
				</SplideTrack>
				{navigation.showArrows && many ? (
					<div className="splide__arrows">
						<button type="button" className="splide__arrow splide__arrow--prev">
							<Chevron direction="prev" />
						</button>
						<button type="button" className="splide__arrow splide__arrow--next">
							<Chevron direction="next" />
						</button>
					</div>
				) : null}
			</div>
		</Splide>
		{opened !== null ? (
				<Gallery
					items={items}
					startIndex={opened}
					feed={feed}
					settings={settings}
					labels={labels}
					newsLabels={newsLabels}
					carouselLabels={carouselLabels}
					lang={lang}
					onClose={() => setOpened(null)}
				/>
			) : null}
		</>
	);
}
