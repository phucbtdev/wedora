import type { MouseEvent, ReactNode } from "react";
import { TableCell } from "@/components/ui/table";

type Props = { name: string; note: string; icon?: ReactNode; onOpen: (e: MouseEvent<HTMLButtonElement>) => void };

/**
 * Ô đầu của bảng quản trị: tên và email, mỗi thứ đúng một dòng, dài quá thì cắt bằng dấu ba chấm.
 * `w-full max-w-0` để ô nhận hết bề rộng còn thừa mà không đẩy các cột khác xuống dòng.
 */
export const IdentityCell = ({ name, note, icon, onOpen }: Props) => (
  <TableCell className="w-full max-w-0">
    <button type="button" aria-haspopup="dialog" title={note ? `${name}\n${note}` : name} onClick={onOpen} className="group flex min-h-11 w-full items-center gap-3 text-left">
      {icon}
      <span className="min-w-0 flex-1">
        <span className="block truncate font-medium text-primary underline-offset-4 group-hover:underline">{name}</span>
        {note && <span className="block truncate text-sm text-muted-foreground">{note}</span>}
      </span>
    </button>
  </TableCell>
);
