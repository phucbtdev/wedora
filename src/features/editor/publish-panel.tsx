"use client";

import { Check, Eye, EyeOff, LogOut, Send } from "lucide-react";
import Link from "next/link";
import { useContext, useEffect, useId, useState, useTransition } from "react";
import { PUBLISH_STEP } from "@/lib/sign-in";
import { GoogleSignIn } from "@/features/publish/google-sign-in";
import { Button } from "@/components/ui/button";
import { ActionRow, GroupedList, rowAction } from "@/components/ui/grouped-list";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { PlanNotice } from "@/features/billing/plan-notice";
import { overPlan, type PlanId, planFor, planForMore, planHref } from "@/lib/plans";
import { refreshAccount, setAccount as shareAccount } from "@/features/publish/account-store";
import { changeVisibility, loadPublished, signOut, type Account } from "@/features/publish/actions";
import { ListingSwitch } from "@/features/publish/listing-switch";
import { LockedNotice } from "@/features/publish/locked-notice";
import { ShareLink } from "@/features/publish/share-link";
import { canCreate, weddingOfDraft, withWedding, type PublishedWedding } from "@/features/publish/weddings";
import { isDemoPhoto } from "@/lib/demo-wedding";
import { coverNames } from "@/lib/wedding-view";
import { slugSchema, suggestSlug } from "@/lib/slug";
import { findTemplate } from "@/templates";
import type { Draft } from "./draft";
import { currentDraft, flush, updateDraft } from "./draft-store";
import { IssuesCard } from "./issues-card";
import type { EditorSection, Issue } from "./issues";
import { publishDraft } from "./publish-draft";
import { PublishHero } from "./publish-hero";
import { UndoContext } from "./use-content";

type Props = { draft: Draft; /** Mẫu đang dùng không cần gói Trọn vẹn */ templateFree: boolean; issues: Issue[]; onGoTo: (section: EditorSection) => void; onClose: () => void };

const NETWORK_ERROR = "Không kết nối được máy chủ. Nội dung vẫn còn trên máy này; hãy kiểm tra mạng rồi thử lại.";

export function PublishPanel({ draft, templateFree, issues, onGoTo, onClose }: Props) {
  const [account, setAccount] = useState<Account | "loading" | "error">("loading");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    refreshAccount().then((a) => active && setAccount(a), () => active && setAccount("error"));
    return () => { active = false; };
  }, [attempt]);

  // Header cũng phải biết thay đổi vừa xảy ra trong hộp này.
  const update = (next: Account) => { setAccount(next); shareAccount(next); };

  if (account === "loading") {
    return (
      <>
        <PublishHero draft={draft} />
        <div role="status"><span className="sr-only">Đang kiểm tra tài khoản…</span><Skeleton className="h-40 rounded-3xl" /></div>
      </>
    );
  }
  if (account === "error") {
    return (
      <div role="alert" className="rounded-3xl bg-background p-5">
        <p>{NETWORK_ERROR}</p>
        <Button variant="outline" className="mt-3" onClick={() => { setAccount("loading"); setAttempt((n) => n + 1); }}>Thử lại</Button>
      </div>
    );
  }
  if (account.state === "unavailable") {
    return (
      <>
        <PublishHero draft={draft} />
        <p className="rounded-3xl bg-background p-5">Wedora chưa mở phần xuất bản. Bản nháp vẫn được lưu trên trình duyệt này.</p>
        <IssuesCard issues={issues} onGoTo={onGoTo} />
      </>
    );
  }
  if (account.state === "signed-out") {
    return (
      <>
        <PublishHero draft={draft} />
        <div className="flex flex-col gap-4 rounded-3xl bg-background p-5">
          <div>
            <p className="font-semibold">Đăng nhập để xuất bản</p>
            <ul className="mt-2 flex flex-col gap-1.5">
              {["Có đường link riêng để gửi khách", "Sửa lại lúc nào cũng được", "Xem khách nào sẽ đến"].map((t) => <li key={t} className="flex gap-2"><Check aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-success" />{t}</li>)}
            </ul>
          </div>
          <GoogleSignIn next={PUBLISH_STEP} before={async () => ((await flush()) ? "" : "Bản nháp chưa lưu được trên máy này nên chưa thể rời trang. Hãy thử lưu lại trước.")} />
          <p className="text-sm text-muted-foreground">Nội dung bạn đã nhập vẫn còn nguyên.</p>
        </div>
        <IssuesCard issues={issues} onGoTo={onGoTo} />
      </>
    );
  }
  return (
    <SignedIn
      email={account.email}
      published={weddingOfDraft(account, draft.published?.weddingId)}
      admin={account.admin}
      billing={account.billing}
      another={canCreate(account) && account.weddings.length > 0}
      full={!canCreate(account) && account.weddings.every((w) => w.weddingId !== draft.published?.weddingId)}
      draft={draft}
      templateFree={templateFree}
      issues={issues}
      onGoTo={onGoTo}
      onClose={onClose}
      onPublished={(published, charged) => update({ ...withWedding(account, published), billing: charged && account.billing.studio ? { ...account.billing, studio: { ...account.billing.studio, credits: account.billing.studio.credits - 1 } } : account.billing })}
      onReload={() => setAttempt((n) => n + 1)}
      onSignOut={async () => { await signOut(); update({ state: "signed-out" }); }}
    />
  );
}

type SignedInProps = Props & { email: string; published: PublishedWedding | null; /** Tài khoản đã có thiệp khác và được tạo thêm */ another: boolean; /** Bản nháp này là thiệp mới nhưng tài khoản đã đủ số thiệp của gói */ full: boolean; /** Dùng được mẫu trả phí mà không cần thanh toán */ admin: boolean; billing: Extract<Account, { state: "signed-in" }>["billing"]; onPublished: (p: PublishedWedding, /** Studio vừa dùng một lượt */ charged?: boolean) => void; onReload: () => void; onSignOut: () => Promise<void> };

function SignedIn({ email, published, another, full, admin, billing, draft, templateFree, issues, onGoTo, onClose, onPublished, onReload, onSignOut }: SignedInProps) {
  const slugId = useId();
  const offerUndo = useContext(UndoContext);
  const { content } = draft;
  const [slug, setSlug] = useState(published?.slug ?? suggestSlug(content.bride.displayName, content.groom.displayName));
  const [error, setError] = useState<{ message: string; slug?: boolean } | null>(null);
  const [progress, setProgress] = useState("");
  const [replace, setReplace] = useState(false);
  const [done, setDone] = useState(false);
  const [pending, start] = useTransition();

  // Bản trên máy này không nối tiếp bản đã xuất bản: người dùng phải tự chọn giữ bản nào.
  const conflict = published !== null && (draft.published?.weddingId !== published.weddingId || draft.published.revision !== published.revision);
  const mine = content.photos.filter((p) => !isDemoPhoto(p)).length;
  const lost = [content.coverPhoto && "ảnh bìa bạn đã chọn", mine > 0 && `${mine} ảnh cưới`, content.gifts.some((g) => g.qr) && "ảnh QR mừng cưới"].filter(Boolean).join(", ");
  const template = findTemplate(draft.templateId);
  // Khách đang thấy đúng nội dung này: việc nên làm là gửi link, không phải cập nhật lần nữa.
  const synced = Boolean(published?.visible) && !conflict && !draft.changed && slug === published?.slug;
  const { studio } = billing;
  // Thiệp studio có từ trước khi thành studio giữ gói riêng của nó; thiệp mới thì luôn đủ quyền, đổi lại dùng một lượt.
  const plan = studio ? (published?.plan ?? billing.plan) : billing.plan;
  const more = full && !studio ? planForMore(billing.plans, plan) : null;
  // Thứ đã có trong thiệp đã xuất bản thì vẫn cập nhật được, kể cả khi mẫu chuyển sang trả phí hay gói giảm số ảnh.
  const usage = { templateFree: templateFree || published?.templateId === template.id, templateName: template.name, photos: content.photos.length };
  const over = (id: PlanId) => overPlan({ ...billing.plans[id], photos: Math.max(billing.plans[id].photos, published?.photos ?? 0) }, usage);
  const charge = studio !== null && (!published || (plan === "free" && over(plan).length > 0));
  const planAfter = charge && plan === "free" ? "full" : plan;
  const missing = admin ? [] : over(planAfter);
  const required = issues.filter((i) => i.required);

  const run = (task: () => Promise<void>) =>
    start(async () => {
      setError(null);
      try {
        await task();
      } catch {
        setError({ message: NETWORK_ERROR });
      } finally {
        setProgress("");
      }
    });

  const submit = () => {
    const valid = slugSchema.safeParse(slug);
    if (!valid.success) return setError({ message: valid.error.issues[0]!.message, slug: true });
    run(async () => {
      const base = published && { weddingId: published.weddingId, revision: published.revision };
      const result = await publishDraft(valid.data, base, setProgress);
      if (result.ok) {
        setSlug(result.slug);
        setDone(true);
        setReplace(false);
        onPublished({ weddingId: result.weddingId, revision: result.revision, slug: result.slug, visible: !published?.locked, locked: published?.locked ?? "", listed: published?.listed ?? false, couple: coverNames(currentDraft().content).join(" & "), templateId: currentDraft().templateId, date: currentDraft().content.date, updatedAt: new Date().toISOString(), responses: published?.responses ?? 0, news: published?.news ?? { answers: 0, wishes: 0 }, plan: planAfter, planName: billing.plans[planAfter].name, photos: content.photos.length, studio: charge || (published?.studio ?? false) }, charge);
        return;
      }
      setError({ message: result.message, slug: result.reason === "slug" });
      if (result.suggestion) setSlug(result.suggestion);
      if (result.reason === "conflict") onReload();
    });
  };

  const openPublished = () =>
    run(async () => {
      if (!published) return;
      const result = await loadPublished(published.weddingId);
      if (!result.ok) return setError({ message: result.message });
      const { templateId, weddingId, revision } = result;
      const mine = currentDraft();
      updateDraft(() => ({ templateId, content: result.content, published: { weddingId, revision }, changed: false, photosOffered: true }));
      onPublished({ ...published, revision });
      if (!mine.changed) return;
      // Đóng hộp để người dùng thấy ngay thiệp vừa mở và nút lấy lại bản của mình.
      offerUndo({ label: "Đã thay bản trên máy bằng thiệp đã xuất bản.", restore: () => updateDraft(() => ({ ...mine, published: { weddingId, revision } })) });
      onClose();
    });

  const toggleVisible = () =>
    run(async () => {
      if (!published) return;
      const result = await changeVisibility(published.weddingId, !published.visible);
      if (!result.ok) return setError({ message: result.message });
      setDone(false);
      onPublished({ ...published, visible: !published.visible });
    });

  return (
    <div className="flex flex-col gap-4">
      <PublishHero draft={draft} published={published} done={done} />
      {published && (published.locked ? <LockedNotice reason={published.locked} /> : published.visible ? <ShareLink slug={published.slug} primary={synced} /> : <p className="rounded-3xl bg-background p-5">Thiệp đang tạm ẩn, khách mở link chưa xem được.</p>)}

      {another && !published && <p className="px-1">Đây sẽ là một thiệp mới, không ảnh hưởng các thiệp đã xuất bản. Muốn sửa thiệp cũ, hãy mở từ <Link href="/quan-ly-thiep" className="font-medium text-primary underline underline-offset-4">Quản lý thiệp</Link>.</p>}

      {studio && charge && studio.credits === 0 && (!conflict || replace) ? (
        <div className="flex flex-col gap-3 rounded-3xl bg-background p-5">
          <p className="font-semibold">Bạn đã dùng hết lượt tạo thiệp</p>
          <p>{published ? "Mẫu hoặc số ảnh này cần một lượt." : "Mỗi thiệp mới cần một lượt."} Bản này vẫn được lưu trên máy, mua thêm lượt rồi xuất bản sau cũng được.</p>
          <Button asChild size="lg"><Link href="/studio">Mua thêm lượt</Link></Button>
        </div>
      ) : full && !published ? (
        <div className="flex flex-col gap-3 rounded-3xl bg-background p-5">
          <p className="font-semibold">Bạn đã tạo đủ {billing.plans[plan].weddings} thiệp của gói {billing.plans[plan].name}</p>
          <p>Bản này vẫn được lưu trên máy. Muốn xuất bản thành thiệp mới, hãy {more && "nâng gói hoặc "}xoá bớt một thiệp cũ.</p>
          {more && <Button asChild size="lg"><Link href={planHref(more)}>Nâng lên {billing.plans[more].name} để có {billing.plans[more].weddings} thiệp</Link></Button>}
          <Button asChild size="lg" variant="outline"><Link href="/quan-ly-thiep">Mở Quản lý thiệp</Link></Button>
        </div>
      ) : conflict && !replace ? (
        <div className="flex flex-col gap-3 rounded-3xl bg-background p-5">
          <p>Tài khoản này đã có một thiệp, và bản trên máy này <strong className="font-semibold">không phải</strong> bản mới nhất. Bạn muốn dùng bản nào?</p>
          <Button onClick={openPublished} disabled={pending}>Sửa tiếp thiệp đã xuất bản</Button>
          <p className="text-sm text-muted-foreground">Nội dung trên máy này sẽ bị thay{lost && <>, <strong className="font-semibold text-foreground">gồm cả {lost}</strong></>}.</p>
          <Button variant="outline" onClick={() => setReplace(true)} disabled={pending}>Dùng bản trên máy này</Button>
          <p className="text-sm text-muted-foreground">Giữ mọi thứ bạn vừa sửa ở đây. Khách sẽ thấy bản này sau khi bạn bấm cập nhật.</p>
          {more && <p className="text-sm text-muted-foreground">Muốn giữ cả hai thành hai thiệp riêng? <Link href={planHref(more)} className="font-medium text-primary underline underline-offset-4">Nâng lên {billing.plans[more].name}</Link> để tạo {billing.plans[more].weddings} thiệp.</p>}
        </div>
      ) : missing.length > 0 ? (
        <PlanNotice reasons={missing} plans={billing.plans} from={plan} target={planFor(billing.plans, plan, usage)} waiting={billing.waiting} weddingId={published?.weddingId} />
      ) : (
        <>
          <IssuesCard issues={issues} onGoTo={onGoTo} />
          <div className="flex flex-col gap-1.5 rounded-3xl bg-background p-5">
            <Label htmlFor={slugId}>Đường link thiệp</Label>
            <Input id={slugId} value={slug} maxLength={60} autoCapitalize="none" autoComplete="off" spellCheck={false} onChange={(e) => setSlug(e.target.value)} aria-invalid={error?.slug || undefined} aria-describedby={`${slugId}-hint`} />
            <p id={`${slugId}-hint`} className="text-sm wrap-anywhere text-muted-foreground">
              {window.location.host}/<strong className="font-semibold text-primary">{slug.trim().toLowerCase() || "ten-hai-ban"}</strong>
              {published && <span className="mt-1 block">Đổi đường link thì link cũ vẫn mở được.</span>}
            </p>
          </div>
          {studio && charge && <p className="px-1">{published ? "Cập nhật này" : "Thiệp này"} dùng <strong className="font-semibold">1 lượt</strong>. Bạn còn {studio.credits.toLocaleString("vi-VN")} lượt.</p>}
          {synced && !done && <p className="px-1 text-muted-foreground">Khách đang thấy đúng nội dung này.</p>}
          <Button size="lg" variant={synced ? "outline" : "default"} onClick={submit} disabled={pending || required.length > 0} className="w-full">
            {!published && !pending && <Send aria-hidden="true" className="size-5" />}
            {pending && progress ? progress : published ? "Cập nhật thiệp" : "Xuất bản thiệp"}
          </Button>
        </>
      )}

      {error && <p role="alert" className="rounded-3xl bg-background p-5 font-medium text-destructive">{error.message}</p>}
      {published?.visible && !conflict && <ListingSwitch published={published} onChange={onPublished} />}
      <GroupedList>
        {published && !published.locked && !conflict && (
          <li><button type="button" className={rowAction} onClick={toggleVisible} disabled={pending}><ActionRow color="soft" icon={published.visible ? <EyeOff /> : <Eye />}>{published.visible ? <>Tạm ẩn thiệp<span className="block text-sm font-normal text-muted-foreground">Khách không xem được cho đến khi bạn hiện lại</span></> : "Hiện lại thiệp"}</ActionRow></button></li>
        )}
        <li><button type="button" className={rowAction} onClick={() => run(onSignOut)} disabled={pending}><ActionRow color="soft" icon={<LogOut />}>Đăng xuất</ActionRow></button></li>
      </GroupedList>
      <p className="px-4 text-sm wrap-anywhere text-muted-foreground">Đang dùng tài khoản {email}.</p>
    </div>
  );
}
