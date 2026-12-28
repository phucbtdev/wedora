import { site } from "@/lib/site";
import { ContactForm } from "./contact-form";

export function ContactSection() {
  return (
    <section id="lien-he" className="mx-3 max-w-[1320px] scroll-mt-3 rounded-4xl bg-primary min-[1344px]:mx-auto text-primary-foreground">
      <div className="mx-auto grid max-w-[1200px] gap-x-18 gap-y-8 px-5 py-10 sm:px-8 md:py-16 lg:grid-cols-2">
        <div>
          <h2 className="text-title font-semibold md:text-display">Cần giúp một tay?</h2>
          <p className="mt-3.5 max-w-[440px]">Hỏi về mẫu, giá, hoặc chỗ bạn đang vướng khi làm thiệp.</p>
          {site.email && <p className="mt-6">Email: <a className="underline" href={`mailto:${site.email}`}>{site.email}</a></p>}
          {site.zalo && <p className="mt-2">Zalo: <a className="underline" href={`https://zalo.me/${site.zalo}`}>{site.zalo}</a></p>}
        </div>
        <ContactForm />
      </div>
    </section>
  );
}
