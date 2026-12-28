const steps = [[0, "Đón khách"], [30, "Làm lễ"], [60, "Khai tiệc"]] as const;

/** Lịch trình gợi ý, tính từ giờ của lễ. Lễ chưa có giờ thì để trống giờ cho người dùng tự chọn. */
export function suggestSchedule(start: string) {
  const [hour, minute] = start.split(":").map(Number);
  return steps.map(([after, title]) => {
    if (hour === undefined || minute === undefined) return { time: "", title };
    // Không để mốc nhảy sang ngày hôm sau, vì nó sẽ bị xếp lên đầu.
    const total = Math.min(hour * 60 + minute + after, 23 * 60 + 59);
    return { time: [Math.floor(total / 60), total % 60].map((n) => String(n).padStart(2, "0")).join(":"), title };
  });
}
