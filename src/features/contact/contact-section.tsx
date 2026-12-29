import { MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { site, zaloLink } from "@/lib/site";

export function ContactSection() {
  return (
    <section id="lien-he" className="mx-auto flex max-w-[960px] scroll-mt-4 flex-col items-center px-6 pt-16 text-center md:pt-24">
      <h2 className="text-title font-semibold">Cần giúp một tay?</h2>
      {zaloLink && (
        <>
          <p className="mt-2 text-muted-foreground">Nhắn Zalo cho Wedora, số {site.zalo}.</p>
          <Button asChild variant="outline" size="lg" className="mt-5"><a href={zaloLink} target="_blank" rel="noopener noreferrer"><MessageCircle aria-hidden="true" className="size-5" />Chat Zalo với Wedora</a></Button>
        </>
      )}
      {site.email && <p className="mt-4">Email: <a className="underline" href={`mailto:${site.email}`}>{site.email}</a></p>}
    </section>
  );
}
