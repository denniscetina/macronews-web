import SiteLink from "@/components/ui/SiteLink";
import { HEADER_ITEMS } from "./constants";

/**
 * Mobile navigation under the header (Figma "Editorial móvil" > Section navigation): the first six items of the main menu in a
 * 3-column grid, 16/20 padding, 12px gaps, 1px #DDDDDA line below; Space Grotesk 700 11px, uppercase. Under 768px only: from there the
 * header carries the menu.
 */
export default function NavGrid({ items, label }) {
	const visible = items.slice(0, HEADER_ITEMS);
	if (visible.length === 0) {
		return null;
	}
	return (
		<nav aria-label={label} className="border-b border-[#ddddda] bg-white px-5 py-4 md:hidden dark:border-[#383835] dark:bg-[#090909]">
			<ul className="grid grid-cols-3 gap-3">
				{visible.map((item, index) => (
					<li key={item.id ?? index}>
						<SiteLink
							href={item.href}
							external={item.external}
							target={item.target ?? undefined}
							className="block font-[family-name:var(--font-space-grotesk)] text-[11px]/[14px] font-bold uppercase text-macro-black dark:text-[#f8f8f7]"
						>
							{item.label}
						</SiteLink>
					</li>
				))}
			</ul>
		</nav>
	);
}
