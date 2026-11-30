import SiteLink from "@/components/ui/SiteLink";
import CardMeta from "@/modules/NewsCarousel/CardMeta";

/**
 * `RelatedPost` block, the "Te puede interesar" box of the Figma `Single Post`: a white card with a red label (the CMS `eyebrow`),
 * the news title (Inter 600 14/22) and its metadata line (Inter 12/16: the first datum in medium weight #404040, the rest #737373) (the CMS `meta`: location, author, date or reading time). The design has no photo.
 * @param {{ data: { eyebrow: string, meta: string[], item: any }, labels: Record<string, string>, newsLabels: any, lang: string }} props
 */
export default function RelatedPost({ data, labels, newsLabels, lang }) {
	return (
		<SiteLink href={data.item.url} className="group flex cursor-pointer flex-col gap-2 rounded-2xl bg-white p-4 shadow-[0_1px_2px_rgba(0,0,0,0.05)] transition hover:shadow-[0_2px_8px_rgba(0,0,0,0.12)]">
			<span className="inline-block self-start rounded bg-macro-red px-2 py-0.5 text-[10px]/[15px] font-bold uppercase tracking-[0.5px] text-white">{data.eyebrow || labels.related}</span>
			<h3 className="text-sm/[22px] font-semibold text-[#171717] group-hover:text-primary">{data.item.title}</h3>
			<CardMeta item={data.item} meta={data.meta} labels={newsLabels} lang={lang} className="text-xs/4 text-[#737373] [&_span:first-child>span]:font-medium [&_span:first-child>span]:text-[#404040]" dot="bg-[#a3a3a3]" />
		</SiteLink>
	);
}
