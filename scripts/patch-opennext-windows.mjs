/**
 * Windows: OpenNext copyTracedFiles dùng symlink → EPERM nếu chưa bật Developer Mode.
 * Patch fallback sang junction/copy. An toàn bỏ qua nếu file không tồn tại.
 */
import { readFileSync, writeFileSync, existsSync } from "fs";
import { join } from "path";

const target = join(
  process.cwd(),
  "node_modules",
  "@opennextjs",
  "aws",
  "dist",
  "build",
  "copyTracedFiles.js"
);

if (!existsSync(target)) {
  console.log("patch-opennext-windows: skip (file missing)");
  process.exit(0);
}

let src = readFileSync(target, "utf8");
if (src.includes("Windows without Developer Mode")) {
  console.log("patch-opennext-windows: already patched");
  process.exit(0);
}

const needle = `        if (symlink) {
            try {
                symlinkSync(symlink, to);
            }
            catch (e) {
                if (e.code !== "EEXIST") {
                    throw e;
                }
            }
        }`;

const replacement = `        if (symlink) {
            try {
                symlinkSync(symlink, to);
            }
            catch (e) {
                if (e.code === "EEXIST") {
                    // already linked
                }
                else if (e.code === "EPERM" || e.code === "EACCES") {
                    // Windows without Developer Mode / symlink privilege:
                    // fall back to junction (dirs) or recursive copy.
                    const absoluteFrom = path.resolve(path.dirname(from), symlink);
                    try {
                        const st = statSync(absoluteFrom);
                        if (st.isDirectory()) {
                            symlinkSync(absoluteFrom, to, "junction");
                        }
                        else {
                            copyFileAndMakeOwnerWritable(absoluteFrom, to);
                        }
                    }
                    catch {
                        cpSync(absoluteFrom, to, { recursive: true, force: true });
                    }
                }
                else {
                    throw e;
                }
            }
        }`;

if (!src.includes(needle)) {
  console.log("patch-opennext-windows: pattern not found (upstream changed?)");
  process.exit(0);
}

writeFileSync(target, src.replace(needle, replacement));
console.log("patch-opennext-windows: patched OK");
