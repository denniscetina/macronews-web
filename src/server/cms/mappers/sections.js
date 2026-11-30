/**
 * Maps the page `sections` of the CMS (`{ type, data }`, contracts in macropress-core `.docs/Components`)
 * to the models of the section components. Components never read the raw payload.
 * Sections the editor switched off (`{ enabled: false }`) are dropped here.
 */
import { tokenSlug } from "@/lib/design-tokens";
import { decodeEntities } from "@/lib/text";
import { mapImage } from "./media";
import { resolveHref } from "./links";

// Plain-text fields of the CMS arrive with HTML entities (`&#8220;`): decoded once, here.
const text = (value) => (typeof value === "string" ? decodeEntities(value).trim() : "");
const asObject = (value) => (value && typeof value === "object" && !Array.isArray(value) ? value : {});
const asArray = (value) => (Array.isArray(value) ? value : []);
const bool = (value, fallback) => (typeof value === "boolean" ? value : fallback);
const number = (value, fallback) => (Number.isFinite(Number(value)) && value !== null && value !== "" ? Number(value) : fallback);
const oneOf = (value, allowed, fallback) => (allowed.includes(value) ? value : fallback);

const SIDES = ["top", "right", "bottom", "left"];

/** Color slugs reach the components already normalized ("--macro-red" -> "macro-red"), "" when empty. */
const colorSlug = (value) => tokenSlug(value);

/**
 * `{ url, title, target }` of an ACF link -> `{ href, external, label, target }`, null when the editor left it empty.
 * A button with text but a placeholder URL ("#") still shows: the editor already wrote the button, only the link is pending.
 */
function mapCta(raw) {
	const cta = asObject(raw);
	const label = text(cta.title);
	const { href, external } = resolveHref(cta.url);
	if (!href && !label) {
		return null;
	}
	return { href: href ?? "#", external, label, target: text(cta.target) || null };
}

function mapImagePair(raw) {
	const pair = asObject(raw);
	return { desktop: mapImage(pair.desktop), mobile: mapImage(pair.mobile) };
}

/** Margin/padding per side and device; each side is "default", "none" or a `spacingSystem` slug. */
export function mapSpacing(raw) {
	const spacing = asObject(raw);
	const device = (box) =>
		Object.fromEntries(SIDES.map((side) => [side, text(box?.[side]) || "default"]));
	const kind = (value) => ({ desktop: device(asObject(value).desktop), mobile: device(asObject(value).mobile) });
	return { margin: kind(spacing.margin), padding: kind(spacing.padding) };
}

function mapHeroCarousel(data) {
	const background = asObject(data.background);
	return {
		slides: asArray(data.slides).map((slide) => ({
			kicker: text(slide?.kicker),
			title: text(slide?.title),
			description: text(slide?.description),
			cta: mapCta(slide?.cta),
			image: mapImagePair(slide?.image),
		})),
		theme: oneOf(data.theme, ["dark", "light"], "dark"),
		background: { color: colorSlug(background.color), image: mapImagePair(background.image) },
		navigation: {
			showArrows: bool(data.navigation?.showArrows, true),
			showPagination: bool(data.navigation?.showPagination, true),
		},
		playback: {
			touchEnabled: bool(data.playback?.touchEnabled, true),
			autoplay: bool(data.playback?.autoplay, true),
			autoplayInterval: Math.max(1000, number(data.playback?.autoplayInterval, 5000)),
		},
		spacing: mapSpacing(data.spacing),
	};
}

function mapMarquee(data) {
	const animation = asObject(data.animation);
	return {
		items: asArray(data.items)
			.map((item) => ({ text: text(item?.text), cta: mapCta(item?.cta) }))
			.filter((item) => item.text),
		// The CMS does not filter by date (the page is cached): the component evaluates it.
		schedule: { startAt: text(data.schedule?.startAt) || null, endAt: text(data.schedule?.endAt) || null },
		backgroundColor: colorSlug(data.backgroundColor),
		theme: oneOf(data.theme, ["dark", "light"], "dark"),
		fontWeight: oneOf(data.fontWeight, ["bold", "regular", "light"], "regular"),
		buttonVariant: oneOf(data.buttonVariant, ["default", "primary", "secondary", "outline", "link"], "default"),
		animation: {
			transition: oneOf(animation.transition, ["slide_horizontal", "slide_vertical", "marquee"], "slide_horizontal"),
			interval: Math.max(1000, number(animation.interval, 5000)),
			speed: Math.max(1, number(animation.speed, 60)),
			pauseOnHover: bool(animation.pauseOnHover, true),
		},
		spacing: mapSpacing(data.spacing),
	};
}

/** `heading` of SectionHeading (text, optional second part in another color, subtitle), null when empty. */
function mapHeading(raw) {
	const heading = asObject(raw);
	const mapped = {
		eyebrow: text(heading.eyebrow),
		text: text(heading.text),
		secondaryText: text(heading.secondaryText),
		level: oneOf(heading.level, ["h1", "h2", "h3", "h4", "h5", "h6"], "h2"),
		subtitle: text(heading.subtitle),
		color: colorSlug(heading.color),
		secondaryColor: colorSlug(heading.secondaryColor),
	};
	return mapped.eyebrow || mapped.text || mapped.secondaryText || mapped.subtitle ? mapped : null;
}

/**
 * A news item of NewsCarousel / the nearby endpoint. `image` is null for posts without a featured image.
 * @param {any} raw
 */
export function mapNewsItem(raw) {
	const item = asObject(raw);
	return {
		id: number(item.id, 0),
		url: text(item.url) || "#",
		kicker: text(item.kicker),
		title: text(item.title),
		excerpt: text(item.excerpt),
		image: mapImage(item.image),
		location: text(item.location),
		author: text(item.author),
		readingTime: number(item.readingTime, 0),
		publishedAt: text(item.publishedAt) || null,
		// `reel` for a news that is a video reel: listings and carousels mark it so it is not taken for a text news.
		format: item.format === "reel" ? "reel" : "standard",
	};
}

/** Topic of a carousel: a tag of its news with the link to the tag archive. */
function mapTopic(raw) {
	const topic = asObject(raw);
	const { href } = resolveHref(topic.url);
	return { id: number(topic.id, 0), name: text(topic.name), url: href, count: number(topic.count, 0) };
}

/** @param {unknown} raw `topics` of a carousel or of `/news/nearby` (`null` or a list) */
export const mapTopics = (raw) => asArray(raw).map(mapTopic).filter((topic) => topic.name && topic.url);

/** `meta` values of the CMS (`reading_time` in snake case) as the keys the cards use. */
const CARD_META = { location: "location", author: "author", date: "date", reading_time: "readingTime", readingTime: "readingTime" };

/** The metadata keys of a news card (`card.meta`, `RelatedPost.meta`) as the cards use them. */
export const mapCardMeta = (raw) => asArray(raw).map((key) => CARD_META[key]).filter(Boolean);

/** `card` of NewsCarousel and BlogListing: what each news card shows (category, excerpt, up to two metadata). */
function mapCard(raw) {
	const card = asObject(raw);
	return {
		showCategory: bool(card.showCategory, true),
		showExcerpt: bool(card.showExcerpt, true),
		meta: mapCardMeta(card.meta),
	};
}

function mapNewsCarousel(data) {
	const notice = asObject(data.notice);
	const nearby = asObject(data.nearby);
	const params = asObject(nearby.params);
	return {
		heading: mapHeading(data.heading),
		items: asArray(data.items).map(mapNewsItem).filter((item) => item.title),
		// Items of the reader's location are asked at run time (see `/api/news/nearby`); only the query is kept.
		nearby: nearby.endpoint
			? {
					selectionCriteria: oneOf(params.selectionCriteria, ["latest", "featured", "random"], "latest"),
					postsLimit: Math.min(20, Math.max(1, number(params.postsLimit, 8))),
					categories: asArray(params.categories).map(Number).filter(Number.isInteger),
					tags: asArray(params.tags).map(Number).filter(Number.isInteger),
					dateRange: text(params.dateRange) || null,
					lang: text(params.lang) || null,
					// With topics on, `/news/nearby` also answers the topics of the reader's news.
					topics: params.topics === true,
					topicsLimit: Math.min(10, Math.max(1, number(params.topicsLimit, 6))),
				}
			: null,
		notice: text(notice.message)
			? {
					icon: oneOf(notice.icon, ["alert", "info", "megaphone", "mail"], "alert"),
					title: text(notice.title),
					message: text(notice.message),
					cta: mapCta(notice.cta),
				}
			: null,
		backgroundColor: colorSlug(data.backgroundColor),
		theme: oneOf(data.theme, ["dark", "light"], "dark"),
		buttonVariant: oneOf(data.buttonVariant, ["default", "primary", "secondary", "outline", "link"], "default"),
		slidesPerView: {
			desktop: Math.min(6, Math.max(1, number(data.slidesPerView?.desktop, 4))),
			mobile: Math.min(3, Math.max(1, number(data.slidesPerView?.mobile, 1.2))),
		},
		navigation: {
			showArrows: bool(data.navigation?.showArrows, true),
			showPagination: bool(data.navigation?.showPagination, false),
		},
		playback: {
			touchEnabled: bool(data.playback?.touchEnabled, true),
			autoplay: bool(data.playback?.autoplay, false),
			autoplayInterval: Math.max(1000, number(data.playback?.autoplayInterval, 5000)),
			pauseOnHover: bool(data.playback?.pauseOnHover, true),
		},
		// What each news card shows. Only the `cards` carousel of the section pages follows it for now (see NewsCarousel).
		card: mapCard(data.card),
		topics: mapTopics(data.topics),
		layoutVariant: oneOf(data.layoutVariant, ["compact", "cards", "list"], "compact"),
		showAds: bool(data.showAds, false),
		ads: bool(data.showAds, false) ? mapAdSlot(data.ads) : null,
		spacing: mapSpacing(data.spacing),
	};
}

function mapCategory(raw) {
	const category = asObject(raw);
	const { href } = resolveHref(category.url);
	return {
		id: number(category.id, 0),
		name: text(category.name),
		slug: text(category.slug),
		url: href,
		count: number(category.count, 0),
		posts: asArray(category.posts).map(mapNewsItem).filter((item) => item.title),
	};
}

function mapCategoriesBlock(data) {
	return {
		heading: mapHeading(data.heading),
		categories: asArray(data.categories).map(mapCategory).filter((category) => category.name),
		// `null` in the CMS: no "Ver todo" button.
		viewAllLabel: text(data.viewAllLabel),
		showNumbering: bool(data.showNumbering, false),
		showPosts: bool(data.showPosts, true),
		backgroundColor: colorSlug(data.backgroundColor),
		theme: oneOf(data.theme, ["dark", "light"], "dark"),
		navigation: {
			showArrows: bool(data.navigation?.showArrows, true),
			showPagination: bool(data.navigation?.showPagination, false),
		},
		playback: {
			touchEnabled: bool(data.playback?.touchEnabled, true),
			autoplay: bool(data.playback?.autoplay, false),
			autoplayInterval: Math.max(1000, number(data.playback?.autoplayInterval, 5000)),
			pauseOnHover: bool(data.playback?.pauseOnHover, true),
		},
		layoutVariant: "list",
		spacing: mapSpacing(data.spacing),
	};
}

function mapItemCollection(data) {
	return {
		heading: mapHeading(data.heading),
		items: asArray(data.items)
			.map((item) => ({
				title: text(item?.title),
				level: oneOf(item?.level, ["h1", "h2", "h3", "h4", "h5", "h6"], "h3"),
				description: text(item?.description),
				cta: mapCta(item?.cta),
				image: mapImagePair(item?.image),
				isActive: item?.isActive === true,
			}))
			.filter((item) => item.title),
		showNumbering: bool(data.showNumbering, true),
		backgroundColor: colorSlug(data.backgroundColor),
		theme: oneOf(data.theme, ["dark", "light"], "light"),
		accentColor: colorSlug(data.accentColor),
		imagePosition: oneOf(data.imagePosition, ["left", "right"], "right"),
		layoutVariant: "list",
		spacing: mapSpacing(data.spacing),
	};
}

const HIGHLIGHT_ICONS = ["check", "lock", "shield", "users", "mail", "clock", "star"];

function mapSubscriptionForm(data) {
	const form = data.form && typeof data.form === "object" ? data.form : null;
	const background = asObject(data.background);
	return {
		heading: mapHeading(data.heading),
		description: text(data.description),
		// `null` while the CMS has no provider (phases I/II): the section then shows no form. Sending needs `endpoint` and `list`.
		form: form
			? {
					endpoint: text(form.endpoint) || null,
					list: text(form.list) || null,
					emailPlaceholder: text(form.emailPlaceholder),
					submitLabel: text(form.submitLabel),
					successMessage: text(form.successMessage),
					pendingMessage: text(form.pendingMessage),
				}
			: null,
		highlights: asArray(data.highlights)
			.map((item) => ({ icon: oneOf(item?.icon, HIGHLIGHT_ICONS, "check"), text: text(item?.text) }))
			.filter((item) => item.text)
			.slice(0, 4),
		theme: oneOf(data.theme, ["dark", "light"], "dark"),
		background: { color: colorSlug(background.color), image: mapImagePair(background.image) },
		buttonVariant: oneOf(data.buttonVariant, ["default", "primary", "secondary", "outline", "link"], "primary"),
		layoutVariant: "default",
		spacing: mapSpacing(data.spacing),
	};
}

/** `video` of a reel (same shape for every provider; `src` is null for YouTube/Vimeo, which come with `embedUrl`). */
function mapReelVideo(raw) {
	const video = asObject(raw);
	return {
		provider: oneOf(video.provider, ["upload", "youtube", "vimeo"], "upload"),
		src: text(video.src) || null,
		mimeType: text(video.mimeType) || null,
		embedUrl: text(video.embedUrl) || null,
		sourceUrl: text(video.sourceUrl) || null,
		externalId: text(video.externalId) || null,
		width: number(video.width, 0) || null,
		height: number(video.height, 0) || null,
		duration: number(video.duration, 0) || null,
	};
}

/** A reel of ReelsCarousel / `GET /reels`. `url` is the reel's own page (a news post with the video format). */
export function mapReelItem(raw) {
	const item = asObject(raw);
	const related = asObject(item.relatedPost);
	const { href } = resolveHref(item.url);
	return {
		id: number(item.id, 0),
		url: href ?? "#",
		kicker: text(item.kicker),
		title: text(item.title),
		caption: text(item.caption),
		poster: mapImage(item.poster),
		video: mapReelVideo(item.video),
		location: text(item.location),
		author: text(item.author),
		publishedAt: text(item.publishedAt) || null,
		relatedPost: text(related.title) ? { title: text(related.title), url: resolveHref(related.url).href ?? "#" } : null,
	};
}

function mapReelsCarousel(data) {
	const feed = data.feed && typeof data.feed === "object" ? data.feed : null;
	return {
		heading: mapHeading(data.heading),
		// A reel with no poster or no playable source is useless in a card: dropped here (the core already skips the ones with no video).
		items: asArray(data.items).map(mapReelItem).filter((item) => item.title && item.poster),
		// `null` when the editor turned "keep going with more reels" off: the Reel Mode then stops at the last one.
		feed: feed && text(feed.endpoint) ? { endpoint: text(feed.endpoint), params: asObject(feed.params) } : null,
		backgroundColor: colorSlug(data.backgroundColor),
		theme: oneOf(data.theme, ["dark", "light"], "dark"),
		slidesPerView: {
			desktop: Math.min(6, Math.max(1, number(data.slidesPerView?.desktop, 4))),
			mobile: Math.min(3, Math.max(1, number(data.slidesPerView?.mobile, 1.5))),
		},
		navigation: {
			showArrows: bool(data.navigation?.showArrows, true),
			showPagination: bool(data.navigation?.showPagination, false),
		},
		hoverPreview: bool(data.hoverPreview, false),
		showAds: bool(data.showAds, false),
		ads: bool(data.showAds, false) ? mapAdSlot(data.ads) : null,
		layoutVariant: "default",
		spacing: mapSpacing(data.spacing),
	};
}

/**
 * `media` of a story: an image or a video, framed `cover` (vertical, fills the screen) or `contain` (horizontal, centered
 * over a blurred copy of itself). YouTube/Vimeo reels arrive as images with their poster.
 */
function mapStoryMedia(raw) {
	const media = asObject(raw);
	return {
		type: oneOf(media.type, ["image", "video"], "image"),
		fit: oneOf(media.fit, ["cover", "contain"], "cover"),
		image: mapImage(media.image),
		video: media.video ? mapReelVideo(media.video) : null,
	};
}

function mapStory(raw) {
	const story = asObject(raw);
	return {
		id: number(story.id, 0),
		format: oneOf(story.format, ["standard", "reel"], "standard"),
		url: resolveHref(story.url).href ?? "#",
		title: text(story.title),
		excerpt: text(story.excerpt),
		kicker: text(story.kicker),
		publishedAt: text(story.publishedAt) || null,
		media: mapStoryMedia(story.media),
	};
}

/** A topic (tag) of the stories row, with its stories already loaded (oldest first, as the core sends them). */
function mapStoryTopic(raw) {
	const topic = asObject(raw);
	return {
		id: number(topic.id, 0),
		slug: text(topic.slug),
		name: text(topic.name),
		label: text(topic.label) || text(topic.name),
		initials: text(topic.initials),
		image: mapImage(topic.image),
		// Only one of the two carries a value (palette slug or a free hex); with both empty the primary color is used.
		color: colorSlug(topic.color),
		customColor: /^#[0-9a-f]{3,8}$/i.test(text(topic.customColor)) ? text(topic.customColor) : "",
		url: resolveHref(topic.url).href ?? "#",
		badge: oneOf(topic.badge, ["new", "popular", "live"], null),
		sponsored: topic.sponsored === true,
		latestStoryAt: text(topic.latestStoryAt) || null,
		stories: asArray(topic.stories).map(mapStory).filter((story) => story.id && story.title),
	};
}

function mapStoriesCarousel(data) {
	return {
		heading: mapHeading(data.heading),
		topics: asArray(data.topics).map(mapStoryTopic).filter((topic) => topic.name && topic.stories.length > 0),
		backgroundColor: colorSlug(data.backgroundColor),
		theme: oneOf(data.theme, ["dark", "light"], "light"),
		navigation: { showArrows: bool(data.navigation?.showArrows, true) },
		layoutVariant: "default",
		spacing: mapSpacing(data.spacing),
	};
}

const AD_FORMATS = ["horizontal_compact", "horizontal", "square", "vertical", "vertical_tall", "fullscreen"];

/**
 * `ads` of a component (core ad manager): what the space looks for, not which ad shows (the browser chooses with the
 * inventory, see `lib/ads/select.js`). `null` when the CMS sends none (`showAds` off).
 */
export function mapAdSlot(raw) {
	const ads = asObject(raw);
	const placement = text(ads.placement);
	if (!placement) {
		return null;
	}
	const formatList = (list) => asArray(list).filter((name) => AD_FORMATS.includes(name));
	const ids = (list) => asArray(list).map(Number).filter((id) => Number.isInteger(id) && id > 0);
	const mode = oneOf(ads.mode, ["random", "campaign", "manual"], "random");
	const filter = asObject(ads.targeting);
	const manual = asObject(ads.manual);
	const images = {};
	for (const [format, image] of Object.entries(asObject(manual.images))) {
		if (AD_FORMATS.includes(format) && text(image?.url) && Number(image?.width) > 0 && Number(image?.height) > 0) {
			images[format] = { url: text(image.url), width: Number(image.width), height: Number(image.height) };
		}
	}
	const { href, external } = resolveHref(manual.url);
	return {
		placement,
		formats: { desktop: formatList(asObject(ads.formats).desktop), mobile: formatList(asObject(ads.formats).mobile) },
		mode,
		campaignId: Number.isInteger(ads.campaignId) ? ads.campaignId : null,
		targeting: ads.targeting && typeof ads.targeting === "object" ? { categories: ids(filter.categories), locations: ids(filter.locations) } : null,
		manual: mode === "manual" && text(manual.id) && Object.keys(images).length > 0 ? { id: text(manual.id), alt: text(manual.alt), images, href, external, newTab: manual.newTab === true } : null,
	};
}

/** A story-like row of the BlogListing sidebar ("latest" / "most_read"): a small post without excerpt. */
function mapSidebarPost(raw) {
	const item = asObject(raw);
	return {
		id: number(item.id, 0),
		url: text(item.url) || "#",
		kicker: text(item.kicker),
		title: text(item.title),
		image: mapImage(item.image),
		publishedAt: text(item.publishedAt) || null,
	};
}

/**
 * Locations of the sidebar. The core sends a tree (a state brings its municipalities as `children`), the design draws one
 * flat level of chips: the tree is flattened depth-first (the parent, then its municipalities).
 */
function mapLocations(raw) {
	return asArray(raw).flatMap((entry) => {
		const item = asObject(entry);
		const name = text(item.name);
		const own = name ? [{ id: number(item.id, 0), name, url: resolveHref(item.url).href ?? "#", count: number(item.count, 0) }] : [];
		return [...own, ...mapLocations(item.children)];
	});
}

/** Sidebar block of BlogListing: `latest`, `most_read`, `locations` or `ad`; unknown types are dropped. */
function mapSidebarBlock(raw) {
	const block = asObject(raw);
	const title = text(block.title);
	if (block.type === "latest" || block.type === "most_read") {
		const items = asArray(block.items).map(mapSidebarPost).filter((item) => item.title);
		return items.length > 0 ? { type: block.type, title, items } : null;
	}
	if (block.type === "locations") {
		const items = mapLocations(block.items);
		return items.length > 0 ? { type: "locations", title, items } : null;
	}
	return block.type === "ad" ? { type: "ad", title, ads: mapAdSlot(block.ads) } : null;
}

/**
 * Posts list of a section page (CMS BlogListing, Figma `Category Page > Section\AHORA CERCA DE TI`). Not in the core docs
 * yet: built from the payload and the design. `pagination.initial` posts show first and "load more" reveals the rest of
 * `items` (the CMS sends more than `initial`); `pagination.total` and `filters` are kept but not used (no design).
 */
function mapBlogListing(data) {
	const pagination = asObject(data.pagination);
	return {
		heading: mapHeading(data.heading),
		items: asArray(data.items).map(mapNewsItem).filter((item) => item.title),
		pagination: { initial: Math.max(1, number(pagination.initial, 20)), total: Math.max(0, number(pagination.total, 0)) },
		filters: {
			categories: asArray(asObject(data.filters).categories)
				.map((category) => ({ id: number(category?.id, 0), name: text(category?.name), slug: text(category?.slug), count: number(category?.count, 0) }))
				.filter((category) => category.slug && category.name),
		},
		card: mapCard(data.card),
		showAds: bool(data.showAds, false),
		ads: bool(data.showAds, false) ? mapAdSlot(data.ads) : null,
		sidebar: asArray(asObject(data.sidebar).blocks).map(mapSidebarBlock).filter(Boolean),
		layoutVariant: "listing",
		spacing: mapSpacing(data.spacing),
	};
}

/**
 * Overlay of the Banner (core 1.0.0): `null` when it is off or there is no image (then the photo is shown as it is),
 * otherwise `{ color, opacity }` with `color` a palette slug (`null` = black) and `opacity` an integer percent, 0-90.
 */
function mapOverlay(raw) {
	const value = asObject(raw);
	const opacity = Number(value.opacity);
	if (!Number.isFinite(opacity) || opacity <= 0) {
		return null;
	}
	return { color: colorSlug(value.color), opacity: Math.min(opacity, 90) / 100 };
}

/**
 * Hero of a section page (CMS Banner, Figma `Category Page > Hero`; core `.docs/Components/Banner` 1.0.0).
 * `description` stays as the CMS inline HTML (`p`, `strong`, `em`, `a`; the component sanitizes it).
 */
function mapBanner(data) {
	const background = asObject(data.background);
	return {
		heading: mapHeading(data.heading),
		description: text(data.description) || null,
		cta: data.cta ? mapCta(data.cta) : null,
		updatedAt: text(data.updatedAt) || null,
		background: { color: colorSlug(background.color), image: mapImagePair(background.image) },
		overlay: mapOverlay(data.overlay),
		theme: oneOf(data.theme, ["dark", "light"], "dark"),
		width: oneOf(data.width, ["full", "contained"], "full"),
		height: oneOf(data.height, ["compact", "tall", "screen"], "compact"),
		buttonVariant: oneOf(data.buttonVariant, ["default", "primary", "secondary", "outline", "link"], "default"),
		layoutVariant: "default",
		spacing: mapSpacing(data.spacing),
	};
}

/** `ad_section`: a section that is only an ad space (the grupo `ads` has no "Mostrar publicidad": it always shows ads). */
function mapAdSection(data) {
	return { ads: mapAdSlot(data.ads), backgroundColor: colorSlug(data.backgroundColor), layoutVariant: "default", spacing: mapSpacing(data.spacing) };
}

const MAPPERS = {
	AdSection: mapAdSection,
	Banner: mapBanner,
	BlogListing: mapBlogListing,
	HeroCarousel: mapHeroCarousel,
	Marquee: mapMarquee,
	NewsCarousel: mapNewsCarousel,
	CategoriesBlock: mapCategoriesBlock,
	ItemCollection: mapItemCollection,
	SubscriptionForm: mapSubscriptionForm,
	ReelsCarousel: mapReelsCarousel,
	StoriesCarousel: mapStoriesCarousel,
};

/**
 * @param {unknown} rawSections `page.sections`
 * @returns {Array<{ type: string, data: any }>} Types without a mapper keep their raw data (the registry skips them)
 */
export function mapSections(rawSections) {
	return asArray(rawSections).flatMap((section) => {
		const type = text(section?.type);
		const data = asObject(section?.data);
		if (!type || data.enabled === false) {
			return [];
		}
		const map = MAPPERS[type];
		return [{ type, data: map ? map(data) : data }];
	});
}
