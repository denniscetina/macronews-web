import AdSlot from "@/components/ui/AdSlot";
import EmptyState from "@/components/ui/EmptyState";
import Topics from "./Topics";
import SectionFrame from "@/components/ui/SectionFrame";
import SectionHeading from "@/components/ui/SectionHeading";
import { getDictionary } from "@/i18n";
import { DarkCompact, DarkSplit, MobileArticle } from "./Cards";
import Carousel from "./Carousel.client";
import List from "./List.client";

// Figma "Section - ...": 32px above and 48px below the content, white; the content box is 1360px with 24px sides.
const DEFAULTS = {
	padding: {
		desktop: { top: "2rem", right: "0", bottom: "3rem", left: "0" },
		// Figma "Editorial móvil" > News section: 36px above, 24px below, 20px at the sides, 24px between pieces.
		mobile: { top: "2.25rem", right: "0", bottom: "1.5rem", left: "0" },
	},
};
// Figma "Section\AHORA CERCA DE TI" (the `list` variant): 1px #E5E5E5 line above and below, 64px above, 128px below and
// 32px at the sides, a container of up to 1280px with 48px between the title and the two columns.
const LIST_DEFAULTS = {
	padding: {
		desktop: { top: "4rem", right: "2rem", bottom: "8rem", left: "2rem" },
		// Figma "Editorial móvil" > Noticias cerca de ti: 40px above and below, 20px at the sides.
		mobile: { top: "2.5rem", right: "0", bottom: "2.5rem", left: "0" },
	},
};

// Figma `Category Page > Section: Lo más destacado {Category}` (the `cards` carousel of a section page): #FAFAFA band, 32px
// above, 72px below and 80px at the sides around a 1120px content with 4 cards.
const CATEGORY_DEFAULTS = {
	padding: {
		desktop: { top: "2rem", right: "0", bottom: "4.5rem", left: "0" },
		mobile: { top: "1.5rem", right: "0", bottom: "2rem", left: "0" },
	},
};

/**
 * News by category, tag, date or location in three presentations (`layoutVariant`): `compact` and `cards` are
 * Splide carousels, `list` is a titles list with a featured news. The CMS resolves the news (`items`); only
 * the `nearby` query is resolved by the reader's location at run time. The `cards` carousel of a section page (not the
 * home) has its own card (pill, title, date) and follows the CMS `card` options (category, excerpt, meta); on the home
 * it keeps the Figma home card (author and reading time).
 * @param {{ context?: { isHome: boolean }, data: ReturnType<typeof import("@/server/cms/mappers/sections").mapSections>[number]["data"], lang: string }} props
 */
export default async function NewsCarousel({ data, lang, context }) {
	const { modules } = await getDictionary(lang);
	const dark = data.theme === "dark";
	const isList = data.layoutVariant === "list";
	const category = data.layoutVariant === "cards" && context?.isHome === false;
	// No news: the section keeps its frame and heading and shows the "no news" placeholder (the list variant asks the CMS at run time
	// and shows it itself).
	const empty = !isList && data.items.length === 0;
	// A list with excerpts ("Lo más leído") keeps one kind of row in dark mode; the others use the feature + pair + rows layout (Figma oscuro).
	const rich = data.card.showExcerpt;
	return (
		<SectionFrame
			spacing={data.spacing}
			defaults={isList ? LIST_DEFAULTS : category ? CATEGORY_DEFAULTS : DEFAULTS}
			backgroundColor={data.backgroundColor}
			theme={data.theme}
			className={`${dark ? "bg-ink text-white" : "bg-white text-ink"} ${isList ? "max-md:dark:bg-[#171717]!" : "max-md:dark:bg-[#090909]!"} ${isList ? `md:border-y ${dark ? "border-white/15" : "border-[#e5e5e5] max-md:bg-[#f7f7f5]"}` : ""}`}
		>
			<div className={isList ? "mx-auto w-full max-w-[1280px] px-5 md:px-0" : category ? "mx-auto w-full max-w-[1280px] px-4 md:px-20" : "mx-auto w-full max-w-[1360px] px-5 md:px-6"}>
				<div className={`${isList ? "mb-8 max-md:mb-6 md:mb-12" : "mb-8 max-md:mb-6"} grid items-end gap-4 md:border-b md:border-neutral-200 md:pb-4 md:grid-cols-2 md:gap-1 max-md:gap-6`}>
					<SectionHeading heading={data.heading} dark={dark} editorial={!category} />
					{data.ads ? <AdSlot ads={data.ads} lang={lang} label={modules.news.adLabel} only="desktop" className="w-full justify-self-end" /> : null}
					{data.ads ? <AdSlot ads={data.ads} lang={lang} label={modules.news.adLabel} only="mobile" /> : null}
				</div>
				{data.topics.length > 0 && !data.nearby ? <Topics topics={data.topics} label={modules.news.topics} dark={dark} /> : null}
				{empty ? (
					<EmptyState title={modules.emptyState.news.title} text={modules.emptyState.news.text} dark={dark} />
				) : isList ? (
					<List items={data.items} nearby={data.nearby} notice={data.notice} playback={data.playback} card={data.card} labels={modules.news} emptyState={modules.emptyState.news} lang={lang} />
				) : (
					<>
					{!category ? (
						<>
							<div className={`flex flex-col gap-6 md:hidden ${rich ? "max-md:dark:gap-2" : "max-md:dark:hidden"}`}>
								{data.items.map((item) => (
									<MobileArticle key={item.id} item={item} card={data.card} labels={modules.news} lang={lang} />
								))}
							</div>
							{/* Dark (Figma "Revista nocturna móvil" > Feature and compact grid, 24px apart): the first news as a feature, the next two side by
							    side (compact) and the rest as rows with the photo on the left (split). */}
							<div className={`hidden flex-col gap-6 ${rich ? "" : "max-md:dark:flex"}`}>
								<MobileArticle item={data.items[0]} card={data.card} labels={modules.news} lang={lang} />
								{data.items.length > 1 ? (
									<div className="grid grid-cols-2 gap-4">
										{data.items.slice(1, 3).map((item) => (
											<DarkCompact key={item.id} item={item} card={data.card} labels={modules.news} />
										))}
									</div>
								) : null}
								{data.items.length > 3 ? (
									<div>
										{data.items.slice(3).map((item) => (
											<DarkSplit key={item.id} item={item} card={data.card} labels={modules.news} />
										))}
									</div>
								) : null}
							</div>
						</>
					) : null}
					<Carousel
						items={data.items}
						variant={data.layoutVariant}
						slidesPerView={data.slidesPerView}
						navigation={data.navigation}
						playback={data.playback}
						labels={modules.news}
						carouselLabels={modules.carousel}
						card={data.card}
						lang={lang}
						category={category}
						className={category ? "" : "max-md:hidden"}
					/>
					</>
				)}
			</div>
		</SectionFrame>
	);
}
