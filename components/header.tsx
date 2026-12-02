"use client";

import { ArrowRight, ChevronDown, Menu as MenuIcon, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { onScrollFrame } from "@/components/cinematic/scroll";
import s from "@/components/cinematic/styles";
import { pillars } from "@/content/services";
import { aboutPages, industries, site } from "@/content/site";

type Menu = "services" | "industries" | "about" | null;

const directLinks = [
  { href: "/work", name: "Work" },
  { href: "/insights", name: "Insights" },
  { href: "/careers", name: "Careers" },
];

/**
 * The full Technicus Infotech logo: the "ti" mark with the lettering. On the
 * dark site it uses the reversed version, where only the brand indigo turns
 * white (public/brand/technicus-logo-reversed.png); the original colours are
 * in technicus-logo.png for light backgrounds. Source: the client's logo file,
 * 343x121, so keep it at header and footer sizes.
 */
export function Logo({ className = "", size = "md" }: { light?: boolean; className?: string; size?: "md" | "lg" }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/brand/technicus-logo-reversed.png"
      alt={`${site.name} Infotech`}
      width={343}
      height={121}
      className={`${size === "lg" ? "h-14" : "h-10 md:h-11"} w-auto transition-transform duration-500 ease-(--ease-out-expo) hover:scale-[1.03] ${className}`}
    />
  );
}

/**
 * Transparent over the hero, frosted dark once the page scrolls, hidden while
 * scrolling down and back on scroll up. Drop-down panels grow from the bar.
 */
export function Header({ contact }: { contact: { email: string; phone: string; phoneHref: string } }) {
  const pathname = usePathname();
  const ref = useRef<HTMLElement>(null);
  const [menu, setMenu] = useState<Menu>(null);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    let lastY = window.scrollY;
    return onScrollFrame(() => {
      const el = ref.current;
      if (!el) return;
      const y = window.scrollY;
      el.dataset.solid = String(y > 40);
      if (Math.abs(y - lastY) > 6) {
        el.dataset.hidden = String(y > lastY && y > 600);
        lastY = y;
      }
    });
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenu(null);
        setMobileOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    document.documentElement.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [mobileOpen]);

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const navLink = (active: boolean) => `${s.navLink} inline-flex items-center gap-1 py-2 ${active ? "!text-ink" : ""}`;

  const trigger = (id: Exclude<Menu, null>, label: string, base: string) => (
    <button
      type="button"
      aria-expanded={menu === id}
      aria-controls={`menu-${id}`}
      onMouseEnter={() => setMenu(id)}
      onFocus={() => setMenu(id)}
      onClick={() => setMenu(menu === id ? null : id)}
      className={navLink(isActive(base) || menu === id)}
    >
      {label}
      <ChevronDown size={14} aria-hidden className={`transition-transform duration-500 ease-(--ease-out-expo) ${menu === id ? "rotate-180" : ""}`} />
    </button>
  );

  // The outer layer pads the gap under the bar, so the pointer can travel to
  // the panel without it closing.
  const panelWrap = "absolute inset-x-0 top-full hidden lg:block";
  const panel = "materialize material-thick border-y border-line";
  const panelHead = (title: string, text: string, href: string, label: string) => (
    <div className="col-span-4 flex flex-col items-start">
      <p className="label text-ink/70">{title}</p>
      <p className="mt-5 max-w-[30ch] text-[0.95rem] leading-relaxed text-muted">{text}</p>
      <Link href={href} className="btn-outline mt-7 !h-10 !px-5 !text-[0.85rem]">
        {label} <ArrowRight size={15} aria-hidden />
      </Link>
    </div>
  );

  const closeOnLink = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest("a")) {
      setMenu(null);
      setMobileOpen(false);
    }
  };

  return (
    <>
    <header
      ref={ref}
      className={s.header}
      data-solid={menu || mobileOpen ? "true" : undefined}
      onMouseLeave={() => setMenu(null)}
      // Close every menu when a link inside the header is followed.
      onClick={closeOnLink}
    >
      <a href="#content" className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-paper">
        Skip to content
      </a>

      <div className={`${s.shell} flex h-[72px] items-center justify-between gap-6`}>
        <Link href="/" aria-label={`${site.name} home`} onMouseEnter={() => setMenu(null)}>
          <Logo />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-8 text-[0.92rem] lg:flex">
          {trigger("services", "Services", "/services")}
          {trigger("industries", "Industries", "/industries")}
          {directLinks.map((l) => (
            <Link key={l.href} href={l.href} aria-current={isActive(l.href) ? "page" : undefined} className={navLink(isActive(l.href))} onMouseEnter={() => setMenu(null)}>
              {l.name}
            </Link>
          ))}
          {trigger("about", "About", "/about")}
        </nav>

        <div className="flex items-center gap-3">
          {/* Wrapped: the cinematic button style sets its own display, which would override "hidden". */}
          <span className="hidden sm:block">
            <Link href="/contact" className={`${s.btn} ${s.btnAccent}`} onMouseEnter={() => setMenu(null)}>
              Contact us <ArrowRight size={16} aria-hidden />
            </Link>
          </span>
          <button
            type="button"
            className="grid size-11 place-items-center rounded-full border border-white/20 transition-transform duration-200 active:scale-90 lg:hidden"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            onClick={() => setMobileOpen(!mobileOpen)}
          >
            {mobileOpen ? <X size={18} aria-hidden /> : <MenuIcon size={18} aria-hidden />}
          </button>
        </div>
      </div>

      {/* Laptop: drop-down panels */}
      {menu === "services" && (
        <div id="menu-services" className={panelWrap}>
          <div className={panel}>
            <div className={`${s.shell} grid grid-cols-12 gap-10 py-12`}>
              {panelHead("Services", "Seven practices that work as one team, from the first decision to the system that runs it.", "/services", "All services")}
              <div className="col-span-8 grid grid-cols-3 gap-x-10 gap-y-9">
                {pillars.map((p) => (
                  <div key={p.slug}>
                    <Link href={`/services/${p.slug}`} className="font-heading text-[1.15rem] tracking-[-0.02em] text-ink transition-colors hover:text-blue">
                      {p.name}
                    </Link>
                    <ul className="mt-3 space-y-1.5 text-[0.87rem] text-muted">
                      {p.capabilities.map((c) => (
                        <li key={c.slug}>
                          <Link href={`/services/${p.slug}/${c.slug}`} className="transition-colors hover:text-ink">
                            {c.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {menu === "industries" && (
        <div id="menu-industries" className={panelWrap}>
          <div className={panel}>
            <div className={`${s.shell} grid grid-cols-12 gap-10 py-12`}>
              {panelHead("Industries", "The same engineering discipline, applied with knowledge of how each sector works.", "/industries", "All industries")}
              <ul className="col-span-8 grid grid-cols-3 gap-x-10 gap-y-4">
                {industries.map((i) => (
                  <li key={i.slug}>
                    <Link href={`/industries/${i.slug}`} className="font-heading text-[1.15rem] tracking-[-0.02em] text-ink transition-colors hover:text-blue">
                      {i.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {menu === "about" && (
        <div id="menu-about" className={panelWrap}>
          <div className={panel}>
            <div className={`${s.shell} grid grid-cols-12 gap-10 py-12`}>
              {panelHead("About", "Who we are, how we work and where to find us.", "/about", "About Technicus")}
              <ul className="col-span-8 grid grid-cols-3 gap-x-10 gap-y-4">
                {aboutPages.map((p) => (
                  <li key={p.href}>
                    <Link href={p.href} className="font-heading text-[1.15rem] tracking-[-0.02em] text-ink transition-colors hover:text-blue">
                      {p.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

    </header>

      {/* Phone and tablet: a full-screen sheet. Kept outside the header,
          whose frosted blur would otherwise trap a fixed child inside it. */}
      {mobileOpen && (
        <div id="mobile-menu" onClick={closeOnLink} className="z-40 materialize fixed inset-x-0 top-[72px] bottom-0 overflow-y-auto border-t border-line bg-paper px-[clamp(16px,4vw,56px)] pt-4 pb-10 lg:hidden">
          <nav aria-label="Main" className="font-heading text-[1.9rem] leading-tight tracking-[-0.03em] text-ink">
            <details className="border-b border-line">
              <summary className="flex cursor-pointer list-none items-center justify-between py-4">
                Services <ChevronDown size={20} aria-hidden />
              </summary>
              <div className="space-y-5 pb-6 font-sans text-[0.95rem] tracking-normal">
                {pillars.map((p) => (
                  <div key={p.slug}>
                    <Link href={`/services/${p.slug}`} className="font-medium text-ink">
                      {p.name}
                    </Link>
                    <ul className="mt-1.5 space-y-1 text-muted">
                      {p.capabilities.map((c) => (
                        <li key={c.slug}>
                          <Link href={`/services/${p.slug}/${c.slug}`}>{c.name}</Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
                <Link href="/services" className="block font-medium text-blue">
                  All services →
                </Link>
              </div>
            </details>
            <details className="border-b border-line">
              <summary className="flex cursor-pointer list-none items-center justify-between py-4">
                Industries <ChevronDown size={20} aria-hidden />
              </summary>
              <ul className="space-y-1.5 pb-6 font-sans text-[0.95rem] tracking-normal text-muted">
                {industries.map((i) => (
                  <li key={i.slug}>
                    <Link href={`/industries/${i.slug}`}>{i.name}</Link>
                  </li>
                ))}
              </ul>
            </details>
            {directLinks.map((l) => (
              <Link key={l.href} href={l.href} className="block border-b border-line py-4">
                {l.name}
              </Link>
            ))}
            <details className="border-b border-line">
              <summary className="flex cursor-pointer list-none items-center justify-between py-4">
                About <ChevronDown size={20} aria-hidden />
              </summary>
              <ul className="space-y-1.5 pb-6 font-sans text-[0.95rem] tracking-normal text-muted">
                {aboutPages.map((p) => (
                  <li key={p.href}>
                    <Link href={p.href}>{p.name}</Link>
                  </li>
                ))}
              </ul>
            </details>
          </nav>
          <div className="mt-10 space-y-4">
            <Link href="/contact" className={`${s.btn} ${s.btnAccent}`}>
              Contact us <ArrowRight size={16} aria-hidden />
            </Link>
            <div className="grid gap-1 pt-2 text-[0.95rem] text-muted">
              <a href={`mailto:${contact.email}`}>{contact.email}</a>
              <a href={contact.phoneHref}>{contact.phone}</a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
