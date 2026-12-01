import SectionFrame from "@/components/ui/SectionFrame";
import SectionHeading from "@/components/ui/SectionHeading";
import CmsImage from "@/components/ui/CmsImage";
import { colorVar } from "@/lib/design-tokens";
import { getDictionary } from "@/i18n";
import Form from "./Form.client";

// Figma "SECTION 8: EL MACRO BRIEF": white band with 48px above, 80px below and 24px at the sides around the card.
const DEFAULTS = {
	padding: {
		desktop: { top: "3rem", right: "1.5rem", bottom: "5rem", left: "1.5rem" },
		// Figma "Editorial móvil" > Newsletter: 16px above, 40px below, 20px at the sides.
		mobile: { top: "1rem", right: "1.25rem", bottom: "2.5rem", left: "1.25rem" },
	},
};

const ICONS = {
	check: <path d="M20 6 9 17l-5-5" />,
	lock: (
		<>
			<rect width="18" height="11" x="3" y="11" rx="2" />
			<path d="M7 11V7a5 5 0 0 1 10 0v4" />
		</>
	),
	shield: <path d="M20 13c0 5-3.5 7.5-7.7 8.9a1 1 0 0 1-.6 0C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.2-2.7a1.2 1.2 0 0 1 1.6 0C14.5 3.8 17 5 19 5a1 1 0 0 1 1 1z" />,
	users: (
		<>
			<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
			<circle cx="9" cy="7" r="4" />
			<path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8" />
		</>
	),
	mail: (
		<>
			<rect width="20" height="16" x="2" y="4" rx="2" />
			<path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
		</>
	),
	clock: (
		<>
			<circle cx="12" cy="12" r="10" />
			<path d="M12 6v6l4 2" />
		</>
	),
	star: <path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z" />,
};

/**
 * Newsletter card ("El Macro Brief"): 24px radius, 72px padding, text and form on the left (672px column). The CMS
 * background image (the product composition, 432x369) is pinned flush to the bottom right corner at 85% (in the Figma
 * the art is a 522x392 box bleeding 87px right and 23px below; the CMS file is exactly the part that stays visible, so it
 * goes at natural size); a blurred dark red circle (#7F0000 at 20%, 345px, 91px out right and 100px below) sits behind it. Sending needs the CMS `form.endpoint` and `form.list` (core phases II/III): until then
 * the form validates but does not send.
 * Mobile (Figma "Editorial móvil" > El macro brief, 350 wide): #171717 card with radius 4, 24px padding and 18px between pieces
 * (yellow eyebrow in Space Grotesk 700 10, title Montserrat 800 28/110 % with -0.7 px in #F8F8F7, text Work Sans 14/150 % #BDBDB8,
 * the 47px field #303030 and the 40px full width red button, the two micro texts Work Sans 11/150 % #BDBDB8 and the 302x226
 * picture at 85 %; in dark mode radius 16 and a yellow #FFEE04 button with #171717 text). The card is dark under 768px whatever the CMS theme says (the design draws it that way).
 * @param {{ data: ReturnType<typeof import("@/server/cms/mappers/sections").mapSections>[number]["data"], lang: string }} props
 */
export default async function SubscriptionForm({ data, lang }) {
	const { modules } = await getDictionary(lang);
	const dark = data.theme === "dark";
	// `mobile` under 768px, `desktop` from there up; each falls back to the other when the CMS sends only one.
	const image = data.background.image.desktop ?? data.background.image.mobile;
	const imageMobile = data.background.image.mobile ?? data.background.image.desktop;
	const text = dark ? "text-[#e2e2e4]" : "text-[#555552]";
	return (
		<SectionFrame spacing={data.spacing} defaults={DEFAULTS} theme={data.theme} className="bg-white max-md:dark:bg-[#090909]!">
			<div
				className={`relative mx-auto flex max-w-[1232px] flex-col overflow-hidden rounded-3xl p-6 md:p-[72px] ${dark ? "bg-charcoal text-white" : "bg-surface text-ink"} max-md:gap-[18px] max-md:rounded max-md:bg-[#171717]! max-md:text-[#f8f8f7] max-md:dark:rounded-2xl`}
				style={{ backgroundColor: colorVar(data.background.color) ?? undefined }}
			>
				<div className="relative z-[1] flex w-full max-w-[700px] flex-col gap-3 pt-[3px] max-md:gap-[18px] max-md:pt-0 md:w-[672px]">
					<div className="max-md:[&_p]:m-0 max-md:[&_p]:bg-transparent! max-md:[&_p]:p-0 max-md:[&_p]:font-[family-name:var(--font-space-grotesk)] max-md:[&_p]:text-[10px]/[10px] max-md:[&_p]:font-bold max-md:[&_p]:tracking-normal max-md:[&_p]:text-[#ffee04]! max-md:[&_:is(h1,h2,h3,h4,h5,h6)]:text-[28px]/[1.1] max-md:[&_:is(h1,h2,h3,h4,h5,h6)]:font-extrabold max-md:[&_:is(h1,h2,h3,h4,h5,h6)]:tracking-[-0.7px] max-md:[&_:is(h1,h2,h3,h4,h5,h6)_span]:text-[#f8f8f7]!">
					<SectionHeading heading={data.heading} dark={dark} variant="brief" eyebrowColor="var(--color-accent)" eyebrowText="var(--color-macro-black)" />
					</div>
					{data.description ? <p className={`text-base/6 ${text} max-md:font-[family-name:var(--font-work-sans)] max-md:text-sm/[1.5] max-md:text-[#bdbdb8]`}>{data.description}</p> : null}
					{data.form ? (
						<div className="pt-5 max-md:pt-0">
							<Form form={data.form} dark={dark} labels={modules.subscription} />
						</div>
					) : null}
					{data.highlights.length > 0 ? (
						<ul className="flex flex-col gap-3 pt-3 max-md:gap-[18px] max-md:pt-0 sm:flex-row sm:flex-wrap sm:gap-x-6">
							{data.highlights.map((item, index) => (
								<li key={`${index}-${item.text}`} className={`flex items-center gap-1 text-xs/4 tracking-[0.12px] ${text} max-md:font-[family-name:var(--font-work-sans)] max-md:text-[11px]/[1.5] max-md:tracking-normal max-md:text-[#bdbdb8]`}>
									<svg
										aria-hidden="true"
										viewBox="0 0 24 24"
										width="12"
										height="12"
										fill="none"
										stroke="currentColor"
										strokeWidth="2"
										strokeLinecap="round"
										strokeLinejoin="round"
										className="shrink-0 text-primary max-md:hidden"
									>
										{ICONS[item.icon]}
									</svg>
									{item.text}
								</li>
							))}
						</ul>
					) : null}
				</div>
				<div aria-hidden="true" className="pointer-events-none absolute -bottom-[100px] -right-[91px] hidden h-[345px] w-[345px] rounded-full bg-[#7f0000]/20 blur-[20px] md:block" />
				{imageMobile ? (
					<CmsImage
						image={imageMobile}
						alt=""
						aria-hidden="true"
						width={432}
						height={369}
						className="pointer-events-none h-[226px] w-full max-w-none object-cover opacity-85 md:hidden"
					/>
				) : null}
				{image ? (
					<CmsImage
						image={image}
						alt=""
						aria-hidden="true"
						width={432}
						height={369}
						className="pointer-events-none absolute bottom-0 right-0 hidden h-[369px] w-[432px] max-w-none opacity-85 md:block"
					/>
				) : null}
			</div>
		</SectionFrame>
	);
}
