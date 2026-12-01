import { colorVar } from "@/lib/design-tokens";

/**
 * Section title (CMS `heading`): optional eyebrow pill, Montserrat 900 48/48, -0.05em, uppercase, optionally in two
 * parts with their own colors, plus a subtitle (Inter 600 14/20, +0.1em, uppercase, #737373). Colors are CMS color
 * slugs; without one the title is the brand black (white on dark sections). The tag is only semantics (`level`), never size.
 * The eyebrow is a small pill (Figma Category_Pill: radius 4, padding 6/12, Space Grotesk 700 12, +2px, uppercase; Space
 * Grotesk is not loaded yet so it falls back to Inter): `eyebrowColor` is its background and `eyebrowText` its text color.
 * `variant="split"` (Figma Macro Secciones): the subtitle goes to the right, bottom aligned with the title, in Inter 500
 * 12/18 +2px, dark red, right aligned (it stacks under the title on mobile).
 * `variant="brief"` (Figma El Macro Brief): the eyebrow is a full-radius pill in Inter 600 10/14 +1.1px and the title is
 * Montserrat 700 40/48, -1.2px; the parts are spaced 12px apart (the caller sets the pill colors).
 * `editorial` (mobile only, Figma "Editorial móvil" > Section heading): 3px #C5111A rule on top, 10px apart from the title
 * (Montserrat 900 27/105 %, -1px) and the subtitle (Work Sans 500 11/150 %, +0.6px, #626262).
 * @param {{
 *   heading: { eyebrow?: string, text: string, secondaryText: string, level: string, subtitle: string, color: string, secondaryColor: string } | null,
 *   dark?: boolean,
 *   eyebrowColor?: string,
 *   eyebrowText?: string,
 *   variant?: "stacked" | "split" | "brief",
 *   editorial?: boolean,
 * }} props
 */
export default function SectionHeading({ heading, dark = false, eyebrowColor = "var(--color-primary)", eyebrowText = "var(--color-white)", variant = "stacked", editorial = false }) {
	if (!heading) {
		return null;
	}
	const Tag = heading.level;
	const base = dark ? "var(--color-white)" : "var(--color-macro-black)";
	const split = variant === "split";
	const brief = variant === "brief";
	const subtitle = heading.subtitle ? (
		split ? (
			<p className={`text-xs/[18px] font-medium uppercase tracking-[2px] text-burgundy md:max-w-[475px] md:text-right ${editorial ? "max-md:font-[family-name:var(--font-work-sans)] max-md:text-[11px]/[1.5] max-md:tracking-[0.6px] max-md:text-[#626262] max-md:dark:text-[#bdbdb8]" : ""}`}>{heading.subtitle}</p>
		) : (
			<p
				className={`mt-1 text-sm/5 font-semibold uppercase tracking-[0.1em] ${dark ? "text-gray" : "text-muted"} ${editorial ? `max-md:mt-[10px] max-md:font-[family-name:var(--font-work-sans)] max-md:text-[11px]/[1.5] max-md:font-medium max-md:tracking-[0.6px] ${dark ? "max-md:text-[#bdbdb8]" : "max-md:text-[#626262] max-md:dark:text-[#bdbdb8]"}` : ""}`}
			>
				{heading.subtitle}
			</p>
		)
	) : null;
	return (
		<div className={split ? `flex min-w-0 flex-col gap-4 md:flex-row md:items-end md:justify-between md:gap-8 ${editorial ? "max-md:gap-[10px]" : ""}` : brief ? "flex min-w-0 flex-col items-start gap-3" : "min-w-0"}>
			<div className={brief ? "flex min-w-0 flex-col items-start gap-3" : "min-w-0"}>
				{heading.eyebrow ? (
					<p
						className={
								brief
									? "inline-block rounded-full px-3 py-1.5 text-[10px]/[14px] font-semibold uppercase tracking-[1.1px]"
									: `mb-4 inline-block rounded px-3 py-1.5 text-xs/[15px] font-bold uppercase tracking-[2px] ${editorial ? "max-md:mb-6 max-md:bg-transparent! max-md:p-0 max-md:font-[family-name:var(--font-space-grotesk)] max-md:text-[10px]/[10px] max-md:tracking-[1px] max-md:text-(--eyebrow)! max-md:dark:text-[#ffee04]!" : ""}`
							}
						style={{ backgroundColor: eyebrowColor, color: eyebrowText, "--eyebrow": eyebrowColor }}
					>
						{heading.eyebrow}
					</p>
				) : null}
				{editorial ? <span aria-hidden="true" className="mb-[10px] block h-[3px] bg-[#c5111a] md:hidden max-md:dark:h-[5px] max-md:dark:w-10" /> : null}
				{heading.text || heading.secondaryText ? (
					<Tag
						className={
							brief
								? "font-display text-[2rem]/9 font-bold uppercase tracking-[-1.2px] text-balance md:text-[40px]/12"
								: `font-display text-[2rem]/8 font-black uppercase tracking-[-0.05em] text-balance md:text-5xl/[48px] ${editorial ? "max-md:text-[27px]/[1.05] max-md:tracking-[-1px] max-md:dark:font-[family-name:var(--font-space-grotesk)] max-md:dark:text-[32px]/[1.05] max-md:dark:font-bold max-md:dark:[&>span]:text-[#f8f8f7]!" : ""}`
						}
					>
						{heading.text ? <span style={{ color: colorVar(heading.color) ?? base }}>{heading.text}</span> : null}
						{heading.text && heading.secondaryText ? " " : null}
						{heading.secondaryText ? <span style={{ color: colorVar(heading.secondaryColor) ?? base }}>{heading.secondaryText}</span> : null}
					</Tag>
				) : null}
				{split ? null : subtitle}
			</div>
			{split ? subtitle : null}
		</div>
	);
}
