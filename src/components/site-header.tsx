import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AccountMenu } from "@/features/publish/account-menu";
import { Logo } from "./logo";

const links = [
  { href: "/#mau-thiep", label: "Mẫu thiệp" },
  { href: "/#lien-he", label: "Liên hệ" },
  { href: "/#bang-gia", label: "Bảng giá" },
];

export function SiteHeader() {
  return (
    <header className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-x-8 gap-y-1 px-6 py-3">
      <Link href="/" className="flex min-h-11 items-center" aria-label="Wedora, về trang chủ">
        <Logo />
      </Link>
      <nav aria-label="Menu chính" className="order-3 flex basis-full gap-7 md:order-2 md:ml-auto md:basis-auto">
        {links.map((l) => (
          <Link key={l.href} href={l.href} className="flex min-h-11 items-center font-medium hover:text-primary">
            {l.label}
          </Link>
        ))}
      </nav>
      {/* Bề rộng tối thiểu bằng nút Đăng nhập, để menu không xê dịch khi đổi sang ảnh đại diện. */}
      <div className="order-2 ml-auto flex min-w-[120px] justify-end md:order-3 md:ml-0">
        <AccountMenu>
          <Button asChild variant="outline"><Link href="/dang-nhap">Đăng nhập</Link></Button>
        </AccountMenu>
      </div>
    </header>
  );
}
