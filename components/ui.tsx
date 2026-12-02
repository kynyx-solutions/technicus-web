import { ArrowRight, ArrowUpRight, BrainCircuit, CloudCog, Code2, Compass, LifeBuoy, PenTool, TrendingUp, type LucideIcon } from "lucide-react";
import Link from "next/link";
import type { CSSProperties, ReactNode } from "react";
import { Art, PILLAR_ART, type ArtKind } from "@/components/art";
import { ClosingCall as ClosingStage } from "@/components/cinematic/client";
import { Lines } from "@/components/cinematic/parts";
import s from "@/components/cinematic/styles";
import type { Faq, Step } from "@/content/copy/types";

/*
  The building blocks of every inner page, in the cinematic brand language:
  a dark stage tinted with brand indigo, headlines in Instrument Sans, sky
  for accents and red for the primary action. Tokens live in app/globals.css,
  the cinematic components in components/cinematic.
*/

const vars = (v: Record<string, string | number>) => v as CSSProperties;

/* ---------- Small pieces ---------- */

export function Arrow({ className = "" }: { className?: string }) {
  return <ArrowRight aria-hidden className={`h-[1.05em] w-[1.05em] ${className}`} />;
}

/** "Learn more" with an arrow that slides on hover. */
export function MoreLink({ label = "Learn more", className = "" }: { label?: string; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 text-[0.9rem] font-medium text-blue ${className}`}>
      {label}
      <Arrow className="transition-transform duration-500 ease-(--ease-out-expo) group-hover:translate-x-1.5" />
    </span>
  );
}

/** A round arrow at the end of rows and cards. Fills with sky on hover. */
export function ArrowCircle({ className = "" }: { tone?: "dark" | "light"; className?: string }) {
  return (
    <span
      aria-hidden
      className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-ink/20 text-ink transition-[background-color,border-color,color] duration-500 group-hover:border-blue group-hover:bg-blue group-hover:text-paper ${className}`}
    >
      <ArrowRight size={18} className="transition-transform duration-500 ease-(--ease-out-expo) group-hover:-rotate-45" />
    </span>
  );
}

export function TalkButton({ label = "Talk to us" }: { tone?: "dark" | "light"; label?: string }) {
  return (
    <Link href="/contact" className="btn-dark">
      {label} <Arrow />
    </Link>
  );
}

/** A note for the team, shown only while developing. Never in a production build. */
export function DevNote({ children }: { children: ReactNode }) {
  if (process.env.NODE_ENV === "production") return null;
  return <p className="my-8 rounded-xl border border-dashed border-blue/50 bg-blue/5 px-4 py-3 font-mono text-xs leading-relaxed text-ink">Needs content: {children}</p>;
}

export type Crumb = { href: string; name: string };

function Breadcrumbs({ crumbs }: { crumbs: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb" className={`${s.mono} text-ink/45`}>
      <ol className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <li>
          <Link href="/" className="transition-colors hover:text-ink">
            Home
          </Link>
        </li>
        {crumbs.map((c, i) => (
          <li key={c.href} className="flex items-center gap-3">
            <span aria-hidden className="text-ink/25">
              /
            </span>
            {i === crumbs.length - 1 ? (
              <span aria-current="page" className="text-ink/80">
                {c.name}
              </span>
            ) : (
              <Link href={c.href} className="transition-colors hover:text-ink">
                {c.name}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

/* ---------- Page sections ---------- */

type Tone = "light" | "dark" | "grey";

const toneClass: Record<Tone, string> = {
  light: "bg-paper",
  grey: "bg-mist",
  dark: "bg-navy",
};

/** Rings and nodes that turn slowly behind inner-page heroes: the network
 *  motif from the home page, in two dimensions. */
function HeroRings() {
  return (
    <svg viewBox="0 0 600 600" aria-hidden className="slow-turn h-full w-full">
      <circle cx="300" cy="300" r="298" fill="none" stroke="rgba(243,243,250,0.08)" />
      <circle cx="300" cy="300" r="230" fill="none" stroke="rgba(243,243,250,0.07)" strokeDasharray="2 7" />
      <circle cx="300" cy="300" r="160" fill="none" stroke="rgba(18,180,242,0.16)" />
      <circle cx="300" cy="300" r="90" fill="none" stroke="rgba(243,243,250,0.06)" />
      <circle cx="300" cy="2" r="4" fill="#12b4f2" />
      <circle cx="300" cy="2" r="16" fill="#12b4f2" opacity="0.18" />
      <circle cx="70" cy="300" r="3" fill="#de1e24" />
      <circle cx="460" cy="300" r="2.5" fill="rgba(243,243,250,0.7)" />
      <circle cx="300" cy="530" r="3" fill="#12b4f2" opacity="0.7" />
      <path d="M300 2 L460 300 L300 530 L70 300 Z" fill="none" stroke="rgba(18,180,242,0.12)" />
    </svg>
  );
}

/** The heading, word by word, each rising out of its own mask. */
function HeroTitle({ title, small }: { title: string; small: boolean }) {
  const words = title.split(/\s+/).filter(Boolean);
  return (
    <h1 className={`${small ? "display-sm" : "display"} max-w-[18ch]`}>
      {words.map((w, i) => (
        <span key={`${w}-${i}`}>
          <span className="mask-word">
            <span style={vars({ "--i": i })}>{w}</span>
          </span>
          {i < words.length - 1 ? " " : ""}
        </span>
      ))}
    </h1>
  );
}

/**
 * The top of every inner page: brand glows and slowly turning rings on the
 * dark stage, breadcrumbs and a label, the heading rising word by word, then
 * the lead and the actions.
 */
export function Hero({
  eyebrow,
  title,
  lead,
  crumbs,
  actions,
  children,
}: {
  eyebrow?: string;
  title: string;
  lead?: string;
  crumbs?: Crumb[];
  /** "Talk to us" and "See our work" buttons. */
  actions?: boolean;
  /** Kept for older call sites. */
  tone?: "light" | "dark";
  align?: "center" | "left";
  art?: ArtKind;
  media?: ReactNode;
  children?: ReactNode;
}) {
  const small = Boolean(crumbs);
  return (
    <section data-tone="dark" className="relative isolate -mt-[72px] overflow-hidden bg-paper pt-[72px]">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(45% 60% at 82% 30%, rgba(49,40,127,0.6), transparent 70%), radial-gradient(30% 40% at 78% 26%, rgba(18,180,242,0.12), transparent 70%), radial-gradient(25% 30% at 95% 70%, rgba(222,30,36,0.06), transparent 70%)",
        }}
      />
      <div aria-hidden className="pointer-events-none absolute top-1/2 -right-[12%] -z-10 hidden aspect-square w-[52vw] max-w-[760px] -translate-y-1/2 opacity-80 md:block">
        <HeroRings />
      </div>
      <div className="grid-pattern pointer-events-none absolute inset-0 -z-10 opacity-40 [mask-image:radial-gradient(ellipse_60%_70%_at_80%_30%,black,transparent)]" />
      <div className={`shell ${small ? "pt-14 pb-16 md:pt-20 md:pb-24" : "pt-20 pb-20 md:pt-32 md:pb-28"}`}>
        <div className="flex flex-col gap-5">
          {crumbs && (
            <div className="hero-in" style={vars({ "--i": 0 })}>
              <Breadcrumbs crumbs={crumbs} />
            </div>
          )}
          {eyebrow && (
            <p className="label hero-in text-ink/70" style={vars({ "--i": 0 })}>
              {eyebrow}
            </p>
          )}
        </div>
        <div className="mt-8 md:mt-10">
          <HeroTitle title={title} small={small} />
        </div>
        {(lead || actions) && (
          <div className="mt-10 grid gap-8 md:mt-12 md:grid-cols-12 md:items-end">
            {lead && (
              <p className="lead hero-in max-w-[46ch] text-ink/70 md:col-span-7" style={vars({ "--i": 1 })}>
                {lead}
              </p>
            )}
            {actions && (
              <div className="hero-in flex flex-wrap gap-3 md:col-span-5 md:justify-end" style={vars({ "--i": 2 })}>
                <TalkButton />
                <Link href="/work" className="btn-outline">
                  See our work
                </Link>
              </div>
            )}
          </div>
        )}
        {children && (
          <div className="hero-in" style={vars({ "--i": 3 })}>
            {children}
          </div>
        )}
      </div>
      <div aria-hidden className="shell">
        <div className="rule-draw h-px bg-line" />
      </div>
    </section>
  );
}

/** A page section: label, heading and lead on the left, an action on the right. */
export function Section({
  id,
  title,
  lead,
  action,
  children,
  tone = "light",
  center,
  eyebrow,
}: {
  id?: string;
  title?: string;
  lead?: string;
  action?: ReactNode;
  children?: ReactNode;
  tone?: Tone;
  wide?: boolean;
  center?: boolean;
  eyebrow?: string;
}) {
  const dark = tone === "dark";
  return (
    <section id={id} data-tone="dark" className={`relative isolate overflow-hidden ${toneClass[tone]} py-20 text-ink md:py-28`}>
      {dark && <div aria-hidden className="pointer-events-none absolute -top-40 left-1/2 -z-10 h-80 w-[60rem] -translate-x-1/2 rounded-full bg-brand-indigo/45 blur-3xl" />}
      <div className="inner">
        {(title || lead || eyebrow) && (
          <header className={`mb-12 md:mb-16 ${center ? "mx-auto max-w-3xl text-center" : "flex flex-wrap items-end justify-between gap-x-10 gap-y-6"}`}>
            <div className={center ? "" : "max-w-3xl"}>
              {eyebrow && (
                <p className={`label mb-6 text-ink/60 ${center ? "justify-center" : ""}`} data-reveal>
                  {eyebrow}
                </p>
              )}
              {title && (
                <h2 className="h2" data-reveal>
                  {title}
                </h2>
              )}
              {lead && (
                <p className={`lead mt-5 text-muted ${center ? "mx-auto max-w-2xl" : "max-w-2xl"}`} data-reveal>
                  {lead}
                </p>
              )}
            </div>
            {action && <div data-reveal>{action}</div>}
          </header>
        )}
        {children}
      </div>
    </section>
  );
}

/** A label on the left and a large statement on the right. */
export function Intro({ label, text, children }: { label: string; text: string; children?: ReactNode }) {
  return (
    <div className="grid gap-6 md:grid-cols-12 md:gap-10">
      <p className="label pt-3 text-ink/60 md:col-span-3" data-reveal>
        {label}
      </p>
      <div className="md:col-span-9">
        <p className="max-w-[30ch] font-heading text-[1.8rem] leading-[1.18] font-medium tracking-[-0.035em] md:text-[2.6rem]" data-reveal>
          {text}
        </p>
        {children}
      </div>
    </div>
  );
}

export function Prose({ paragraphs }: { paragraphs: string[] }) {
  return (
    <div className="max-w-[44rem] space-y-5 text-[1.05rem] leading-relaxed text-ink/70 md:text-lg">
      {paragraphs.map((p) => (
        <p key={p} data-reveal>
          {p}
        </p>
      ))}
    </div>
  );
}

/* ---------- Services ---------- */

export type StackItem = {
  href: string;
  title: string;
  text: string;
  /** Position in content/services.ts, which picks the icon. */
  index: number;
  links?: { href: string; name: string }[];
};

const PILLAR_ICONS: LucideIcon[] = [Compass, PenTool, Code2, BrainCircuit, CloudCog, TrendingUp, LifeBuoy];

/** The service areas as cards. Their edge lights up in sky where the pointer is. */
export function ServiceStack({ items }: { items: StackItem[] }) {
  return (
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((item) => {
        const Icon = PILLAR_ICONS[item.index % PILLAR_ICONS.length];
        return (
          <li key={item.href} data-reveal className="flex">
            <div className="card-press group flex w-full flex-col p-7">
              <div className="flex items-start justify-between">
                <span className="grid size-12 place-items-center rounded-full border border-blue/30 bg-blue/10 text-blue">
                  <Icon size={22} strokeWidth={1.6} aria-hidden />
                </span>
                <ArrowCircle />
              </div>
              <h3 className="mt-12 font-heading text-[1.55rem] leading-[1.08] font-medium tracking-[-0.03em]">
                <Link href={item.href} className="after:absolute after:inset-0">
                  {item.title}
                </Link>
              </h3>
              <p className="mt-3 text-[0.95rem] leading-relaxed text-muted">{item.text}</p>
              {item.links && (
                <ul className="relative z-10 mt-6 space-y-1.5 border-t border-line pt-5 text-[0.86rem]">
                  {item.links.slice(0, 4).map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="text-ink/70 transition-colors hover:text-blue">
                        {l.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </li>
        );
      })}
      <li data-reveal className="flex">
        <div className="relative isolate flex w-full flex-col justify-between overflow-hidden rounded-2xl bg-brand-indigo p-7">
          <div aria-hidden className="pointer-events-none absolute -right-16 -bottom-16 -z-10 size-64 rounded-full bg-brand-sky/30 blur-3xl" />
          <p className={`${s.mono} text-ink/70`}>Where to start</p>
          <div className="mt-12">
            <h3 className="font-heading text-[1.55rem] leading-[1.08] font-medium tracking-[-0.03em]">Not sure which of these you need?</h3>
            <p className="mt-3 text-[0.95rem] leading-relaxed text-ink/75">Describe the problem. We will tell you plainly which mix fits, and what it would take.</p>
            <Link href="/contact" className="btn-dark mt-7">
              Talk to us <Arrow />
            </Link>
          </div>
        </div>
      </li>
    </ul>
  );
}

/* ---------- Lists ---------- */

export type RowItem = { href: string; title: string; text?: string; meta?: string; links?: { href: string; name: string }[] };

/** An index: rows on hairlines, each a link. The title slides on hover. */
export function Rows({ items }: { items: RowItem[] }) {
  return (
    <ul className="border-t border-line">
      {items.map((item) => (
        <li key={item.href} data-reveal className="border-b border-line">
          <Link href={item.href} className="group relative isolate grid gap-3 overflow-hidden py-7 md:grid-cols-12 md:gap-10 md:py-9">
            <span aria-hidden className="absolute inset-0 -z-10 origin-left scale-x-0 bg-gradient-to-r from-blue/10 to-transparent transition-transform duration-700 ease-(--ease-out-expo) group-hover:scale-x-100" />
            <div className="md:col-span-5">
              <span className="block font-heading text-[1.65rem] leading-[1.08] font-medium tracking-[-0.03em] transition-transform duration-500 ease-(--ease-out-expo) group-hover:translate-x-2 md:text-[2rem]">
                {item.title}
              </span>
              {item.meta && <span className={`${s.mono} mt-3 block text-ink/45`}>{item.meta}</span>}
            </div>
            <div className="flex items-start justify-between gap-8 md:col-span-7">
              {item.text && <span className="max-w-xl text-ink/65">{item.text}</span>}
              <ArrowCircle className="hidden md:inline-flex" />
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export type CardItem = { href: string; title: string; text?: string; meta?: string; image?: string };

/** Link cards. */
export function Cards({ items, columns = 3 }: { items: CardItem[]; columns?: 2 | 3 | 4 }) {
  const cols = { 2: "md:grid-cols-2", 3: "md:grid-cols-2 lg:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4" }[columns];
  return (
    <ul className={`grid gap-4 ${cols}`}>
      {items.map((item) => (
        <li key={item.href} data-reveal className="flex">
          <Link href={item.href} className="card-press group flex w-full flex-col p-7">
            {item.meta && <span className={`${s.mono} mb-4 text-ink/45`}>{item.meta}</span>}
            <span className="flex items-start justify-between gap-4">
              <span className="block font-heading text-[1.3rem] leading-[1.15] font-medium tracking-[-0.025em]">{item.title}</span>
              <ArrowUpRight size={20} aria-hidden className="shrink-0 text-ink/40 transition-[color,transform] duration-500 ease-(--ease-out-expo) group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-blue" />
            </span>
            {item.text && <span className="mt-3 block text-[0.95rem] leading-relaxed text-muted">{item.text}</span>}
            <MoreLink className="mt-auto pt-8" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Article cards: a picture, then the title. */
export function PostCards({ items }: { items: CardItem[] }) {
  return (
    <ul className="grid gap-4 md:grid-cols-3">
      {items.map((item, i) => (
        <li key={item.href} data-reveal className="flex">
          <Link href={item.href} className="card-press group flex w-full flex-col">
            <span className="relative block aspect-[16/10] overflow-hidden bg-sky">
              {item.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={item.image} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-1000 ease-(--ease-out-expo) group-hover:scale-[1.04]" />
              ) : (
                <Art kind={PILLAR_ART[(i + 2) % PILLAR_ART.length]} tone="dark" className="absolute inset-0 h-full w-full p-6 transition-transform duration-1000 ease-(--ease-out-expo) group-hover:scale-[1.04]" />
              )}
            </span>
            <span className="flex flex-1 flex-col p-7">
              {item.meta && <span className={`${s.mono} text-ink/45`}>{item.meta}</span>}
              <span className="mt-3 block font-heading text-[1.35rem] leading-[1.15] font-medium tracking-[-0.025em]">{item.title}</span>
              <MoreLink label="Read" className="mt-auto pt-6" />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export type WorkItem = { href: string; client: string; summary: string; meta: string };

// Where the glow sits on each case-study card, so no two look alike.
const GLOW = [
  ["82%", "12%"],
  ["18%", "16%"],
  ["70%", "88%"],
  ["30%", "80%"],
  ["88%", "50%"],
  ["50%", "8%"],
];

/** Case studies: a dark plate with a dot field and a brand glow, the client large. */
export function WorkGrid({ items }: { items: WorkItem[] }) {
  return (
    <ul className="grid gap-4 md:grid-cols-2">
      {items.map((item, i) => {
        const [ax, ay] = GLOW[i % GLOW.length];
        return (
          <li key={item.href} data-reveal className="flex">
            <Link href={item.href} className="card-press group flex min-h-[380px] w-full flex-col p-8 md:min-h-[440px]">
              <span
                aria-hidden
                className="grid-pattern pointer-events-none absolute inset-0 -z-10 opacity-60 transition-opacity duration-700 group-hover:opacity-100"
                style={{ maskImage: `radial-gradient(60% 60% at ${ax} ${ay}, black, transparent)`, WebkitMaskImage: `radial-gradient(60% 60% at ${ax} ${ay}, black, transparent)` }}
              />
              <span
                aria-hidden
                className="pointer-events-none absolute inset-0 -z-10 opacity-70 transition-opacity duration-700 group-hover:opacity-100"
                style={{ background: `radial-gradient(45% 55% at ${ax} ${ay}, rgba(49,40,127,0.7), transparent 70%), radial-gradient(20% 25% at ${ax} ${ay}, rgba(18,180,242,0.18), transparent 70%)` }}
              />
              <span className={`${s.mono} text-ink/50`}>{item.meta}</span>
              <span className="mt-auto block pt-16">
                <span className="block font-heading text-[clamp(2.2rem,4vw,3.4rem)] leading-[0.95] font-medium tracking-[-0.045em]">{item.client}</span>
                <span className="mt-5 block max-w-[40ch] leading-relaxed text-ink/70">{item.summary}</span>
              </span>
              <span className="mt-8 flex items-center justify-between">
                <MoreLink label="View case study" />
                <ArrowCircle />
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/** Stages or principles as cards. No numbers: each opens with a short sky
 *  rule that grows on hover. */
export function Steps({ steps }: { steps: Step[] }) {
  return (
    <ul className={`grid gap-4 md:grid-cols-2 ${steps.length % 4 === 0 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
      {steps.map((step) => (
        <li key={step.title} data-reveal className="group card flex flex-col p-7 transition-colors duration-500 hover:bg-sky">
          <span aria-hidden className="block h-0.5 w-10 rounded-full bg-blue shadow-[0_0_14px_rgba(18,180,242,0.7)] transition-[width] duration-700 ease-(--ease-out-expo) group-hover:w-20" />
          <h3 className="mt-10 font-heading text-[1.55rem] leading-[1.08] font-medium tracking-[-0.03em]">{step.title}</h3>
          <p className="mt-3 text-[0.95rem] leading-relaxed text-muted">{step.text}</p>
        </li>
      ))}
    </ul>
  );
}

export function Features({ items, columns = 2 }: { items: Step[]; columns?: 2 | 4 }) {
  return (
    <ul className={`grid gap-x-10 gap-y-10 ${columns === 4 ? "sm:grid-cols-2 lg:grid-cols-4" : "md:grid-cols-2"}`}>
      {items.map((item) => (
        <li key={item.title} data-reveal className="border-t border-line pt-6">
          <h3 className="h3">{item.title}</h3>
          <p className="mt-2 text-ink/65">{item.text}</p>
        </li>
      ))}
    </ul>
  );
}

export function Faqs({ faqs }: { faqs: Faq[] }) {
  return (
    <div className="border-t border-line">
      {faqs.map((faq) => (
        <details key={faq.q} className="group border-b border-line" data-reveal>
          <summary className="flex cursor-pointer list-none items-center justify-between gap-8 py-6 font-heading text-[1.15rem] font-medium tracking-[-0.02em] transition-colors duration-200 hover:text-blue md:text-[1.35rem] [&::-webkit-details-marker]:hidden">
            {faq.q}
            <span aria-hidden className="relative grid size-10 shrink-0 place-items-center rounded-full border border-ink/20 transition-colors duration-300 group-open:border-blue group-open:bg-blue group-open:text-paper">
              <span className="absolute h-px w-3.5 bg-current" />
              <span className="absolute h-3.5 w-px bg-current transition-transform duration-500 ease-(--ease-out-expo) group-open:scale-y-0" />
            </span>
          </summary>
          <p className="max-w-3xl pb-7 leading-relaxed text-muted">{faq.a}</p>
        </details>
      ))}
    </div>
  );
}

export function Tags({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((item) => (
        <li key={item} data-reveal className="rounded-full border border-line bg-white/[0.03] px-4 py-2 text-[0.9rem] text-ink/80">
          {item}
        </li>
      ))}
    </ul>
  );
}

export function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="border-t border-line">
      {items.map((item) => (
        <li key={item} data-reveal className="flex gap-4 border-b border-line py-4 text-[1.02rem] text-ink/85">
          <span aria-hidden className="mt-[0.6em] size-1.5 shrink-0 rounded-full bg-blue shadow-[0_0_10px_rgba(18,180,242,0.8)]" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function Stats({ items }: { items: { value: number; suffix?: string; label: string }[] }) {
  if (items.length === 0) return null;
  return (
    <ul className="grid border-t border-line sm:grid-cols-2 lg:grid-cols-4">
      {items.map((st) => (
        <li key={st.label} data-reveal className="border-b border-line py-8 sm:pr-8 lg:border-b-0 lg:border-l lg:pl-8 lg:first:border-l-0 lg:first:pl-0">
          <p className="font-heading text-[4rem] leading-none font-medium tracking-[-0.05em] tabular-nums">
            <span data-count={st.value}>{st.value}</span>
            <span className="text-blue">{st.suffix}</span>
          </p>
          <p className="mt-4 max-w-[16rem] text-[0.95rem] text-muted">{st.label}</p>
        </li>
      ))}
    </ul>
  );
}

/** Closes every page except Contact: a horizon of brand light rises as it comes into view. */
export function ClosingCall({
  line = "Have something worth building?",
  lead = "Tell us where you are and what you need. We will come back to you with a clear next step.",
}: {
  line?: string;
  lead?: string;
}) {
  // Two balanced lines for the masked rise.
  const words = line.split(/\s+/);
  const cut = Math.ceil(words.length / 2);
  const lines = words.length > 3 ? [words.slice(0, cut).join(" "), words.slice(cut).join(" ")] : [line];
  return (
    <ClosingStage>
      <div className="shell relative py-32 text-center md:py-40">
        <p className={`${s.mono} text-ink/55`}>Start a conversation</p>
        <h2 id="cta-title" className={`${s.display} ${s.ctaTitle} mx-auto mt-8 max-w-[14ch]`} data-cine>
          <Lines lines={lines} />
        </h2>
        <p className="mx-auto mt-8 max-w-[46ch] text-lg text-ink/65" data-cine="fade">
          {lead}
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-3" data-cine="fade" style={vars({ "--d": 1 })}>
          <Link href="/contact" className={`${s.btn} ${s.btnAccent} px-7! py-4! text-base!`}>
            Talk to us <Arrow />
          </Link>
          <Link href="/services" className={`${s.btn} px-7! py-4! text-base!`}>
            Our services
          </Link>
        </div>
      </div>
    </ClosingStage>
  );
}
