import { ArrowRight, ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { PracticeStage, Statement, WorkRail } from "@/components/cinematic/client";
import { Lines } from "@/components/cinematic/parts";
import { HeroScene } from "@/components/cinematic/scene";
import s from "@/components/cinematic/styles";
import { ClientLogos } from "@/components/home/client-logos";
import { Testimonials } from "@/components/home/testimonials";
import { insightCards } from "@/components/lists";
import { ClosingCall, DevNote, Faqs, PostCards, Section, Stats } from "@/components/ui";
import { pillars } from "@/content/services";
import { industries } from "@/content/site";
import { getArticles, getHome, getProjects, getTestimonials } from "@/lib/cms";
import { withSeo } from "@/lib/seo";
import type { CSSProperties } from "react";

export async function generateMetadata() {
  const home = await getHome();
  return withSeo("/", { title: "Technicus: technology consultancy", description: home.heroLead });
}

const vars = (v: Record<string, string | number>) => v as CSSProperties;

/** Splits a heading into short lines for the masked rise, about `max` characters each. */
function toLines(text: string, max: number) {
  const lines: string[] = [];
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const last = lines[lines.length - 1];
    if (last && (last + " " + word).length <= max) lines[lines.length - 1] = `${last} ${word}`;
    else lines.push(word);
  }
  return lines;
}

// Phrases in the statement that light up in the accent as it is read, when present.
const HIGHLIGHTS = ["one partner", "keep it running"];

// Where the glow sits on each case-study card, so no two look alike.
const ART = [
  ["82%", "12%"],
  ["18%", "16%"],
  ["70%", "88%"],
  ["30%", "80%"],
  ["88%", "50%"],
  ["50%", "8%"],
];

/*
  The home page, cinematic: a 3D network in the brand colours behind the
  headline, a statement that lights up as it is read, the practices taking
  the stage in turn, case studies moving sideways, industries, then proof,
  insights and questions before the closing call. Copy comes from the CMS
  (Admin > Home page), so it can be edited without code.
*/
export default async function Home() {
  const [home, quotes, projects, articles] = await Promise.all([getHome(), getTestimonials(), getProjects(), getArticles()]);
  const { clients, stats } = home;
  const pillarName = (slug: string) => pillars.find((p) => p.slug === slug)?.name;

  // Hero heading: short lines, with a closing full stop set in brand red.
  const heroLines = toLines(home.heroTitle.replace(/\.$/, ""), 14);
  const endsWithStop = home.heroTitle.trim().endsWith(".");

  // Statement words, with the highlight phrases marked.
  const words = home.introText.split(/\s+/).filter(Boolean);
  const lower = words.map((w) => w.toLowerCase().replace(/[^a-z']/g, ""));
  const hl = new Set<number>();
  for (const phrase of HIGHLIGHTS) {
    const parts = phrase.split(" ");
    for (let i = 0; i + parts.length <= lower.length; i++) {
      if (parts.every((p, k) => lower[i + k] === p)) parts.forEach((_, k) => hl.add(i + k));
    }
  }

  return (
    <>
      {/* Hero */}
      <section className={`${s.hero} -mt-[72px]`} aria-labelledby="hero-title">
        <div className={s.heroGlow} aria-hidden />
        <HeroScene />
        <div className={s.heroVignette} aria-hidden />
        <div className={`${s.shell} ${s.heroContent} pt-32 pb-10 md:pb-14`}>
          <p className={`${s.mono} ${s.heroFade} text-ink/60`} style={vars({ "--d": -2 })}>
            Technology consultancy · India and worldwide
          </p>
          <h1 id="hero-title" className={`${s.display} ${s.heroTitle} mt-6 max-w-[11ch]`}>
            <Lines
              lines={heroLines.map((line, i) =>
                i === heroLines.length - 1 && endsWithStop ? (
                  <>
                    {line}
                    <span className={s.dot}>.</span>
                  </>
                ) : (
                  line
                ),
              )}
            />
          </h1>
          <div className="mt-10 grid items-end gap-8 md:mt-14 md:grid-cols-12">
            <p className={`${s.heroFade} max-w-[46ch] text-lg leading-relaxed text-ink/70 md:col-span-6 md:text-xl`}>{home.heroLead}</p>
            <div className={`${s.heroFade} flex flex-wrap gap-3 md:col-span-6 md:justify-end`} style={vars({ "--d": 1 })}>
              <Link href="/contact" className={`${s.btn} ${s.btnAccent}`}>
                Start a project <ArrowRight size={16} aria-hidden />
              </Link>
              <Link href="#work" className={s.btn}>
                See our work
              </Link>
            </div>
          </div>
          <div className={`${s.heroFade} mt-12 flex items-center justify-between gap-6 border-t border-white/10 pt-6 md:mt-16`} style={vars({ "--d": 2 })}>
            <ul className={`${s.mono} hidden flex-wrap gap-x-5 gap-y-2 tracking-[0.08em]! text-ink/45 lg:flex`}>
              {pillars.map((p) => (
                <li key={p.slug}>
                  <Link href={`/services/${p.slug}`} className="transition-colors hover:text-blue">
                    {p.name}
                  </Link>
                </li>
              ))}
            </ul>
            <span className={`${s.mono} ${s.scrollCue} ml-auto`}>
              Scroll <span aria-hidden />
            </span>
          </div>
        </div>
      </section>

      {/* Statement */}
      <Statement>
        <div className={s.statementStage}>
          <div className={s.shell}>
            <p className={`${s.mono} mb-10 text-ink/50`}>Our view</p>
            <p className={`${s.display} ${s.statementText}`} style={vars({ "--n": words.length })}>
              {words.map((w, i) => (
                <span key={i}>
                  <span className={s.word} style={vars({ "--i": i })} data-hl={hl.has(i) ? "" : undefined}>
                    {w}
                  </span>{" "}
                </span>
              ))}
            </p>
          </div>
          <div className={s.statementRail} aria-hidden />
        </div>
      </Statement>

      {/* Practices */}
      <PracticeStage
        practices={pillars.map(({ slug, name, summary, capabilities }) => ({
          slug,
          name,
          summary,
          capabilities: capabilities.map(({ slug, name }) => ({ slug, name })),
        }))}
        intro={
          <>
            <p className={`${s.mono} text-ink/50`}>What we do</p>
            <h2 id="practices-title" className={`${s.display} ${s.pTitle} mt-6`}>
              One team.
              <br />
              Every discipline.
            </h2>
            <p className="mt-6 max-w-[38ch] text-ink/60">Strategy, design, engineering, AI, cloud and growth sit under one roof, so nothing is lost between handovers.</p>
          </>
        }
      />

      {/* Work */}
      <WorkRail
        count={projects.length + 1}
        head={
          <div className={`${s.shell} flex flex-col gap-6`}>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className={`${s.mono} text-ink/50`}>Selected work</p>
                <h2 id="work-title" className={`${s.display} mt-5 text-[clamp(2.4rem,5vw,4.6rem)]`}>
                  {home.workTitle}
                </h2>
              </div>
              <Link href="/work" className={s.btn}>
                All case studies <ArrowRight size={16} aria-hidden />
              </Link>
            </div>
            <div className={`${s.progress} hidden lg:block`} aria-hidden />
          </div>
        }
      >
        {projects.map((p, i) => {
          const [ax, ay] = ART[i % ART.length];
          return (
            <Link key={p.slug} href={`/work/${p.slug}`} className={s.card} data-spot style={vars({ "--ax": ax, "--ay": ay })}>
              <span className={s.cardGlow} aria-hidden />
              <span className={s.cardArt} aria-hidden />
              <span className={`${s.mono} flex justify-between gap-4 text-ink/55`}>
                <span>{p.industry}</span>
                <span>{p.country}</span>
              </span>
              <span className="mt-auto block pt-16">
                <span className={`${s.display} ${s.cardClient} block`}>{p.client}</span>
                <span className="mt-3 block text-sm text-ink/50">{p.sector}</span>
                <span className="mt-5 block max-w-[40ch] leading-relaxed text-ink/75">{p.summary}</span>
              </span>
              <span className="mt-7 flex items-end justify-between gap-4">
                <span className="flex flex-wrap gap-2">
                  {p.pillars.slice(0, 2).map((slug) => {
                    const name = pillarName(slug);
                    return name ? (
                      <span key={slug} className={s.tag}>
                        {name}
                      </span>
                    ) : null;
                  })}
                </span>
                <span className={s.arrowDisc} aria-hidden>
                  <ArrowRight size={18} />
                </span>
              </span>
            </Link>
          );
        })}
        <Link href="/work" className={`${s.card} ${s.cardEnd}`} data-spot>
          <span className={`${s.mono} text-ink/50`}>More work</span>
          <span className={`${s.display} ${s.cardClient} mt-5 block`}>
            See every
            <br />
            case study
          </span>
          <span className={`${s.arrowDisc} mt-10`} aria-hidden>
            <ArrowRight size={18} />
          </span>
        </Link>
      </WorkRail>

      {/* Industries */}
      <section className="border-t border-white/10 py-28 md:py-40" aria-labelledby="industries-title">
        <div className={`${s.shell} grid gap-14 lg:grid-cols-12`}>
          <div className="lg:col-span-4">
            <p className={`${s.mono} text-ink/50`}>Industries</p>
            <h2 id="industries-title" className={`${s.display} mt-6 text-[clamp(2.4rem,4.6vw,4.4rem)]`} data-cine>
              <Lines lines={toLines(home.industriesTitle, 11)} />
            </h2>
            <p className="mt-6 max-w-[34ch] text-ink/60" data-cine="fade">
              {home.industriesLead}
            </p>
          </div>
          <ul className="grid gap-x-12 sm:grid-cols-2 lg:col-span-8">
            {industries.map((ind, i) => (
              <li key={ind.slug} data-cine="fade" style={vars({ "--d": i % 2 })}>
                <Link href={`/industries/${ind.slug}`} className={s.indLink}>
                  <span>{ind.name}</span>
                  <ArrowUpRight size={22} aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Proof: shown only once real logos, numbers and quotes are approved in the admin. */}
      {clients.length > 0 ? (
        <Section eyebrow="Clients" title="Trusted by teams across sectors">
          <ClientLogos clients={clients} />
        </Section>
      ) : (
        <div className="inner">
          <DevNote>client logos approved for display (Admin, Home page). The clients section is hidden until then.</DevNote>
        </div>
      )}
      {stats.length > 0 && (
        <Section tone="grey">
          <Stats items={stats} />
        </Section>
      )}
      {quotes.length > 0 ? (
        <Section tone="dark" eyebrow="Clients" title="In their words">
          <Testimonials items={quotes} />
        </Section>
      ) : (
        <div className="inner">
          <DevNote>client testimonials (Admin, Testimonials). The section is hidden until at least one is published.</DevNote>
        </div>
      )}

      <Section
        tone="grey"
        eyebrow="Insights"
        title={home.insightsTitle}
        action={
          <Link href="/insights" className="btn-outline">
            All insights <ArrowRight size={16} aria-hidden />
          </Link>
        }
      >
        <PostCards items={insightCards(articles)} />
      </Section>

      {home.faqs.length > 0 && (
        <Section eyebrow="Questions" title="What clients usually ask first">
          <Faqs faqs={home.faqs} />
        </Section>
      )}

      <ClosingCall line={home.closingTitle} lead={home.closingLead} />
    </>
  );
}
