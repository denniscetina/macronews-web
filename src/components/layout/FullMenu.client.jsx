"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import SiteLink from "@/components/ui/SiteLink";

function Arrow() {
	return (
		<svg viewBox="0 0 24 24" aria-hidden="true" className="size-6 shrink-0 fill-none stroke-current opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
			<path d="M5 12h14M13 6l6 6-6 6" />
		</svg>
	);
}

/**
 * Full menu (Figma `Full Menu - Default` and `Home - Menu Open`): a full screen layer with two tabs, SECCIONES and REGIONES, a
 * close button (tabs Inter 700 14/28, the inactive one at 70%; measured from the Figma properties) and one big list (Montserrat 900 capitals, -1px: 36/60 on desktop and 24/40 on mobile, 8px apart; #F8F8F7) where the hovered or focused item turns
 * yellow with an arrow. The same button (the 32px hamburger of the desktop header) opens it on every screen. SECCIONES are all the items of
 * the CMS main menu (the header only shows the first six) and REGIONES the secondary footer menu (the cities, Quintana Roo, México and
 * Internacional). The design has a photo of the section behind the list on some variants; there is no image per menu item in the CMS,
 * so each item uses the cover (first `Banner` background) of the page it links to (`services/menu-images.js`): on desktop it fades in
 * behind the list, fading out to the left, while the item is hovered or focused; an item whose page has no photo, and all of mobile, keep the
 * plain background ("Sin Image": burgundy gradient on desktop, solid burgundy on mobile). Closes with Escape, with the X and when the page
 * changes; it keeps the focus inside while it is open and gives it back to the button. It stays in the HTML (hidden) so its links can be crawled.
 * @param {{ sections: any[], regions: any[], labels: { open: string, close: string, nav: string, sections: string, regions: string } }} props
 */
export default function FullMenu({ sections, regions, labels }) {
	// The menu is "open" only on the page where it was opened, so navigating closes it.
	const pathname = usePathname();
	const [openAt, setOpenAt] = useState(null);
	const [tab, setTab] = useState("sections");
	// The item the reader points at or focuses: its page photo shows behind the list (desktop).
	const [active, setActive] = useState(null);
	const open = openAt === pathname;
	const dialog = useRef(null);
	const trigger = useRef(null);
	const closeButton = useRef(null);
	const tabs = [
		{ key: "sections", label: labels.sections, items: sections },
		{ key: "regions", label: labels.regions, items: regions },
	].filter((entry) => entry.items.length > 0);
	const current = tabs.find((entry) => entry.key === tab) ?? tabs[0];
	const activeIndex = active?.tab === current?.key ? active.index : null;

	useEffect(() => {
		if (!open) {
			return undefined;
		}
		const button = trigger.current;
		closeButton.current?.focus();
		const onKeyDown = (event) => {
			if (event.key === "Escape") {
				setOpenAt(null);
			} else if (event.key === "Tab" && dialog.current) {
				const focusable = [...dialog.current.querySelectorAll("a[href], button:not([disabled])")];
				const first = focusable[0];
				const last = focusable[focusable.length - 1];
				if (event.shiftKey && document.activeElement === first) {
					event.preventDefault();
					last?.focus();
				} else if (!event.shiftKey && document.activeElement === last) {
					event.preventDefault();
					first?.focus();
				}
			}
		};
		document.addEventListener("keydown", onKeyDown);
		// Mobile design (Figma "Home - Menu Open"): the black top bar stays above the panel, so show the top of the page while it is open.
		const savedY = window.matchMedia("(max-width: 1023px)").matches ? window.scrollY : null;
		if (savedY) {
			window.scrollTo({ top: 0, behavior: "instant" });
		}
		document.body.style.overflow = "hidden";
		return () => {
			document.removeEventListener("keydown", onKeyDown);
			document.body.style.overflow = "";
			if (savedY) {
				window.scrollTo({ top: savedY, behavior: "instant" });
			}
			button?.focus();
		};
	}, [open]);

	if (!current) {
		return null;
	}

	return (
		<div>
			<button
				ref={trigger}
				type="button"
				aria-expanded={open}
				aria-controls="full-menu"
				aria-label={labels.open}
				onClick={() => setOpenAt(pathname)}
				className="size-8 cursor-pointer text-surface hover:text-white relative block max-md:h-[18px] max-md:w-7 max-md:after:absolute max-md:after:-inset-2 max-md:after:content-['']"
			>
				<svg viewBox="0 0 32 32" aria-hidden="true" className="size-8 fill-none stroke-current stroke-[2] max-md:hidden">
					<path d="M3 9h26M11 16h18M3 23h26" strokeLinecap="round" />
				</svg>
				{/* Figma Home - Mobile: three 2px lines aligned right, 28 / 20 / 24px wide, 8px apart. */}
				<span aria-hidden="true" className="hidden flex-col items-end gap-1.5 max-md:flex">
					<span className="h-0.5 w-7 bg-current" />
					<span className="h-0.5 w-5 bg-current" />
					<span className="h-0.5 w-6 bg-current" />
				</span>
			</button>
			<div
				id="full-menu"
				ref={dialog}
				role="dialog"
				aria-modal="true"
				aria-label={labels.nav}
				inert={!open}
				className={`fixed inset-x-0 bottom-0 top-0 z-50 flex flex-col overflow-y-auto bg-[#82001f] text-macro-white transition-[translate,visibility] duration-300 ease-out motion-reduce:transition-none max-lg:top-[33px] lg:bg-gradient-to-r lg:from-[#7a0021] lg:via-[#4a0014] lg:to-[#1a0008] ${open ? "visible translate-x-0" : "invisible translate-x-full"}`}
			>
				<div aria-hidden="true" className="pointer-events-none fixed inset-0 hidden lg:block">
					{current.items.map((item, index) =>
						item.image ? (
							<Image
								key={`${current.key}-${item.id ?? index}`}
								src={item.image}
								alt=""
								fill
								sizes="100vw"
								className={`object-cover transition-opacity duration-300 [mask-image:linear-gradient(to_right,transparent_20%,black_65%)] ${activeIndex === index ? "opacity-40" : "opacity-0"}`}
							/>
						) : null,
					)}
				</div>
				<div className="container-site relative z-10 flex h-[92px] shrink-0 items-center justify-between gap-6 max-lg:px-8 lg:h-[79px] lg:pt-2">
					<div role="tablist" className="flex items-center gap-6 lg:ml-auto lg:mr-4">
						{tabs.map((entry) => {
							const active = entry.key === current.key;
							return (
								<button
									key={entry.key}
									type="button"
									role="tab"
									aria-selected={active}
									onClick={() => {
										setTab(entry.key);
										setActive(null);
									}}
									className={`cursor-pointer border-b-2 text-sm/7 font-bold uppercase transition-opacity ${active ? "border-macro-white" : "border-transparent opacity-70 hover:opacity-100"}`}
								>
									{entry.label}
								</button>
							);
						})}
					</div>
					<button ref={closeButton} type="button" aria-label={labels.close} onClick={() => setOpenAt(null)} className="size-8 shrink-0 cursor-pointer text-white hover:text-yellow">
						<svg viewBox="0 0 32 32" aria-hidden="true" className="size-8 fill-none stroke-current stroke-[2]">
							<path d="m8 8 16 16M24 8 8 24" strokeLinecap="round" />
						</svg>
					</button>
				</div>
				<nav aria-label={current.label} role="tabpanel" className="container-site relative z-10 flex-1 pb-12 pt-0 max-lg:px-8 lg:pt-8">
					<ul className="flex flex-col gap-2">
						{current.items.map((item, index) => (
							<li key={item.id ?? index}>
								<SiteLink
									href={item.href}
									external={item.external}
									target={item.target ?? undefined}
									onMouseEnter={() => setActive({ tab: current.key, index })}
									onFocus={() => setActive({ tab: current.key, index })}
									className="group inline-flex cursor-pointer items-center gap-4 font-display text-2xl/10 font-black uppercase tracking-[-1px] transition-colors hover:text-yellow focus-visible:text-yellow focus-visible:outline-none lg:text-4xl/[60px]"
								>
									{item.label}
									<Arrow />
								</SiteLink>
							</li>
						))}
					</ul>
				</nav>
			</div>
		</div>
	);
}
