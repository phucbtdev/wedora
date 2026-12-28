/** Lời báo có nút hoàn tác, nằm trên thanh tab. `label` trống thì không hiện. */
export function UndoToast({ label, onUndo, onClose }: { label: string | undefined; onUndo: () => void; onClose: () => void }) {
  return (
    <div role="status" className="fixed inset-x-4 bottom-28 z-30 mx-auto w-fit max-w-[calc(100%-32px)] md:bottom-6">
      {label && (
        <div className="flex items-center gap-2 rounded-3xl bg-foreground py-1 pr-2 pl-5 text-background shadow-lg">
          <p className="min-w-0 wrap-break-word">{label}</p>
          <button type="button" className="min-h-11 shrink-0 px-3 font-semibold underline underline-offset-4" onClick={onUndo}>Hoàn tác</button>
          <button type="button" className="min-h-11 shrink-0 px-3" onClick={onClose}>Đóng</button>
        </div>
      )}
    </div>
  );
}
