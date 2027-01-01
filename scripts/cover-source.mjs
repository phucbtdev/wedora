import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const templates = fileURLToPath(new URL("../src/templates/", import.meta.url));

/** Mã của mọi mẫu, lấy theo thư mục có bìa. */
export const coverIds = readdirSync(templates).filter((id) => existsSync(join(templates, id, "cover.tsx"))).sort();

/** Dấu vân tay của bìa: file bìa, mọi file nó dùng, CSS riêng của mẫu, và tên, ngày của thiệp mẫu. Đổi một thứ là ảnh chụp cũ không còn đúng. */
export function coverSource(id) {
  const files = new Set(readdirSync(join(templates, id)).filter((f) => f.endsWith(".css")).map((f) => join(templates, id, f)));
  const visit = (file) => {
    if (files.has(file)) return;
    files.add(file);
    if (!/\.tsx?$/.test(file)) return;
    for (const [, path] of readFileSync(file, "utf8").matchAll(/from "(\.[^"]+)"/g)) {
      const base = join(dirname(file), path);
      const found = [base, `${base}.tsx`, `${base}.ts`].find((p) => /\.\w+$/.test(p) && existsSync(p));
      if (found) visit(found);
    }
  };
  visit(join(templates, id, "cover.tsx"));
  const hash = createHash("sha256");
  for (const file of [...files].sort()) hash.update(relative(templates, file)).update(readFileSync(file));
  const sample = readFileSync(join(templates, "../lib/sample-wedding.ts"), "utf8");
  return hash.update(JSON.stringify(sample.match(/displayName: "[^"]*"|^ {2}date: "[^"]*"/gm))).digest("hex").slice(0, 10);
}
