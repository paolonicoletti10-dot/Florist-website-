/* The site as it goes online: node tools/release.mjs OUTDIR
 *
 * Copies the last commit's public files into OUTDIR, minifies the stylesheets
 * and scripts, gives them a version in their address (so browsers can keep
 * them for a year and still see the next change at once), and writes the
 * cache rules for the usual static hosts: _headers (Netlify, Cloudflare
 * Pages) and .htaccess (Apache: Aruba, SiteGround and the like).
 * The files in this folder stay as they are written by hand.
 *
 * Needs esbuild, not kept in the project: npm i --no-save esbuild
 * --plain leaves out the versions and the host files (for a preview).
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { createRequire } from "node:module";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const args = process.argv.slice(2), plain = args.includes("--plain"), out = args.find((a) => !a.startsWith("--"));
if (!out) { console.error("usage: node tools/release.mjs OUTDIR [--plain]"); process.exit(1); }
const OUT = resolve(out);
if (existsSync(OUT) && readdirSync(OUT).length) { console.error(OUT + " is not empty"); process.exit(1); }
const ROOT = resolve(import.meta.dirname, "..");

// esbuild from this project, or from the folder the command is run in.
let esbuild;
for (const from of [join(ROOT, "x.js"), join(process.cwd(), "x.js")]) {
  try { esbuild = createRequire(from)("esbuild"); break; } catch { /* next */ }
}
if (!esbuild) { console.error("esbuild is missing: npm i --no-save esbuild"); process.exit(1); }

const git = (...a) => execFileSync("git", ["-C", ROOT, ...a], { maxBuffer: 1 << 28 });
if (git("status", "--porcelain").length) console.warn("note: changes that are not committed are left out");
// (The last two are fonts the site no longer uses.)
const PRIVATE = /^(tests|tools|content)\/|\.md$|^set-domain|^\.git|fonts\/(Fraunces|InstrumentSerif-wordmark)/;
const files = git("ls-files").toString().split("\n").filter((f) => f && !PRIVATE.test(f));

const hash = {}, sizes = { before: 0, after: 0 };
const put = (f, data) => { mkdirSync(dirname(join(OUT, f)), { recursive: true }); writeFileSync(join(OUT, f), data); };
for (const f of files.filter((x) => !x.endsWith(".html"))) {
  let data = git("show", "HEAD:" + f);
  if (/^(css|js)\/.*\.(css|js)$/.test(f)) {
    sizes.before += data.length;
    data = Buffer.from(esbuild.transformSync(data.toString(), { loader: f.endsWith("css") ? "css" : "js", minify: true, legalComments: "none", charset: "utf8", target: f.endsWith("css") ? undefined : "es2017" }).code);
    sizes.after += data.length;
  }
  if (/\.(css|js)$/.test(f)) hash[f] = createHash("sha256").update(data).digest("hex").slice(0, 8);
  put(f, data);
}
for (const f of files.filter((x) => x.endsWith(".html"))) {
  // The notes in the pages are for whoever edits them.
  let t = git("show", "HEAD:" + f).toString().replace(/[ \t]*<!--(?!\[if)[\s\S]*?-->\n?/g, "");
  if (!plain) t = t.replace(/(href|src)="((?:\.\.\/|\/)*)((?:css|js|assets\/vendor)\/[\w.-]+\.(?:css|js))"/g, (m, a, up, p) => {
    if (!hash[p]) throw new Error(f + ": " + p + " is not in the site");
    return `${a}="${up}${p}?v=${hash[p]}"`;
  });
  put(f, t);
}
if (!plain) {
  const YEAR = "public, max-age=31536000, immutable", MONTH = "public, max-age=2592000";
  const SAFE = { "X-Content-Type-Options": "nosniff", "Referrer-Policy": "strict-origin-when-cross-origin", "Permissions-Policy": "camera=(), microphone=(), geolocation=()" };
  put("_headers", ["/*", ...Object.entries(SAFE).map(([k, v]) => `  ${k}: ${v}`),
    ...[["/css/*", YEAR], ["/js/*", YEAR], ["/assets/vendor/*", YEAR], ["/assets/fonts/*", YEAR], ["/assets/img/*", MONTH], ["/assets/video/*", MONTH], ["/assets/brand/*", MONTH]].flatMap(([p, v]) => [p, "  Cache-Control: " + v])].join("\n") + "\n");
  put(".htaccess", `ErrorDocument 404 /404.html
<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/css text/javascript application/javascript image/svg+xml application/json application/xml
</IfModule>
<IfModule mod_headers.c>
${Object.entries(SAFE).map(([k, v]) => `  Header set ${k} "${v}"`).join("\n")}
  <FilesMatch "\\.(css|js|woff2)$">
    Header set Cache-Control "${YEAR}"
  </FilesMatch>
  <FilesMatch "\\.(webp|jpg|png|svg|ico|mp4)$">
    Header set Cache-Control "${MONTH}"
  </FilesMatch>
</IfModule>
<IfModule mod_mime.c>
  AddType font/woff2 .woff2
  AddType image/webp .webp
</IfModule>
`);
}
console.log(`${files.length} files in ${OUT}; styles and scripts ${Math.round(sizes.before / 1024)} KB -> ${Math.round(sizes.after / 1024)} KB`);
