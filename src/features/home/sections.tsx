import { Check, ChevronDown, Clock, LayoutTemplate, Pencil, Send, UserCheck } from "lucide-react";
import Link from "next/link";
import { LiveCover, StartButton } from "@/components/couple-names";
import { Button } from "@/components/ui/button";
import { sampleWedding } from "@/lib/sample-wedding";
import { templates } from "@/templates";
import { EventItem } from "@/templates/shared/event-item";
import { songHyTheme } from "@/templates/song-hy/theme";

const container = "mx-auto max-w-[1200px] px-6";
export const heading = "text-title font-semibold md:text-display";

export function TemplateGallery() {
  return (
    <section id="mau-thiep" className={`${container} scroll-mt-4 py-16 md:py-22`}>
      <h2 className={heading}>Mỗi mẫu là một không khí riêng</h2>
      <p className="mt-3 max-w-xl text-muted-foreground">Đổi mẫu lúc nào cũng được. Tên, ảnh và lịch cưới đã nhập vẫn giữ nguyên.</p>
      <ul
        tabIndex={0}
        aria-label="Các mẫu thiệp"
        className="-mx-6 mt-9 flex snap-x gap-5 overflow-x-auto scroll-px-6 px-6 pb-3 lg:mx-0 lg:justify-between lg:px-0"
      >
        {templates.map((t) => (
          <li key={t.id} className="flex w-[310px] shrink-0 snap-start flex-col">
            <div className="overflow-hidden rounded-3xl">
              <LiveCover templateId={t.id} width={310} />
            </div>
            <div className="mt-3.5 flex items-baseline justify-between gap-3">
              <h3 className="text-xl font-semibold">{t.name}</h3>
              <span className="text-sm text-muted-foreground">{t.free ? "Miễn phí" : "Gói Trọn vẹn"}</span>
            </div>
            <p className="mt-2 mb-4 text-muted-foreground">{t.description}</p>
            <StartButton templateId={t.id} variant="outline" className="mt-auto" aria-label={`Dùng mẫu ${t.name}`}>Dùng mẫu này</StartButton>
          </li>
        ))}
      </ul>
      <Button asChild variant="outline" size="lg" className="mt-8"><Link href="/mau-thiep">Xem kho mẫu thiệp</Link></Button>
    </section>
  );
}

/** Trích nguyên phần "Lễ và tiệc" của mẫu Song Hỷ, nên dùng màu của mẫu chứ không dùng màu Wedora. */
export function BothFamilies() {
  return (
    <section className="mx-3 max-w-[1320px] rounded-4xl bg-[#A5161D] text-[#FFE9C2] min-[1344px]:mx-auto">
      <div className={`${container} pt-16 pb-10 md:pt-20`}>
        <h2 className="font-yeseva text-title md:text-display">Nhà trai, nhà gái, cùng một thiệp</h2>
        <p className="mt-3.5 mb-9 max-w-[600px]">
          Mỗi lễ ghi rõ của bên nào, giờ nào, ở đâu, kèm ngày âm lịch và chỉ đường. Khách mở một link là biết mình cần đến nơi nào.
        </p>
        <ul className="grid gap-x-9 lg:grid-cols-3">
          {sampleWedding.events.map((e) => (
            <EventItem key={e.id} event={e} theme={songHyTheme} />
          ))}
        </ul>
      </div>
    </section>
  );
}

const steps = [
  { icon: LayoutTemplate, title: "Chọn mẫu", text: "Xem thử với tên của hai bạn trước khi quyết định." },
  { icon: Pencil, title: "Điền thông tin", text: "Hai gia đình, các lễ, lời mời và ảnh cưới. Mọi thay đổi được tự lưu." },
  { icon: Send, title: "Gửi cho khách", text: "Dùng một link chung, hoặc link riêng có tên từng khách." },
];

export function Steps() {
  return (
    <section className={`${container} py-16 md:py-22`}>
      <h2 className={heading}>Ba bước là gửi được</h2>
      <ol className="mt-9 grid gap-4 md:grid-cols-3">
        {steps.map((s, i) => (
          <li key={s.title} className="rounded-3xl bg-background p-6">
            <span aria-hidden="true" className="flex items-center justify-between text-primary"><span className="grid size-14 place-items-center rounded-2xl bg-primary/10"><s.icon className="size-7" /></span><span className="text-display font-semibold">{i + 1}</span></span>
            <h3 className="mt-4 text-xl font-semibold">{s.title}</h3>
            <p className="mt-2 text-muted-foreground">{s.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

const totals = [
  { count: 38, label: "lễ vu quy" },
  { count: 41, label: "lễ thành hôn" },
  { count: 72, label: "tiệc cưới" },
];
const guests = [
  { name: "Anh Nam và gia đình", side: "Nhà trai", status: "Sẽ đến, 2 người", coming: true },
  { name: "Cô Hạnh", side: "Nhà gái", status: "Sẽ đến, 1 người", coming: true },
  { name: "Bạn Thuỷ Tiên", side: "Nhà gái", status: "Chưa trả lời", coming: false },
];

export function RsvpPreview() {
  return (
    <section>
      <div className={`${container} grid items-center gap-x-18 gap-y-8 lg:grid-cols-2`}>
        <div>
          <h2 className={heading}>Biết trước bao nhiêu người đến từng lễ</h2>
          <p className="mt-3.5 max-w-[480px] text-muted-foreground">
            Khách chọn lễ mình dự và số người đi cùng ngay trên thiệp, không cần tài khoản. Bạn có con số để đặt bàn, không phải gọi hỏi từng người.
          </p>
        </div>
        <figure className="overflow-hidden rounded-3xl bg-background">
          <dl className="grid grid-cols-3 gap-3 bg-primary px-6 py-5 text-primary-foreground">
            {totals.map((t) => (
              <div key={t.label} className="flex flex-col-reverse">
                <dt className="text-sm">người dự <span className="block">{t.label}</span></dt>
                <dd className="text-title font-semibold md:text-display">{t.count}</dd>
              </div>
            ))}
          </dl>
          <ul className="divide-y divide-border px-6">
            {guests.map((g) => (
              <li key={g.name} className="flex items-center justify-between gap-3 py-3.5">
                <span aria-hidden="true" className={`grid size-11 shrink-0 place-items-center rounded-full ${g.coming ? "bg-success/15 text-success" : "bg-border text-muted-foreground"}`}>{g.coming ? <UserCheck className="size-5.5" /> : <Clock className="size-5.5" />}</span>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{g.name}</p>
                  <p className="text-sm text-muted-foreground">{g.side}</p>
                </div>
                <p className={`text-right text-sm font-semibold ${g.coming ? "text-success" : "text-muted-foreground"}`}>{g.status}</p>
              </li>
            ))}
          </ul>
          <figcaption className="border-t border-border px-6 py-3 text-sm text-muted-foreground">Số liệu minh hoạ</figcaption>
        </figure>
      </div>
    </section>
  );
}

const plans = [
  {
    name: "Miễn phí",
    price: "0đ",
    features: ["Mẫu Song Hỷ", "10 ảnh cưới", "Link riêng cho 50 khách", "Xác nhận tham dự và lời chúc", "Lưu thiệp 3 tháng sau ngày cưới"],
    cta: "Tạo thiệp miễn phí",
    featured: false,
  },
  {
    name: "Trọn vẹn",
    price: "199.000đ",
    features: ["Tất cả các mẫu", "100 ảnh cưới", "Không giới hạn số khách có link riêng", "Tắt được dòng “Tạo bằng Wedora”", "Lưu thiệp 24 tháng sau ngày cưới"],
    cta: "Thử trước, trả sau",
    featured: true,
  },
];

export function Pricing() {
  return (
    <section id="bang-gia" className={`${container} scroll-mt-4 py-16 md:py-22`}>
      <h2 className={heading}>Trả một lần cho cả đám cưới</h2>
      <p className="mt-3 text-muted-foreground">Dùng miễn phí đến khi bạn cần thêm. Không có phí hằng tháng.</p>
      <div className="mt-9 grid gap-4 md:grid-cols-2">
        {plans.map((p) => (
          <div
            key={p.name}
            className={`flex flex-col gap-5 rounded-3xl p-6 md:p-8 ${p.featured ? "bg-primary text-primary-foreground" : "bg-background"}`}
          >
            <div>
              <h3 className="text-xl font-semibold">{p.name}</h3>
              <p className="text-display font-semibold">{p.price}</p>
            </div>
            <ul className="flex flex-col gap-3">
              {p.features.map((f) => (
                <li key={f} className="flex gap-2.5">
                  <Check aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
                  {f}
                </li>
              ))}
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
  { q: "Ai xem được thông tin gia đình tôi?", a: "Người có link. Wedora yêu cầu các công cụ tìm kiếm không hiển thị thiệp, và bạn có thể đặt thêm mật khẩu." },
  { q: "Tiền mừng có qua Wedora không?", a: "Không. Khách chuyển thẳng vào tài khoản của hai bạn." },
  { q: "Người lớn tuổi không quen dùng thiệp online?", a: "Chữ trên thiệp to và dễ đọc. Với những người thân cần trang trọng, bạn nên gửi thêm thiệp giấy." },
];

export function Faq() {
  return (
    <section className={`${container} grid gap-x-18 gap-y-6 pb-16 md:pb-22 lg:grid-cols-[1fr_2fr]`}>
      <h2 className={heading}>Câu hỏi thường gặp</h2>
      <div className="overflow-hidden rounded-3xl bg-background">
        {faqs.map((f) => (
          <details key={f.q} className="group ml-5 border-t border-border first:border-t-0">
            <summary className="flex min-h-14 list-none items-center justify-between gap-4 py-3.5 pr-5 font-semibold [&::-webkit-details-marker]:hidden">{f.q}<ChevronDown aria-hidden="true" className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180 motion-reduce:transition-none" /></summary>
            <p className="max-w-[640px] pr-5 pb-5 text-muted-foreground">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
