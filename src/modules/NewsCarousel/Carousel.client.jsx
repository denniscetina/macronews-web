"use client";

import { Splide, SplideSlide, SplideTrack } from "@splidejs/react-splide";
import { CategoryCard, CompactCard, StoryCard } from "./Cards";

/** Figma "Component: Arrow": 32px circle, 14x14 icon with a 4.08x8.17 chevron and a 1.17px white stroke. */
function Chevron({ direction }) {
	return (
		<svg viewBox="0 0 14 14" aria-hidden="true" className="size-3.5 fill-none stroke-current" strokeWidth="1.17">
			<path d={direction === "prev" ? "M8.75 2.92 4.67 7l4.08 4.08" : "M5.25 2.92 9.33 7l-4.08 4.08"} />
		</svg>
	);
}

/**
 * Carousel of the `compact` and `cards` variants (Splide). `slidesPerView.desktop` columns from 1280px, 3 and 2 on the
 * way down, and `slidesPerView.mobile` (decimals show a piece of the next slide) under 768px. Gap 24px as in Figma.
 */
export default function Carousel({ items, variant, slidesPerView, navigation, playback, labels, carouselLabels, card, lang, category = false, className = "" }) {
	const many = items.length > 1;
	const mobileWidth = `${(100 / slidesPerView.mobile).toFixed(2)}%`;
	return (
		<Splide
			hasTrack={false}
			className={`news-splide ${className}`}
			options={{
				type: "slide",
				perPage: slidesPerView.desktop,
				gap: "1.5rem",
				arrows: navigation.showArrows && many,
				pagination: navigation.showPagination && many,
				drag: playback.touchEnabled,
				autoplay: playback.autoplay && many,
				interval: playback.autoplayInterval,
				pauseOnHover: playback.pauseOnHover,
				pauseOnFocus: true,
				speed: 500,
				label: carouselLabels.region,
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
					{items.map((item) => (
						<SplideSlide key={item.id}>{variant === "cards" ? category ? <CategoryCard item={item} card={card} lang={lang} labels={labels} /> : <StoryCard item={item} card={card} labels={labels} lang={lang} /> : <CompactCard item={item} card={card} labels={labels} lang={lang} />}</SplideSlide>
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
	);
}
