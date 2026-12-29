import { ChevronLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { StartButton } from "@/components/couple-names";
import { planName } from "@/features/gallery/filters";
import { LiveInvitation } from "@/features/gallery/live-invitation";
import { getCatalog } from "@/lib/supabase/catalog";
import { templateTrack } from "@/lib/music";
import { getMusic } from "@/lib/supabase/music";
import { templates } from "@/templates";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => templates.map(({ id }) => ({ id }));

const find = async (params: Props["params"]) => {
  const { id } = await params;
  return templates.find((t) => t.id === id) ?? notFound();
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { name, description } = await find(params);
  return { title: `Mẫu thiệp cưới ${name}`, description };
}

export default async function Page({ params }: Props) {
  const template = await find(params);
  const plan = (await getCatalog()).find((t) => t.id === template.id) ?? template;
  return (
    <>
      <header className="sticky top-0 z-20 glass-bar">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
          <Link href="/mau-thiep" className="flex min-h-11 shrink-0 items-center gap-1 font-medium"><ChevronLeft aria-hidden="true" className="size-5" />Kho mẫu</Link>
          <div className="min-w-0 text-center">
            <h1 className="truncate font-semibold">{template.name}</h1>
            <p className="text-sm text-muted-foreground">{planName(plan)}</p>
          </div>
          <StartButton templateId={template.id}>Dùng mẫu</StartButton>
        </div>
      </header>
      <main className="min-h-dvh lg:py-10">
        <div className="mx-auto max-w-[480px] overflow-clip lg:rounded-3xl"><LiveInvitation templateId={template.id} music={templateTrack(await getMusic(), template).src} /></div>
      </main>
    </>
  );
}
