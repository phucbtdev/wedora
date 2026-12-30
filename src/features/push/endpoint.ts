import { z } from "zod";

// Máy chủ sẽ gọi tới địa chỉ này, nên chỉ nhận của các dịch vụ thông báo đã biết. Không thì ai cũng sai máy chủ gọi đi nơi khác được.
const hosts = [/^fcm\.googleapis\.com$/, /^jmt17\.google\.com$/, /\.push\.apple\.com$/, /\.push\.services\.mozilla\.com$/, /\.notify\.windows\.com$/];

export const endpointSchema = z.string().max(1000).refine((value) => {
  const url = URL.canParse(value) ? new URL(value) : null;
  return url !== null && url.protocol === "https:" && url.port === "" && url.username === "" && hosts.some((h) => h.test(url.hostname));
});
