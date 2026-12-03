import Image from "next/image";
import { Hero } from "@/components/Hero";
import { InitiativesSection } from "@/components/InitiativesSection";
import { newsArticles } from "@/lib/newsArticles";
import { partners } from "@/lib/partners";
import { getSiteStats } from "@/lib/db/stats";

export const dynamic = "force-dynamic";

export default async function Home() {
  const stats = await getSiteStats();

  return (
    <main className="bg-neutral-950 text-white">
      <Hero initialStats={stats} />

      {/* Our Partners */}
      <section id="partners" className="bg-[#ddddd6] px-6 pt-4 pb-2 sm:pt-6">
        <div className="mx-auto max-w-5xl rounded-2xl border border-[#16324F]/10 bg-white/50 px-4 py-3.5 backdrop-blur-sm sm:px-6">
          <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.28em] text-[#C9A227]">
            OUR PARTNERS
          </p>

          <div className="grid gap-3 sm:grid-cols-2">
            {partners.map((partner) => (
              <a
                key={partner.name}
                href={partner.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex min-w-0 items-center justify-between gap-3 rounded-xl border border-[#16324F]/10 bg-[#16324F]/3 px-4 py-3 text-sm font-medium text-[#16324F] transition-all hover:border-[#C9A227]/50 hover:bg-[#C9A227]/10"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="relative flex h-11 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white p-1 border border-[#16324F]/10 shadow-xs">
                    <Image
                      src={partner.logo}
                      alt={partner.alt}
                      width={64}
                      height={40}
                      className="max-h-full max-w-full rounded-md object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-semibold text-[#16324F] group-hover:text-[#C9A227] transition-colors">
                      {partner.name}
                    </p>
                    <p className="text-[11px] text-[#16324F]/65">
                      {partner.subtitle}
                    </p>
                  </div>
                </div>
                <span className="text-[#C9A227] shrink-0 transition-transform group-hover:translate-x-0.5">
                  ↗
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>
      <br /> <br />
      <section id="news" className="bg-[#ddddd6] px-6 pb-6 pt-2">
        <div className="mx-auto max-w-5xl rounded-2xl border border-[#16324F]/10 bg-white/50 px-4 py-3 backdrop-blur-sm sm:px-6">
          <p className="mb-3 text-[10px] font-medium uppercase tracking-[0.28em] text-[#C9A227]">
            MEDIA COVERAGE
          </p>

          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {newsArticles.map((article) => (
              <a
                key={article.title}
                href={article.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex min-w-0 items-center justify-between gap-2 rounded-xl border border-[#16324F]/10 bg-[#16324F]/3 px-3 py-2 text-sm font-medium text-[#16324F] transition-all hover:border-[#C9A227]/50 hover:bg-[#C9A227]/10"
              >
                <span>{article.title}</span>
                <span className="text-[#C9A227] transition-transform group-hover:translate-x-0.5">
                  Read ↗
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <InitiativesSection />
    </main>
  );
}
