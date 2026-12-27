import { SiteHeader } from "@/components/site-header";
import { ContactSection } from "@/features/contact/contact-section";
import { CoupleNamesProvider } from "@/features/home/couple-names";
import { Hero } from "@/features/home/hero";
import { BothFamilies, Faq, Pricing, RsvpPreview, Steps, TemplateGallery } from "@/features/home/sections";

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <CoupleNamesProvider>
          <Hero />
          <TemplateGallery />
          <BothFamilies />
          <Steps />
          <RsvpPreview />
          <Pricing />
          <Faq />
          <ContactSection />
        </CoupleNamesProvider>
      </main>
      <footer className="mx-auto max-w-[1200px] px-6 py-8 text-sm text-muted-foreground">Wedora, thiệp cưới online cho hai gia đình</footer>
    </>
  );
}
