import { CinematicMotion } from "@/components/cinematic/client";
import s from "@/components/cinematic/styles";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import { PageMotion } from "@/components/motion/page-motion";
import { getContactInfo } from "@/lib/cms";

/** Header, footer and motion around every public page, on the cinematic stage. */
export async function SiteChrome({ children }: { children: React.ReactNode }) {
  const contact = await getContactInfo();
  return (
    <div className={`${s.root} flex min-h-full flex-1 flex-col`}>
      <CinematicMotion />
      <Header contact={{ email: contact.email, phone: contact.phone, phoneHref: contact.phoneHref }} />
      {/* Room for the fixed header. Heroes pull back up underneath it (-mt-[72px]). */}
      <main id="content" className="relative flex-1 pt-[72px]">
        <PageMotion>{children}</PageMotion>
      </main>
      <Footer />
    </div>
  );
}
