import { ChevronRight } from "lucide-react";
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Danh sách gom trong một khối trắng, đặt trên nền `grouped`. */
export const GroupedList = ({ className, ...props }: ComponentProps<"ul">) => <ul className={cn("overflow-hidden rounded-3xl bg-background", className)} {...props} />;

/** Đường kẻ bắt đầu từ sau biểu tượng, nên viền nằm ở phần nội dung chứ không ở cả dòng. */
export const GroupedRow = ({ icon, className, children }: { icon?: ReactNode; className?: string; children: ReactNode }) => (
  <div className="flex w-full items-center gap-3 pl-4 text-left">
    {icon}
    <div className={cn("flex min-h-14 min-w-0 flex-1 items-center gap-3 border-t border-border py-2 pr-4 [li:first-child_&]:border-t-transparent", className)}>{children}</div>
  </div>
);

/** Dùng cho nút và link nằm trọn một dòng. Viền focus vẽ vào trong vì khối bao ngoài cắt phần tràn; chừa lề cuộn để dòng đang chọn không nằm sau thanh tab. */
export const rowAction = "block w-full font-medium hover:bg-muted active:bg-muted -outline-offset-3 max-md:scroll-mb-28";

const tileVariants = cva("grid size-9 shrink-0 place-items-center rounded-xl text-primary-foreground [&>svg]:size-5", {
  variants: {
    color: { plum: "bg-primary", rose: "bg-tile-rose", blue: "bg-tile-blue", gold: "bg-warning", green: "bg-success", gray: "bg-muted-foreground", red: "bg-destructive", /** Dùng khi màn hình có nhiều dòng, để màu không tranh nhau */ soft: "bg-primary/10 text-primary" },
  },
  defaultVariants: { color: "plum" },
});

export const IconTile = ({ color, children }: VariantProps<typeof tileVariants> & { children: ReactNode }) => <span aria-hidden="true" className={cn(tileVariants({ color }))}>{children}</span>;

/** Một dòng để bấm: biểu tượng, chữ và mũi tên nếu dẫn sang trang khác. Đặt trong nút hoặc link có lớp `rowAction`. */
export const ActionRow = ({ color, icon, chevron = false, children }: VariantProps<typeof tileVariants> & { icon: ReactNode; chevron?: boolean; children: ReactNode }) => (
  <GroupedRow icon={<IconTile color={color}>{icon}</IconTile>}>
    <span className="min-w-0 flex-1">{children}</span>
    {chevron && <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-input" />}
  </GroupedRow>
);

/** Một dòng chỉ để đọc: nhãn bên trái, nội dung bên phải. */
export const DetailRow = ({ color, icon, label, children }: VariantProps<typeof tileVariants> & { icon: ReactNode; label: string; children: ReactNode }) => (
  <li><GroupedRow icon={<IconTile color={color}>{icon}</IconTile>}><span className="shrink-0">{label}</span><span className="ml-auto min-w-0 text-right text-muted-foreground wrap-anywhere">{children}</span></GroupedRow></li>
);
