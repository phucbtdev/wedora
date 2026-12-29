import { HelpButton } from "@/components/help-button";
import { SiteHeader } from "@/components/site-header";
import { ContactSection } from "@/features/contact/contact-section";
import { BackToTop } from "@/features/home/back-to-top";
import { Hero } from "@/features/home/hero";
import { Faq, Highlights, Pricing, Steps } from "@/features/home/sections";

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <Steps />
        <Highlights />
        <Pricing />
        <Faq />
        <ContactSection />
      </main>
      <footer className="mx-auto max-w-[960px] px-6 pt-16 text-center pb-36 text-sm text-muted-foreground md:pb-8">Wedora, thiệp cưới online cho hai gia đình</footer>
      <BackToTop />
      <HelpButton />
    </>
  );
}
