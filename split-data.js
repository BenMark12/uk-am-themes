#!/usr/bin/env node
/**
 * split-data.js
 * 
 * Reads your monolithic data.json and splits it into:
 *   data/themes.json        ← themes array only
 *   data/detail/1.json      ← detailData for theme ID 1
 *   data/detail/4.json      ← detailData for theme ID 4
 *   ...etc
 *
 * Usage:
 *   node split-data.js
 *
 * Expects data.json in the same directory.
 * Creates a /data folder with the split files.
 */

const fs = require("fs");
const path = require("path");

const INPUT = path.join(__dirname, "data.json");
const OUT_DIR = path.join(__dirname, "data");
const DETAIL_DIR = path.join(OUT_DIR, "detail");

// 1. Read the monolithic file
if (!fs.existsSync(INPUT)) {
  console.error("❌ data.json not found in", __dirname);
  process.exit(1);
}

const raw = fs.readFileSync(INPUT, "utf-8");
const data = JSON.parse(raw);

// 2. Create output directories
fs.mkdirSync(DETAIL_DIR, { recursive: true });

// 3. Write themes.json (just the array, no detailData)
const themesPath = path.join(OUT_DIR, "themes.json");
fs.writeFileSync(themesPath, JSON.stringify(data.themes, null, 2));
console.log(`✅ ${themesPath}  (${data.themes.length} themes)`);

// 4. Write each detail file
const detailKeys = Object.keys(data.detailData || {});

if (detailKeys.length === 0) {
  console.log("⚠️  No detailData entries found — only themes.json created.");
} else {
  detailKeys.forEach((id) => {
    const filePath = path.join(DETAIL_DIR, `${id}.json`);
    fs.writeFileSync(filePath, JSON.stringify(data.detailData[id], null, 2));
    const theme = data.themes.find((t) => String(t.id) === String(id));
    const label = theme ? theme.short || theme.theme : `ID ${id}`;
    console.log(`✅ ${filePath}  (${label})`);
  });
}

// 5. Summary
console.log(`\n🎉 Done! Split into ${1 + detailKeys.length} files:`);
console.log(`   data/themes.json`);
detailKeys.forEach((id) => console.log(`   data/detail/${id}.json`));
console.log(`\nYour folder structure should now be:`);
console.log(`   your-project/`);
console.log(`   ├── index.html`);
console.log(`   ├── data.json          ← original (you can keep or delete)`);
console.log(`   ├── split-data.js      ← this script`);
console.log(`   └── data/`);
console.log(`       ├── themes.json`);
console.log(`       └── detail/`);
detailKeys.forEach((id) => console.log(`           ├── ${id}.json`));