import { HelpButton } from "@/components/help-button";
import { SiteHeader } from "@/components/site-header";
import { ContactSection } from "@/features/contact/contact-section";
import { BackToTop } from "@/features/home/back-to-top";
import { Hero } from "@/features/home/hero";
import { getCatalog } from "@/lib/supabase/catalog";
import { getOffers } from "@/lib/supabase/plans";
import { Faq, Highlights, Pricing, Steps } from "@/features/home/sections";

export default async function HomePage() {
  const [catalog, offers] = await Promise.all([getCatalog(), getOffers()]);
  const templates = catalog.filter((t) => t.visible);
  return (
    <>
      <SiteHeader />
      <main>
        <Hero templates={templates} />
        <Steps />
        <Highlights />
        <Pricing freeTemplates={templates.filter((t) => t.free).map((t) => t.name)} offers={offers} />
        <Faq />
        <ContactSection />
      </main>
      <footer className="mx-auto max-w-[960px] px-6 pt-16 text-center pb-36 text-sm text-muted-foreground md:pb-8">Wedora, thiệp cưới online cho hai gia đình</footer>
      <BackToTop />
      <HelpButton />
    </>
  );
}
