"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import SiteLink from "@/components/ui/SiteLink";

function Arrow() {
	return (
		<svg viewBox="0 0 24 24" aria-hidden="true" className="size-6 shrink-0 fill-none stroke-current opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 lg:size-8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
			<path d="M5 12h14M13 6l6 6-6 6" />
		</svg>
	);
}

/**
 * Full menu (Figma `Full Menu - Default` and `Home - Menu Open`): a full screen layer with two tabs, SECCIONES and REGIONES, a
 * close button and one big list (Montserrat 900 capitals, 40/68 on desktop and 28/54 on mobile) where the hovered or focused item turns
 * yellow with an arrow. The same button (the 32px hamburger of the desktop header) opens it on every screen. SECCIONES are all the items of
 * the CMS main menu (the header only shows the first six) and REGIONES the secondary footer menu (the cities, Quintana Roo, México and
 * Internacional). The design has a photo of the section behind the list on some variants; there is no image per menu item in the CMS,
 * so this is the "Sin Image" one (burgundy gradient on desktop, solid burgundy on mobile). Closes with Escape, with the X and when the page
 * changes; it keeps the focus inside while it is open and gives it back to the button. It stays in the HTML (hidden) so its links can be crawled.
 * @param {{ sections: any[], regions: any[], labels: { open: string, close: string, nav: string, sections: string, regions: string } }} props
 */
export default function FullMenu({ sections, regions, labels }) {
	// The menu is "open" only on the page where it was opened, so navigating closes it.
	const pathname = usePathname();
	const [openAt, setOpenAt] = useState(null);
	const [tab, setTab] = useState("sections");
	const open = openAt === pathname;
	const dialog = useRef(null);
	const trigger = useRef(null);
	const closeButton = useRef(null);
	const tabs = [
		{ key: "sections", label: labels.sections, items: sections },
		{ key: "regions", label: labels.regions, items: regions },
	].filter((entry) => entry.items.length > 0);
	const current = tabs.find((entry) => entry.key === tab) ?? tabs[0];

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
		document.body.style.overflow = "hidden";
		return () => {
			document.removeEventListener("keydown", onKeyDown);
			document.body.style.overflow = "";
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
				className="size-8 cursor-pointer text-surface hover:text-white"
			>
				<svg viewBox="0 0 32 32" aria-hidden="true" className="size-8 fill-none stroke-current stroke-[2]">
					<path d="M3 9h26M11 16h18M3 23h26" strokeLinecap="round" />
				</svg>
			</button>
			<div
				id="full-menu"
				ref={dialog}
				role="dialog"
				aria-modal="true"
				aria-label={labels.nav}
				hidden={!open}
				className="fixed inset-0 z-50 flex flex-col overflow-y-auto bg-[#82001f] text-white lg:bg-gradient-to-r lg:from-[#7a0021] lg:via-[#4a0014] lg:to-[#1a0008]"
			>
				<div className="container-site flex h-[79px] shrink-0 items-center justify-between gap-6 pt-2">
					<div role="tablist" className="flex items-center gap-6 lg:ml-auto lg:mr-4">
						{tabs.map((entry) => {
							const active = entry.key === current.key;
							return (
								<button
									key={entry.key}
									type="button"
									role="tab"
									aria-selected={active}
									onClick={() => setTab(entry.key)}
									className={`cursor-pointer border-b-2 pb-1 text-base/6 font-semibold uppercase tracking-[0.5px] transition-colors ${active ? "border-white text-white" : "border-transparent text-white/60 hover:text-white"}`}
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
				<nav aria-label={current.label} role="tabpanel" className="container-site flex-1 pb-12 pt-4 lg:pt-8">
					<ul className="flex flex-col">
						{current.items.map((item, index) => (
							<li key={item.id ?? index}>
								<SiteLink
									href={item.href}
									external={item.external}
									target={item.target ?? undefined}
									className="group inline-flex cursor-pointer items-center gap-4 font-display text-[28px]/[54px] font-black uppercase tracking-[-0.5px] transition-colors hover:text-yellow focus-visible:text-yellow focus-visible:outline-none lg:text-[40px]/[68px]"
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
