import Link from "next/link";
import { localizePath } from "@/i18n";
import Logo from "./Logo";
import DesktopMenu from "./DesktopMenu.client";
import HeaderShell from "./HeaderShell.client";
import FullMenu from "./FullMenu.client";

/**
 * Header with two looks (Figma Header, Mode=Overlay | Sticky): transparent over a hero at the top of the page
 * (105px, big logo) and red and 79px once the page is scrolled. The transparent one only applies when the page starts
 * with a section that marks itself with `data-header-overlay` (the hero); any other page starts red. The styles are
 * `.site-header*` in globals.css. A 0-high sticky wrapper keeps the header out of the flow, so the hero slides under it.
 * The hamburger opens the full menu (`FullMenu`): all the main menu items and the regions.
 * @param {{ lang: string, name: string, logo: any, logoOnDark: any, menu: any[], regions: any[], dictionary: any }} props
 */
/** Items of the main menu the header shows; the rest are only in the full menu (meeting 2026-11-23: six in the header). */
const HEADER_ITEMS = 6;

export default function Header({ lang, name, logo, logoOnDark, menu, regions, dictionary }) {
	const { layout, modules } = dictionary;
	return (
		<div className="sticky top-0 z-40 h-0">
			<HeaderShell className="site-header absolute inset-x-0 top-0">
				<div className="container-site site-header-bar flex items-center justify-between gap-6">
					<Logo lang={lang} name={name} logo={logo} logoOnDark={logoOnDark} className="site-logo" />
					<div className="flex items-center gap-4 sm:gap-8">
						<DesktopMenu items={menu.slice(0, HEADER_ITEMS)} label={layout.mainNav} lang={lang} agoLabels={modules.news.ago} megaLabels={layout.mega} />
						{/* Figma: 24px magnifier (also on mobile, next to the menu button), click -> "Búsqueda Inicial". The search page does not exist yet (README, Próximo). */}
						<Link href={localizePath(lang, "/buscar")} aria-label={layout.search} className="text-surface hover:text-white">
							<svg viewBox="0 0 24 24" aria-hidden="true" className="size-6 fill-none stroke-current stroke-[1.5]">
								<circle cx="11" cy="11" r="7" />
								<path d="m20 20-4-4" strokeLinecap="round" />
							</svg>
						</Link>
						<FullMenu sections={menu} regions={regions} labels={{ open: layout.openMenu, close: layout.closeMenu, nav: layout.mainNav, sections: layout.menuSections, regions: layout.menuRegions }} />
					</div>
				</div>
			</HeaderShell>
		</div>
	);
}
