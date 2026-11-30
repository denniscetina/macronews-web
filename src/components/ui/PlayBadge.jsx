/**
 * Play indicator over the photo of a reel in a listing or carousel (meeting 2026-11-23: reels need to be told apart from text news).
 * A dark circle with a white play triangle, centered on the image; the label is for screen readers. Provisional: no design yet.
 * The parent must be `relative` and the badge never takes the click (the whole card is the link).
 * @param {{ label: string }} props
 */
export default function PlayBadge({ label }) {
	return (
		<span className="pointer-events-none absolute left-1/2 top-1/2 z-10 flex size-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/60 text-white ring-1 ring-white/50 backdrop-blur-sm">
			<svg viewBox="0 0 24 24" aria-hidden="true" className="ml-0.5 size-5 fill-current">
				<path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />
			</svg>
			<span className="sr-only">{label}</span>
		</span>
	);
}
