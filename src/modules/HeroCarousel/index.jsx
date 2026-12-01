import Image from "next/image";
import SectionFrame from "@/components/ui/SectionFrame";
import { getDictionary } from "@/i18n";
import Slides from "./Slides.client";

// Own spacing when the editor leaves a side on "default" (Figma: the hero breathes vertically, the container handles the sides).
const DEFAULTS = {
	padding: {
		// Figma hero section: 160px above (the overlay header lives in it), 32px below. See `.site-header` in globals.css.
		desktop: { top: "10rem", right: "0", bottom: "2rem", left: "0" },
		// Figma "Editorial móvil" > Lead story: 20px all around; the header is in the flow, not over the hero.
		mobile: { top: "1.25rem", right: "0", bottom: "1.25rem", left: "0" },
	},
};

/** Full-bleed background image (desktop and mobile variants; mobile falls back to desktop). */
function BackgroundImage({ image }) {
	const desktop = image.desktop;
	const mobile = image.mobile ?? desktop;
	if (!desktop) {
		return null;
	}
	// Under 768px the hero is white (Figma "Editorial móvil"): no background image.
	return (
		<div aria-hidden="true" className="absolute inset-0 max-md:hidden">
			{mobile ? <Image src={mobile.url} alt="" fill sizes="100vw" className="object-cover md:hidden" /> : null}
			<Image src={desktop.url} alt="" fill sizes="100vw" className="hidden object-cover md:block" />
		</div>
	);
}

/**
 * Main banner: carousel of slides (news or custom, the CMS resolves them) on a brand-colored background.
 * @param {{ data: ReturnType<typeof import("@/server/cms/mappers/sections").mapSections>[number]["data"], lang: string }} props
 */
export default async function HeroCarousel({ data, lang }) {
	if (data.slides.length === 0) {
		return null;
	}
	const { modules } = await getDictionary(lang);
	const dark = data.theme === "dark";
	return (
		<SectionFrame
			spacing={data.spacing}
			defaults={DEFAULTS}
			backgroundColor={data.background.color}
			theme={data.theme}
			data-header-overlay=""
			className={`relative overflow-hidden max-md:bg-white! max-md:text-macro-black max-md:dark:bg-[#090909]! max-md:dark:text-macro-white ${dark ? "bg-primary text-white" : "bg-white text-ink"}`}
		>
			<BackgroundImage image={data.background.image} />
			<div className="relative mx-auto w-full max-w-7xl px-5 sm:px-4 md:px-12">
				<Slides slides={data.slides} dark={dark} navigation={data.navigation} playback={data.playback} labels={modules.carousel} />
			</div>
		</SectionFrame>
	);
}
