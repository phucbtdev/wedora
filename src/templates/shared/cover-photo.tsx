import { coverNames, type CoverPhoto as Photo, type WeddingContent } from "@/lib/wedding-view";

type Props = { photo: Photo; content: WeddingContent; eager?: boolean; className: string };

/** Ảnh thật trên bìa. Mỗi mẫu tự đặt khung bằng `className`. */
export function CoverPhoto({ photo, content, eager, className }: Props) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- ảnh đã được nén và tạo sẵn các cỡ
    <img
      src={photo.src}
      srcSet={photo.srcSet}
      sizes="(min-width: 480px) 480px, 100vw"
      width={photo.width}
      height={photo.height}
      alt={`Ảnh cưới của ${coverNames(content).join(" và ")}`}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : undefined}
      className={`absolute object-cover ${className}`}
      // Khung chỉ cắt theo một chiều, nên một con số dùng được cho cả ảnh dọc lẫn ảnh ngang.
      style={{ objectPosition: `${photo.focus}% ${photo.focus}%` }}
    />
  );
}
