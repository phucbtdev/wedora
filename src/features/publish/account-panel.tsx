"use client";

import { ExternalLink, Gem, Heart, House, LayoutTemplate, LogOut, Pencil, Shield, Store, Table2, Users } from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { CountBadge } from "@/components/count-badge";
import { LinkLoader, LogoLoader } from "@/components/logo-loader";
import { Button } from "@/components/ui/button";
import { ActionRow, GroupedList, rowAction } from "@/components/ui/grouped-list";
import { Skeleton } from "@/components/ui/skeleton";
import { setAccount, useAccount } from "./account-store";
import { signOut } from "./actions";
import { planHref } from "@/lib/plans";
import { Avatar, type SignedInAccount } from "./avatar";
import { CopyLinkRow } from "./copy-link-row";
import { DeleteAccount } from "./delete-account";
import { DeleteWedding } from "./delete-wedding";
import { GoogleSignIn } from "./google-sign-in";
import { ListingSwitch } from "./listing-switch";
import { LockedNotice } from "./locked-notice";
import { guestsHref, managesMany, totalNews, usageOf, withoutWedding, withWedding } from "./weddings";

const block = "flex flex-col gap-4 rounded-3xl bg-background p-5";

const Page = ({ title, children }: { title: string; children: ReactNode }) => (
  <>
    <h1 className="mb-4 flex min-h-11 items-center pl-1 text-title font-semibold">{title}</h1>
    <div className="flex flex-col gap-5">{children}</div>
  </>
);

const Discover = ({ studioLink = true }: { studioLink?: boolean }) => (
  <GroupedList>
    <li><Link href="/mau-thiep" className={rowAction}><ActionRow color="rose" icon={<LayoutTemplate />} chevron>Kho mẫu thiệp</ActionRow></Link></li>
    <li><Link href="/cap-doi" className={rowAction}><ActionRow color="plum" icon={<Heart />} chevron>Các cặp đôi</ActionRow></Link></li>
    {studioLink && <li><Link href="/studio" className={rowAction}><ActionRow color="blue" icon={<Store />} chevron>Dành cho studio, đại lý</ActionRow></Link></li>}
    <li><Link href="/" className={rowAction}><ActionRow color="gray" icon={<House />} chevron>Trang chủ Wedora</ActionRow></Link></li>
  </GroupedList>
);

export function AccountPanel({ failed, locked, next }: { failed: boolean; locked: boolean; next?: string }) {
  const account = useAccount();
  const [error, setError] = useState(false);
  const [deleted, setDeleted] = useState("");
  const [removed, setRemoved] = useState(false);

  if (account === "loading") {
    return <Page title="Tài khoản"><div role="status"><span className="sr-only">Đang kiểm tra tài khoản…</span><LogoLoader /><Skeleton className="h-26 rounded-3xl" /></div></Page>;
  }
  if (account === "error") {
    return <Page title="Tài khoản"><p role="alert" className={block}>Không kết nối được máy chủ. Hãy kiểm tra mạng rồi tải lại trang.</p></Page>;
  }
  if (account.state === "unavailable") {
    return (
      <Page title="Đăng nhập">
        <div className={block}>
          <p>Wedora chưa mở đăng nhập. Bạn vẫn tạo và xem thử thiệp được, bản nháp lưu trên trình duyệt này.</p>
          <Button asChild size="lg"><Link href="/tao-thiep">Tạo thiệp</Link></Button>
        </div>
        <Discover />
      </Page>
    );
  }
  if (account.state === "signed-out") {
    return (
      <Page title="Đăng nhập">
        <div className={block}>
          <span aria-hidden="true" className="grid size-16 place-items-center rounded-3xl bg-primary/10 text-primary"><Heart className="size-8" /></span>
          {removed && <p role="status" className="font-medium text-success">Đã xoá tài khoản và mọi thiệp của bạn.</p>}
          {failed && <p role="alert" className="font-medium text-destructive">{locked ? "Tài khoản này đang bị khoá. Hãy bấm nút hỗ trợ để nhắn Wedora." : "Chưa đăng nhập được. Hãy thử lại."}</p>}
          <p>Đăng nhập để xuất bản thiệp và xem khách nào sẽ đến. Khách mời mở link là xem được thiệp ngay, không cần đăng nhập.</p>
          <GoogleSignIn next={next} />
        </div>
        <Discover />
      </Page>
    );
  }
  const many = managesMany(account);
  const usage = usageOf(account);
  const { studio } = account.billing;
  const plan = studio ? <li><Link href="/studio" className={rowAction}><ActionRow color="gold" icon={<Store />} chevron><span className="block wrap-anywhere">{studio.name}</span><span className="block text-sm font-normal text-muted-foreground">{usage}, mua thêm lượt</span></ActionRow></Link></li> : <li><Link href={planHref()} className={rowAction}><ActionRow color="gold" icon={<Gem />} chevron>Gói {account.billing.plans[account.billing.plan].name}{account.billing.waiting && <span className="block text-sm font-normal text-muted-foreground">Đang chờ Wedora kiểm tra khoản chuyển</span>}</ActionRow></Link></li>;
  const manage = <li><Link href="/quan-ly-thiep" className={rowAction}><ActionRow color="plum" icon={<Table2 />} chevron>Quản lý thiệp ({account.weddings.length}){usage && !studio && <span className="block text-sm font-normal text-muted-foreground">{usage}</span>}</ActionRow></Link></li>;
  const published = many ? undefined : account.weddings[0];
  return (
    <Page title="Tài khoản">
      <div className="flex items-center gap-4 rounded-3xl bg-background p-5">
        <Avatar key={account.photo} account={account} large />
        <div className="min-w-0 wrap-anywhere">
          {account.name && <p className="text-xl font-semibold">{account.name}</p>}
          <p className="text-muted-foreground">{account.email}</p>
        </div>
      </div>
      {many && (
        <GroupedList>
          {manage}
          {account.weddings.length > 0 && <li><GuestsLink account={account} /></li>}
          {!account.admin && plan}
        </GroupedList>
      )}
      {!many && <GroupedList>
        <li><Link href="/tao-thiep" className={rowAction}><ActionRow color="plum" icon={<Pencil />} chevron>Sửa thiệp</ActionRow><LinkLoader /></Link></li>
        {published && <li><GuestsLink account={account} /></li>}
        {published && usage && manage}
        {plan}
        {published?.visible && <li><Link href={`/${published.slug}`} className={rowAction}><ActionRow color="green" icon={<ExternalLink />} chevron>Xem thiệp</ActionRow><LinkLoader /></Link></li>}
        {published?.visible && <CopyLinkRow slug={published.slug} />}
      </GroupedList>}
      {account.weddings.filter((w) => w.locked).map((w) => <LockedNotice key={w.weddingId} reason={w.locked} />)}
      {published?.visible && <ListingSwitch published={published} onChange={(next) => setAccount(withWedding(account, next))} />}
      {published && <DeleteWedding last wedding={published} onDeleted={() => { setDeleted(published.couple); setAccount(withoutWedding(account, published.weddingId)); }} />}
      {!many && !published && deleted && <p role="status" className="px-4 font-medium">Đã xoá thiệp {deleted}.</p>}
      <Discover studioLink={!studio && !account.admin} />
      {account.admin && <GroupedList><li><Link href="/quan-tri" className={rowAction}><ActionRow color="gray" icon={<Shield />} chevron>Quản trị Wedora</ActionRow></Link></li></GroupedList>}
      <GroupedList>
        <li><button type="button" className={rowAction} onClick={() => signOut().then(() => setAccount({ state: "signed-out" }), () => setError(true))}><ActionRow color="red" icon={<LogOut />}>Đăng xuất</ActionRow></button></li>
      </GroupedList>
      {!account.admin && <DeleteAccount credits={account.billing.studio?.credits ?? 0} email={account.email} weddings={account.weddings} onDeleted={() => { setRemoved(true); setAccount({ state: "signed-out" }); }} />}
      {error && <p role="alert" className="px-4 text-destructive">Chưa đăng xuất được. Hãy kiểm tra mạng rồi thử lại.</p>}
    </Page>
  );
}

function GuestsLink({ account }: { account: SignedInAccount }) {
  const news = totalNews(account);
  return (
    <Link href={guestsHref(account)} aria-label={news > 0 ? `Khách mời, ${news} mới` : undefined} className={rowAction}>
      <ActionRow color="blue" icon={<Users />} chevron><span className="flex items-center justify-between gap-3">Khách mời<CountBadge count={news} /></span></ActionRow>
    </Link>
  );
}
