import { CoupleNameInputs } from "@/components/couple-names";
import type { CatalogItem } from "@/templates/catalog";
import { GalleryList } from "./gallery-list";

export function TemplateGallery({ templates }: { templates: CatalogItem[] }) {
  return (
    <div className="mx-auto max-w-[1040px] px-6 pt-8 pb-28 md:pt-14">
      <div className="flex flex-col items-center text-center">
        <h1 className="text-title font-semibold md:text-display">Mẫu thiệp cưới</h1>
        <p className="mt-2 text-balance text-muted-foreground">Nhập tên hai bạn để thấy trên từng mẫu.</p>
        <div className="mt-5 w-full max-w-[460px] text-left"><CoupleNameInputs /></div>
      </div>
      <GalleryList templates={templates} />
    </div>
  );
}
