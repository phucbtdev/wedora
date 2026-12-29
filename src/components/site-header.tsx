import Link from "next/link";
import { Button } from "@/components/ui/button";
import { AccountMenu } from "@/features/publish/account-menu";
import { Logo } from "./logo";

const links = [
  { href: "/mau-thiep", label: "Mẫu thiệp" },
  { href: "/cap-doi", label: "Cặp đôi" },
  { href: "/#lien-he", label: "Liên hệ" },
  { href: "/#bang-gia", label: "Bảng giá" },
];

const Links = ({ className }: { className: string }) => (
  <nav aria-label="Menu chính" className={className}>
    {links.map((l) => (
      <Link key={l.href} href={l.href} className="flex min-h-11 items-center font-medium hover:text-primary">{l.label}</Link>
    ))}
  </nav>
);

/** Thanh kính nổi ở đầu trang. Trên điện thoại chỉ logo và tài khoản đi theo khi cuộn, để không chiếm chỗ; menu nằm yên bên dưới. */
export function SiteHeader({ hideOnPhone = false }: { hideOnPhone?: boolean }) {
  return (
    <>
      <header data-site-header="" className={`sticky top-3 z-20 mx-auto mt-3 flex w-[calc(100%-24px)] max-w-[1200px] items-center gap-x-8 rounded-full glass-bar py-1.5 pr-1.5 pl-5 ${hideOnPhone ? "max-md:hidden" : ""}`}>
        <Link href="/" className="flex min-h-11 items-center" aria-label="Wedora, về trang chủ"><Logo /></Link>
        <Links className="ml-auto hidden gap-7 md:flex" />
        {/* Bề rộng tối thiểu bằng nút Đăng nhập, để menu không xê dịch khi đổi sang ảnh đại diện. */}
        <div className="flex min-w-[120px] justify-end max-md:ml-auto">
          <AccountMenu>
            <Button asChild variant="outline"><Link href="/dang-nhap">Đăng nhập</Link></Button>
          </AccountMenu>
        </div>
      </header>
      {!hideOnPhone && <Links className="flex justify-center gap-4 px-4 min-[390px]:gap-6 pt-2 pb-1 md:hidden" />}
    </>
  );
}
