/**
 * `Quote` block (Figma `Blockquote`, measured from its properties): #FAFAFA box with a 4px #E5E5E5 line on the left, radius 16 on the
 * right corners, padding 8/16 and 12px between its parts; the text is Inter 300 italic 14/22 and the author Montserrat 700 10/16 +0.6px
 * in burgundy capitals ("— CLAUDIA SHEINBAUM, PRESIDENTA DE MÉXICO").
 * @param {{ data: { title: string, text: string, author: string, authorRole: string } }} props
 */
export default function Quote({ data }) {
	return (
		<figure className="flex flex-col gap-3 rounded-r-2xl border-l-4 border-[#e5e5e5] bg-[#fafafa] px-4 py-2">
			{data.title ? <p className="text-[11px]/4 font-bold uppercase tracking-[0.55px] text-[#171717]">{data.title}</p> : null}
			<blockquote className="whitespace-pre-line text-sm/[22px] font-light italic text-[#171717]">{/^["“«]/.test(data.text) ? data.text : `“${data.text}”`}</blockquote>
			{data.author ? (
				<figcaption className="font-display text-[10px]/4 font-bold uppercase tracking-[0.6px] text-burgundy">
					— {data.author}
					{data.authorRole ? `, ${data.authorRole}` : ""}
				</figcaption>
			) : null}
		</figure>
	);
}
