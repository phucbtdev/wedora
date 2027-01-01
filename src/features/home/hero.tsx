import Link from "next/link";
import { CoupleNameInputs, LiveCover, StartButton } from "@/components/couple-names";
import { LinkLoader } from "@/components/logo-loader";
import { Button } from "@/components/ui/button";
import { DEFAULT_TEMPLATE, type CatalogItem } from "@/templates/catalog";

/** Ba bìa xoè như ba tấm thiệp trên tay: bìa giữa đứng thẳng và lớn hơn, hai bìa bên nghiêng ra. */
const center = "z-10 [--cover-w:230] sm:[--cover-w:270] lg:[--cover-w:310]";
const left = "-mr-20 translate-y-8 -rotate-6 [--cover-w:190] sm:[--cover-w:230] lg:-mr-10 lg:[--cover-w:270]";
const right = "-ml-20 translate-y-8 rotate-6 [--cover-w:190] sm:[--cover-w:230] lg:-ml-10 lg:[--cover-w:270]";

/** Mẫu mặc định ở giữa, hai mẫu đứng đầu kho ở hai bên. */
function fanOf(templates: CatalogItem[]) {
  const main = templates.filter((t) => t.id === DEFAULT_TEMPLATE);
  const [first, second] = templates.filter((t) => t.id !== DEFAULT_TEMPLATE);
  return [...(first ? [{ template: first, className: left }] : []), ...main.map((template) => ({ template, className: center })), ...(second ? [{ template: second, className: right }] : [])];
}

export function Hero({ templates }: { templates: CatalogItem[] }) {
  return (
    <section className="overflow-x-clip pt-10 text-center md:pt-16">
      <div className="mx-auto flex max-w-[760px] flex-col items-center px-6">
        <h1 className="text-display font-semibold text-balance lg:text-hero"><span className="block">Một tấm thiệp</span> cho cả hai gia đình</h1>
        <p className="mt-4 max-w-[440px] text-muted-foreground">Thiệp cưới online, gửi khách qua Zalo. Nhập tên hai bạn để xem thử ngay.</p>
        <div className="mt-8 flex w-full max-w-[620px] flex-col gap-4 text-left md:flex-row md:items-end md:gap-3">
          <div className="md:flex-1"><CoupleNameInputs /></div>
          <StartButton size="lg">Tạo thiệp miễn phí</StartButton>
        </div>
      </div>
      <ul aria-label="Các mẫu thiệp" className="mt-12 flex items-start justify-center pb-8 md:mt-14">
        {fanOf(templates).map(({ template, className }) => (
          <li key={template.id} className={`relative shrink-0 ${className}`}>
            <Link href={`/mau-thiep/${template.id}`} aria-label={`Xem thử mẫu ${template.name}`} className="block overflow-hidden rounded-3xl shadow-[0_2px_6px_rgb(35_26_31/0.10),0_24px_48px_-16px_rgb(35_26_31/0.40)] transition-transform duration-200 motion-safe:hover:-translate-y-2">
              <LiveCover templateId={template.id} sizes="(min-width: 1024px) 310px, 270px" eager />
              <LinkLoader />
            </Link>
          </li>
        ))}
      </ul>
      <Button asChild variant="outline" size="lg" className="mt-6"><Link href="/mau-thiep">Xem tất cả mẫu</Link></Button>
    </section>
  );
}
