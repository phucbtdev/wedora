import { Gem, Gift, Heart, House, Utensils } from "lucide-react";
import { IconTile } from "@/components/ui/grouped-list";

const kinds = [
  { words: /tiệc/, icon: Utensils, color: "gold" },
  { words: /vu quy/, icon: House, color: "rose" },
  { words: /thành hôn|tân hôn/, icon: Gem, color: "plum" },
  { words: /ăn hỏi|đính hôn|dạm ngõ/, icon: Gift, color: "blue" },
] as const;

/** Cặp đôi tự đặt tên lễ, nên chọn biểu tượng theo chữ trong tên. */
export function EventIcon({ name }: { name: string }) {
  const lower = name.normalize("NFC").toLocaleLowerCase("vi");
  const { icon: Icon, color } = kinds.find((k) => k.words.test(lower)) ?? { icon: Heart, color: "rose" as const };
  return <IconTile color={color}><Icon /></IconTile>;
}
