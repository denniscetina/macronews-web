import SiteLink from "@/components/ui/SiteLink";
import { getExchangeRates } from "@/server/services/widgets/exchange";
import { getWeather } from "@/server/services/widgets/weather";
import LanguageSwitcher from "./LanguageSwitcher";
import LocalWeather from "./LocalWeather.client";
import TodayDate from "./TodayDate.client";

const pesos = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN" });

function Separator() {
	return <span aria-hidden="true" className="hidden h-4 w-px bg-white/15 lg:block" />;
}

/** "USD/MXN: $19.82" (Figma: label Inter 500, rate semibold, both #A3A3A3). */
function Rate({ code, value }) {
	return (
		<p className="text-gray max-md:text-[#bdbdb8] md:max-lg:hidden">
			{code}: <span className="font-semibold max-md:font-normal">{pesos.format(value)}</span>
		</p>
	);
}

/**
 * Black utility strip (33px; on mobile, Figma: the weather on the left and the secondary link on the right, no date or exchange rates). Left: weather of the reader's location (Open-Meteo; Cancún by default, see `LocalWeather`) and USD/EUR exchange rates (Banxico);
 * a widget whose service is down is simply left out. Right: date, language switcher (only with 2+ languages)
 * and the `secondary_menu` links, highlighted in yellow ("Nuestros ojos").
 */
export default async function TopBar({ lang, menu, dictionary }) {
	const [weather, rates] = await Promise.all([getWeather(), getExchangeRates()]);
	const { layout } = dictionary;
	return (
		<div className="border-b border-[#1c1c1c] bg-black text-[11px]/4 font-medium uppercase tracking-[0.05em] text-white max-md:font-[family-name:var(--font-space-grotesk)] max-md:text-[10px]/[13px] max-md:font-normal max-md:tracking-normal">
			{/* Mobile (Figma "Editorial móvil" > Utility bar): 12/20 padding, two rows with an 8px gap: weather | date, rates | secondary link.
			    The groups use `display: contents` so the four pieces sit in one 2-column grid. */}
			<div className="container-site flex h-8 items-center justify-between gap-6 max-md:grid max-md:h-auto max-md:grid-cols-2 max-md:gap-x-0 max-md:gap-y-2 max-md:px-5 max-md:py-3">
				<div className="flex min-w-0 items-center gap-6 max-md:contents">
					{weather ? <LocalWeather initial={weather} conditions={layout.weather} label={layout.weatherLabel} yourLocation={layout.yourLocation} lang={lang} /> : null}
					{weather && rates ? <Separator /> : null}
					<div className="flex items-center gap-6 max-md:order-3 max-md:gap-1">
						{rates?.usd ? <Rate code="USD/MXN" value={rates.usd} /> : null}
						{rates?.usd && rates?.eur ? <Separator /> : null}
						{rates?.usd && rates?.eur ? (
							<span aria-hidden="true" className="text-[#bdbdb8] md:hidden">
								·
							</span>
						) : null}
						{rates?.eur ? <Rate code="EUR/MXN" value={rates.eur} /> : null}
					</div>
				</div>
				<div className="ml-auto flex items-center gap-6 max-md:contents">
					<TodayDate lang={lang} className="max-md:order-2 max-md:justify-self-end max-md:text-[#bdbdb8]" />
					<LanguageSwitcher lang={lang} label={layout.language} />
					{menu.length > 0 ? (
						<nav aria-label={layout.secondaryNav} className="max-md:order-4 max-md:justify-self-end">
							<ul className="flex items-center gap-4">
								{menu.map((item, index) => (
									<li key={item.id ?? index}>
										<SiteLink href={item.href} external={item.external} target={item.target ?? undefined} className="font-semibold text-accent hover:underline max-md:font-bold">
											{item.label}
										</SiteLink>
									</li>
								))}
							</ul>
						</nav>
					) : null}
				</div>
			</div>
		</div>
	);
}
