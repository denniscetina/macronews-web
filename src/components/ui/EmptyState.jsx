/**
 * Placeholder of a listing or carousel with no news (meeting 2026-11-23: an empty listing hides its content and shows a "no news"
 * placeholder instead). It keeps the section's frame and heading, and takes the place of the cards with a dashed box. There is no
 * design yet: provisional, brand neutral (newspaper icon, title and one line of text).
 * @param {{ title: string, text?: string, dark?: boolean, className?: string }} props
 */
export default function EmptyState({ title, text, dark = false, className = "" }) {
	return (
		<div role="status" className={`flex flex-col items-center gap-2 rounded-2xl border border-dashed px-6 py-12 text-center ${dark ? "border-white/25 bg-white/5 text-white" : "border-[#d4d4d4] bg-[#fafafa] text-ink"} ${className}`}>
			<svg viewBox="0 0 24 24" aria-hidden="true" className={`size-8 fill-none stroke-current ${dark ? "text-white/60" : "text-[#a3a3a3]"}`} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
				<path d="M4 5h13a1 1 0 0 1 1 1v13H6a2 2 0 0 1-2-2V5Z" />
				<path d="M18 9h2v8a2 2 0 0 1-2 2M7 9h8M7 13h8M7 16h5" />
			</svg>
			<p className="font-display text-base/6 font-bold">{title}</p>
			{text ? <p className={`max-w-[44ch] text-sm/5 ${dark ? "text-white/70" : "text-[#737373]"}`}>{text}</p> : null}
		</div>
	);
}
