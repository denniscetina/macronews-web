/**
 * "Resumen en 30 segundos" (Figma `Single Post`): a white card (radius 16, 24px padding, 4px burgundy line on its left, shadow 0/1/2 at 5%), a bolt icon and the title in
 * Montserrat 700 12/16 burgundy capitals, and the bullets (Inter 14/20 #404040, 8px apart); measured from the Figma properties. Painted only when the CMS sends bullets (`[]` in production for now).
 * @param {{ items: string[], title: string }} props
 */
export default function Summary({ items, title }) {
	if (items.length === 0) {
		return null;
	}
	return (
		<section aria-label={title} className="flex flex-col gap-2 rounded-2xl border-l-4 border-burgundy bg-white p-6 shadow-[0_1px_2px_rgba(0,0,0,0.05)]">
			<h2 className="flex items-center gap-2 font-display text-xs/4 font-bold uppercase tracking-[0.6px] text-burgundy">
				<svg viewBox="0 0 24 24" aria-hidden="true" className="h-[13.33px] w-[10.67px] fill-none stroke-current" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
					<path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" />
				</svg>
				{title}
			</h2>
			<ul className="list-disc space-y-2 pl-6 text-sm/5 text-[#404040] marker:text-[#404040]">
				{items.map((item) => (
					<li key={item}>{item}</li>
				))}
			</ul>
		</section>
	);
}
