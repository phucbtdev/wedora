import type { Metadata } from "next";
import { Editor } from "@/features/editor/editor";
import { getCatalog } from "@/lib/supabase/catalog";
import { getMusic } from "@/lib/supabase/music";
import { getPlans } from "@/lib/supabase/plans";

export const metadata: Metadata = { title: "Tạo thiệp", description: "Chọn mẫu, điền thông tin hai gia đình và xem thiệp cưới của bạn ngay." };

export default async function Page() {
  return <Editor catalog={await getCatalog()} library={await getMusic()} freePhotos={(await getPlans()).free.photos} />;
}
