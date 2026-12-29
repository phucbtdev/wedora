import { Check, ChevronDown, LayoutTemplate, Pencil, Send } from "lucide-react";
import { StartButton } from "@/components/couple-names";
import { shortDate } from "@/lib/dates";
import { sampleWedding } from "@/lib/sample-wedding";

// Trang chủ cố ý ít màu: chỉ các bìa thiệp và gói Trọn vẹn có màu đậm, để mắt biết nhìn vào đâu.
const container = "mx-auto max-w-[960px] px-4 pt-16 md:px-6 md:pt-24";
const heading = "text-center text-title font-semibold text-balance md:text-display";

const steps = [
  { icon: LayoutTemplate, title: "Chọn mẫu", text: "Đổi mẫu lúc nào cũng được, nội dung vẫn giữ nguyên." },
  { icon: Pencil, title: "Điền thông tin", text: "Hai gia đình, các lễ và ảnh cưới." },
  { icon: Send, title: "Gửi link", text: "Khách bấm là xem được ngay." },
];

export function Steps() {
  return (
    <section className={container}>
      <h2 className={heading}>Ba bước là gửi được</h2>
      <ol className="mt-8 grid gap-6 rounded-3xl bg-background p-6 md:mt-10 md:grid-cols-3 md:gap-8 md:p-10">
        {steps.map((s) => (
          <li key={s.title} className="flex items-center gap-4 md:flex-col md:text-center">
            <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary/10 text-primary"><s.icon className="size-6" /></span>
            <div>
              <h3 className="font-semibold">{s.title}</h3>
              <p className="text-muted-foreground">{s.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

const hosts = { groom: "Nhà trai", bride: "Nhà gái", both: "Chung" };
const totals = [{ count: 38, label: "Lễ vu quy" }, { count: 41, label: "Lễ thành hôn" }, { count: 72, label: "Tiệc cưới" }];
const tile = "flex flex-col rounded-3xl bg-background p-6 md:p-8";
const row = "flex items-center justify-between gap-3 border-t border-border py-3";

/** Hai điều khách hàng cần nhất, mỗi điều một khối: lịch của hai nhà và số khách sẽ đến. */
export function Highlights() {
  return (
    <section className={container}>
      <h2 className={heading}>Rõ ràng cho cả hai nhà</h2>
      <div className="mt-8 grid gap-4 md:mt-10 md:grid-cols-2">
        <div className={tile}>
          <h3 className="text-xl font-semibold">Khách biết đến đâu, lúc nào</h3>
          <ul className="mt-5">
            {sampleWedding.events.map((e) => (
              <li key={e.id} className={row}>
                <div className="min-w-0"><p className="font-medium">{e.name}</p><p className="text-sm text-muted-foreground">{hosts[e.host]}</p></div>
                <p className="shrink-0 text-right font-medium">{e.time}<span className="block text-sm font-normal text-muted-foreground">{shortDate(e.date)}</span></p>
              </li>
            ))}
          </ul>
        </div>
        <div className={tile}>
          <h3 className="text-xl font-semibold">Bạn biết bao nhiêu người đến</h3>
          <dl className="mt-5">
            {totals.map((t) => (
              <div key={t.label} className={`${row} min-h-[69px]`}><dt className="font-medium">{t.label}</dt><dd><span className="text-title font-semibold text-primary">{t.count}</span> <span className="text-sm text-muted-foreground">người</span></dd></div>
            ))}
          </dl>
        </div>
      </div>
      <p className="mt-4 text-center text-sm text-muted-foreground">Thông tin minh hoạ</p>
    </section>
  );
}

const plansWith = (freeTemplates: string[]) => [
  { name: "Miễn phí", price: "0đ", features: [`Mẫu ${freeTemplates.join(", ")}`, "10 ảnh cưới", "Lưu thiệp 3 tháng sau ngày cưới"], cta: "Bắt đầu miễn phí", featured: false },
  { name: "Trọn vẹn", price: "199.000đ", features: ["Tất cả các mẫu", "100 ảnh cưới", "Lưu thiệp 24 tháng sau ngày cưới"], cta: "Thử trước, trả sau", featured: true },
];

export function Pricing({ freeTemplates }: { freeTemplates: string[] }) {
  return (
    <section id="bang-gia" className={`${container} scroll-mt-4`}>
      <h2 className={heading}>Trả một lần, không phí hằng tháng</h2>
      <div className="mt-8 grid gap-4 md:mt-10 md:grid-cols-2">
        {plansWith(freeTemplates).map((p) => (
          <div key={p.name} className={`flex flex-col gap-5 rounded-3xl p-6 md:p-8 ${p.featured ? "bg-primary text-primary-foreground" : "bg-background"}`}>
            <div>
              <h3 className="font-semibold">{p.name}</h3>
              <p className="text-display font-semibold">{p.price}</p>
            </div>
            <ul className="flex flex-col gap-3">
              {p.features.map((f) => <li key={f} className="flex gap-2.5"><Check aria-hidden="true" className="mt-0.5 size-5 shrink-0" />{f}</li>)}
            </ul>
            <StartButton variant={p.featured ? "inverse" : "outline"} size="lg" className="mt-auto">{p.cta}</StartButton>
          </div>
        ))}
      </div>
    </section>
  );
}

const faqs = [
  { q: "Khách có cần tải ứng dụng hay đăng ký không?", a: "Không. Khách bấm link là xem được thiệp và trả lời ngay trên điện thoại." },
  { q: "Gửi rồi mới phát hiện sai giờ thì sao?", a: "Bạn sửa và bấm cập nhật. Link đã gửi vẫn dùng được và hiện thông tin mới." },
  { q: "Ai xem được thông tin gia đình tôi?", a: "Người có link. Wedora yêu cầu các công cụ tìm kiếm không hiển thị thiệp, và bạn tạm ẩn thiệp lúc nào cũng được." },
  { q: "Tiền mừng có qua Wedora không?", a: "Không. Khách chuyển thẳng vào tài khoản của hai bạn." },
];

export function Faq() {
  return (
    <section className={container}>
      <h2 className={heading}>Câu hỏi thường gặp</h2>
      <div className="mx-auto mt-8 max-w-[720px] overflow-hidden rounded-3xl bg-background md:mt-10">
        {faqs.map((f) => (
          <details key={f.q} className="group ml-5 border-t border-border first:border-t-0">
            <summary className="flex min-h-14 list-none items-center justify-between gap-4 py-3.5 pr-5 font-medium text-pretty [&::-webkit-details-marker]:hidden">{f.q}<ChevronDown aria-hidden="true" className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180 motion-reduce:transition-none" /></summary>
            <p className="pr-5 pb-5 text-muted-foreground">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
