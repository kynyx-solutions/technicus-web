"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import s from "./styles";
import { clamp, motionOn, onScrollFrame, pinProgress } from "./scroll";


/** Page-wide effects: entry reveals, card spotlights, dark overscroll.
 *  Re-scans on every page change, because it lives in the shared site chrome. */
export function CinematicMotion() {
  const pathname = usePathname();
  useEffect(() => {
    (window as Window & { __motionReady?: boolean }).__motionReady = true;
    const html = document.documentElement;
    const prevBg = html.style.background;
    html.style.background = "#07061a";

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.setAttribute("data-in", "");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -12% 0px" },
    );
    document.querySelectorAll("[data-cine]").forEach((el) => io.observe(el));

    // Pointer-tracked light on cards.
    const onMove = (e: PointerEvent) => {
      const card = (e.target as Element | null)?.closest<HTMLElement>("[data-spot]");
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    document.addEventListener("pointermove", onMove, { passive: true });

    return () => {
      io.disconnect();
      document.removeEventListener("pointermove", onMove);
      html.style.background = prevBg;
    };
  }, [pathname]);
  return null;
}

/** Writes pinned-scroll progress (0..1) to a CSS variable on the section. */
function usePinVar(name: string, extra?: (p: number, el: HTMLElement) => void) {
  const ref = useRef<HTMLElement>(null);
  const extraRef = useRef(extra);
  useEffect(() => {
    extraRef.current = extra;
  });
  useEffect(() => {
    if (!motionOn()) return;
    return onScrollFrame(() => {
      const el = ref.current;
      if (!el) return;
      const p = pinProgress(el);
      el.style.setProperty(name, p.toFixed(4));
      extraRef.current?.(p, el);
    });
  }, [name]);
  return ref;
}

export function Statement({ children, className }: { children: ReactNode; className?: string }) {
  const ref = usePinVar("--p");
  return (
    <section ref={ref} className={`${s.statement} ${className ?? ""}`} aria-label="Our view">
      {children}
    </section>
  );
}

type Practice = { slug: string; name: string; summary: string; capabilities: { slug: string; name: string }[] };

/** Practices: on large screens the stage is pinned and each practice takes it in turn. */
export function PracticeStage({ practices, intro }: { practices: Practice[]; intro: ReactNode }) {
  const count = practices.length;
  const [active, setActive] = useState(0);
  const ref = usePinVar("--sp", (p, el) => {
    const seg = clamp(p * count, 0, count - 0.0001);
    const i = Math.floor(seg);
    setActive((a) => (a === i ? a : i));
    el.style.setProperty("--fill", (seg - i).toFixed(3));
  });
  return (
    <section ref={ref} className={s.practices} style={{ ["--count" as string]: count }} aria-labelledby="practices-title">
      <div className={`${s.shell} ${s.pStage} relative py-24 lg:py-0`}>
        <Orbit />
        <div className="relative">
          {intro}
          <ul className={`${s.pList} mt-12`}>
            {practices.map((p, i) => (
              <li key={p.slug}>
                <Link
                  href={`/services/${p.slug}`}
                  className={s.pItem}
                  data-active={i === active}
                  style={i === active ? undefined : { ["--fill" as string]: i < active ? 1 : 0 }}
                >
                  <span className={s.pBar} aria-hidden />
                  {p.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div className={`${s.panels} relative mt-12 lg:mt-0`}>
          {practices.map((p, i) => (
            <article key={p.slug} className={s.panel} data-state={i === active ? "active" : i < active ? "past" : "next"}>
              <h3 className={`${s.display} ${s.panelName}`}>
                <span className={s.line}>
                  <span className={s.lineInner}>{p.name}</span>
                </span>
              </h3>
              <p className={`${s.panelFade} mt-6 max-w-[34ch] text-xl leading-snug text-white/70 md:text-2xl`} style={{ ["--d" as string]: 0 }}>
                {p.summary}
              </p>
              <ul className="mt-8 grid gap-x-10 sm:grid-cols-2">
                {p.capabilities.slice(0, 8).map((c, k) => (
                  <li key={c.slug} className={s.panelFade} style={{ ["--d" as string]: k + 1 }}>
                    <Link href={`/services/${p.slug}/${c.slug}`} className={s.capLink}>
                      {c.name}
                      <ArrowRight size={16} aria-hidden />
                    </Link>
                  </li>
                ))}
              </ul>
              <div className={`${s.panelFade} mt-8`} style={{ ["--d" as string]: 9 }}>
                <Link href={`/services/${p.slug}`} className={s.btn}>
                  Explore {p.name} <ArrowRight size={16} aria-hidden />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Decorative rings that turn as the practices go by. */
function Orbit() {
  return (
    <svg className={s.orbit} viewBox="0 0 400 400" aria-hidden>
      <circle cx="200" cy="200" r="199" fill="none" stroke="rgba(243,243,250,0.08)" />
      <circle cx="200" cy="200" r="150" fill="none" stroke="rgba(243,243,250,0.06)" strokeDasharray="2 6" />
      <circle cx="200" cy="200" r="100" fill="none" stroke="rgba(243,243,250,0.05)" />
      <circle cx="200" cy="1" r="3" fill="#12b4f2" />
      <circle cx="200" cy="1" r="12" fill="#12b4f2" opacity="0.18" />
      <circle cx="50" cy="200" r="2.5" fill="#de1e24" />
      <circle cx="350" cy="200" r="2" fill="rgba(243,243,250,0.6)" />
    </svg>
  );
}

/** Case studies: vertical scroll drives the track sideways while the stage is pinned. */
export function WorkRail({ count, head, children }: { count: number; head: ReactNode; children: ReactNode }) {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sec = section.current;
    const tr = track.current;
    if (!sec || !tr || !motionOn()) return;
    const mq = window.matchMedia("(min-width: 1024px)");
    let max = 0;
    let target = 0;
    let current = 0;
    let raf = 0;

    const measure = () => {
      if (!mq.matches) {
        sec.style.height = "";
        tr.style.transform = "";
        max = 0;
        return;
      }
      max = Math.max(0, tr.scrollWidth - window.innerWidth);
      sec.style.height = `${max + window.innerHeight}px`;
    };
    const step = () => {
      current += (target - current) * 0.14;
      if (Math.abs(target - current) < 0.3) current = target;
      tr.style.transform = `translate3d(${-current}px,0,0)`;
      raf = current === target ? 0 : requestAnimationFrame(step);
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(tr);
    mq.addEventListener("change", measure);
    const stop = onScrollFrame(() => {
      if (!max) return;
      const p = pinProgress(sec);
      sec.style.setProperty("--wp", p.toFixed(4));
      target = p * max;
      if (!raf) raf = requestAnimationFrame(step);
    });
    return () => {
      stop();
      ro.disconnect();
      mq.removeEventListener("change", measure);
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section ref={section} id="work" className={s.work} style={{ ["--count" as string]: count }} aria-labelledby="work-title">
      <div className={s.workStage}>
        {head}
        <div ref={track} className={s.track}>
          {children}
        </div>
      </div>
    </section>
  );
}

/** Closing call: the horizon glow rises as the section comes into view. */
export function ClosingCall({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!motionOn()) return;
    return onScrollFrame(() => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const p = clamp((window.innerHeight - r.top) / (window.innerHeight * 0.95));
      el.style.setProperty("--cp", p.toFixed(4));
    });
  }, []);
  return (
    <section ref={ref} className={s.cta} aria-labelledby="cta-title">
      <div className={s.horizon} aria-hidden />
      {children}
    </section>
  );
}
