"use client";

import Form from "next/form";
import Link from "next/link";
import { useId } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Props<S extends string> = { action: string; label: string; hint: string; placeholder: string; q: string; status: S; statuses: Record<S, string>; hrefOf: (status: S) => string };

// Trên điện thoại hàng lọc cuộn ngang, nên đưa mục đang chọn vào tầm nhìn.
const showSelected = (el: HTMLLIElement | null) => el?.scrollIntoView({ block: "nearest", inline: "nearest" });

/** Ô tìm và hàng lọc trạng thái. Trạng thái đầu tiên là "tất cả" và không ghi lên URL. */
export function SearchFilters<S extends string>({ action, label, hint, placeholder, q, status, statuses, hrefOf }: Props<S>) {
  const id = useId();
  const keys = Object.keys(statuses) as S[];
  return (
    <>
      <Form action={action} className="flex max-w-xl items-end gap-3">
        <div className="min-w-0 flex-1">
          <Label htmlFor={id}>{label}</Label>
          <Input key={q} id={id} type="search" name="q" defaultValue={q} maxLength={200} placeholder={placeholder} aria-describedby={`${id}-hint`} className="mt-1.5" />
        </div>
        {status !== keys[0] && <input type="hidden" name="trang-thai" value={status} />}
        <Button type="submit" size="lg">Tìm</Button>
      </Form>
      <p id={`${id}-hint`} className="mt-1.5 text-sm text-muted-foreground">{hint}</p>
      <nav aria-label="Lọc theo trạng thái" className="my-4 max-md:-mx-4">
        <ul className="flex gap-2 py-1 max-md:overflow-x-auto max-md:px-4 md:flex-wrap">
          {keys.map((s) => (
            <li key={s} ref={s === status ? showSelected : undefined} className="shrink-0"><Link href={hrefOf(s)} aria-current={s === status ? "true" : undefined} className="flex min-h-11 items-center rounded-full glass-control px-4 font-medium hover:brightness-95 aria-[current]:bg-none aria-[current]:bg-primary aria-[current]:font-semibold aria-[current]:text-primary-foreground">{statuses[s]}</Link></li>
          ))}
        </ul>
      </nav>
    </>
  );
}
