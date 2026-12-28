const MAX_SIDE = 1600;

async function draw(src: string, maxSide: number) {
  const img = new Image();
  img.src = src;
  await img.decode();
  const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
  canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Trình duyệt không hỗ trợ canvas");
  // Ảnh PNG trong suốt chuyển sang JPEG sẽ thành nền đen nếu không tô trắng trước.
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas;
}

/** Thu nhỏ và nén ảnh ngay trên máy người dùng, để thiệp tải nhanh trên 4G. */
export async function compressImage(file: File): Promise<{ src: string; width: number; height: number }> {
  const url = URL.createObjectURL(file);
  try {
    const canvas = await draw(url, MAX_SIDE);
    return { src: canvas.toDataURL("image/jpeg", 0.8), width: canvas.width, height: canvas.height };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export async function resizeToJpeg(src: string, maxSide: number): Promise<Blob> {
  // Bản lớn nhất đã nén khi thêm ảnh; nén lần nữa chỉ làm xấu đi.
  if (maxSide >= MAX_SIDE && src.startsWith("data:image/jpeg")) return (await fetch(src)).blob();
  const canvas = await draw(src, maxSide);
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Không nén được ảnh"))), "image/jpeg", 0.8));
}
