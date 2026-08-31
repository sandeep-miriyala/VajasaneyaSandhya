// scripts/generate-library-manifest.js
//
// Runs ONCE at build time (wired into package.json's build script,
// below), NOT at runtime inside a serverless function. This is the
// actual fix for the "audio/video/books empty" bug: outputFileTracingExcludes
// correctly keeps these large folders OUT of serverless function
// bundles (needed to stay under Vercel's 250MB function size limit),
// but that same exclusion means any RUNTIME fs.readdirSync() call
// inside an API route finds nothing -- those files were never bundled
// into that function's filesystem.
//
// The fix: never call fs.readdirSync() on these folders at runtime at
// all. Generate the file list ONCE here, during the build (when the
// build machine has full, unrestricted access to every file --
// outputFileTracingExcludes only affects what gets bundled into
// functions AFTER the build, not the build process itself), and write
// the result to public/library-manifest.json -- a plain static file,
// served by Vercel's CDN like any other public/ asset, with ZERO
// serverless function involvement and therefore no conflict with the
// tracing exclusion at all.

const fs = require('fs');
const path = require('path');

const publicDir = path.join(process.cwd(), 'public');
const outputPath = path.join(publicDir, 'library-manifest.json');
const manifest = {};

function isFile(p) {
  try {
    return fs.existsSync(p) && fs.statSync(p).isFile();
  } catch {
    return false;
  }
}

function scanFlatFolder(folderName) {
  const dirPath = path.join(publicDir, folderName);
  if (!fs.existsSync(dirPath) || !fs.statSync(dirPath).isDirectory()) return;
  const files = fs.readdirSync(dirPath).filter((f) => !f.startsWith('.') && isFile(path.join(dirPath, f)));
  if (files.length > 0) manifest[folderName] = files;
}

// Top-level content folders
['books', 'audio', 'video'].forEach(scanFlatFolder);

// Any OTHER top-level folder, generically (mirrors the old runtime
// manifest route's behavior) -- excluding known non-content folders.
const EXCLUDED_TOP_LEVEL = ['e2e', 'Fonts', 'LLM', 'icons', 'books', 'audio', 'video'];
fs.readdirSync(publicDir).forEach((item) => {
  const itemPath = path.join(publicDir, item);
  try {
    if (fs.statSync(itemPath).isDirectory() && !item.startsWith('.') && !EXCLUDED_TOP_LEVEL.includes(item)) {
      scanFlatFolder(item);
    }
  } catch (e) {
    console.error(`generate-library-manifest: error reading ${itemPath}:`, e.message);
  }
});

// icons/ subfolders specifically (Calendar, Steps, Wallpapers, etc.) --
// same generic scan as before, just moved to build time.
const iconsDir = path.join(publicDir, 'icons');
if (fs.existsSync(iconsDir) && fs.statSync(iconsDir).isDirectory()) {
  fs.readdirSync(iconsDir).forEach((subItem) => {
    const subItemPath = path.join(iconsDir, subItem);
    try {
      if (fs.statSync(subItemPath).isDirectory() && !subItem.startsWith('.')) {
        const subFiles = fs
          .readdirSync(subItemPath)
          .filter((f) => !f.startsWith('.') && isFile(path.join(subItemPath, f)));
        if (subFiles.length > 0) manifest[`icons/${subItem}`] = subFiles;
      }
    } catch (e) {
      console.error(`generate-library-manifest: error reading icons subfolder ${subItemPath}:`, e.message);
    }
  });
}

fs.writeFileSync(outputPath, JSON.stringify(manifest, null, 2), 'utf-8');

const totalFiles = Object.values(manifest).reduce((sum, arr) => sum + arr.length, 0);
console.log(
  `generate-library-manifest: wrote ${outputPath} with ${Object.keys(manifest).length} folders, ${totalFiles} files total.`
);