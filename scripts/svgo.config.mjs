// Nén tranh của mẫu (`npm run art`): bớt số lẻ và viết toạ độ gọn hơn, hình nhìn không đổi.
// Chạy lại sau mỗi lần vẽ bằng `scripts/draw-covers.py`. Mỗi lệnh một thư mục: đưa nhiều thư mục cùng lúc thì svgo ghi nhầm chỗ.
// Một số lẻ là đủ nét ở màn hình 3x. Tắt những bước có thể làm lệch tỉ lệ hay mất `id` mà tranh dùng lại.
const config = {
  multipass: true,
  floatPrecision: 1,
  plugins: [{ name: "preset-default", params: { overrides: { mergePaths: false, cleanupIds: false, cleanupNumericValues: false, convertTransform: false } } }],
};
export default config;
