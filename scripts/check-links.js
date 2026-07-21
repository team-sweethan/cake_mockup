/* Node.js 표준 모듈만 사용하는 정적 링크 검사기 */
const fs = require("fs");
const path = require("path");
const root = path.resolve(__dirname, "..");
const htmlFiles = [];
function walk(dir) { for (const entry of fs.readdirSync(dir, { withFileTypes: true })) { const full = path.join(dir, entry.name); if (entry.isDirectory()) walk(full); else if (entry.name.endsWith(".html")) htmlFiles.push(full); } }
walk(root);
const missing = [];
const references = /(?:href|src|data-include)="([^"]+)"/g;
for (const file of htmlFiles) {
  const source = fs.readFileSync(file, "utf8");
  for (const match of source.matchAll(references)) {
    const value = match[1];
    if (/^(?:https?:|mailto:|tel:|#|javascript:)/.test(value)) continue;
    const clean = value.split(/[?#]/)[0];
    if (!clean) continue;
    const target = clean.startsWith("/") ? path.join(root, clean.slice(1)) : path.resolve(path.dirname(file), clean);
    if (!fs.existsSync(target)) missing.push(`${path.relative(root, file)} -> ${value}`);
  }
}
if (missing.length) { console.error("존재하지 않는 내부 링크/자산:\n" + missing.join("\n")); process.exitCode = 1; }
else console.log(`검사 완료: HTML ${htmlFiles.length}개, 누락 링크 0개`);
