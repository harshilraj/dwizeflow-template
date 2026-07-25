const fs = require('fs');
const path = require('path');

const rootDir = __dirname;
const htmlFiles = [
  'index.html',
  'home.html',
  'about-us.html',
  'services.html',
  'projects.html',
  'pricing.html',
  'blog.html',
  'contact.html',
  'services/branding.html'
];

console.log('--- SCANNING HTML FILES & ASSETS ---');
const report = {
  pagesDiscovered: [],
  assetsDiscovered: new Set(),
  brokenLinks: [],
  missingAssets: []
};

// Simple link regex and asset regex
const hrefRegex = /href="([^"]+)"/g;
const srcRegex = /src="([^"]+)"/g;
const srcsetRegex = /srcset="([^"]+)"/g;

htmlFiles.forEach(file => {
  const filePath = path.join(rootDir, file);
  if (!fs.existsSync(filePath)) {
    console.error(`Page not found: ${file}`);
    return;
  }
  report.pagesDiscovered.push(file);

  const content = fs.readFileSync(filePath, 'utf8');

  // Find all links
  let match;
  while ((match = hrefRegex.exec(content)) !== null) {
    const link = match[1];
    if (link.startsWith('http') || link.startsWith('#') || link.startsWith('mailto:') || link.startsWith('tel:')) {
      continue;
    }
    // Resolve link path relative to the file's folder
    const fileDir = path.dirname(file);
    let resolvedLink = link.startsWith('/') ? link.substring(1) : path.join(fileDir, link).replace(/\\/g, '/');

    // Check if the file exists or needs routing
    let targetFile = resolvedLink;
    if (!targetFile.endsWith('.html') && !targetFile.includes('.')) {
      targetFile += '.html';
    }

    const fullTargetPath = path.join(rootDir, targetFile);
    if (!fs.existsSync(fullTargetPath)) {
      report.brokenLinks.push({ from: file, to: link, resolved: targetFile });
    }
  }

  // Find all src assets
  while ((match = srcRegex.exec(content)) !== null) {
    const src = match[1];
    if (src.startsWith('http') || src.startsWith('data:')) {
      continue;
    }
    const cleanSrc = src.split('?')[0];
    const fileDir = path.dirname(file);
    const resolvedAsset = cleanSrc.startsWith('/') ? cleanSrc.substring(1) : path.join(fileDir, cleanSrc).replace(/\\/g, '/');
    const fullAssetPath = path.join(rootDir, resolvedAsset);
    report.assetsDiscovered.add(resolvedAsset);
    if (!fs.existsSync(fullAssetPath)) {
      report.missingAssets.push({ from: file, asset: src, resolved: resolvedAsset });
    }
  }

  // Find all srcset assets
  while ((match = srcsetRegex.exec(content)) !== null) {
    const srcset = match[1];
    const parts = srcset.split(',').map(p => p.trim().split(' ')[0]);
    parts.forEach(part => {
      if (part.startsWith('http') || part.startsWith('data:') || !part) {
        return;
      }
      const cleanPart = part.split('?')[0];
      const fileDir = path.dirname(file);
      const resolvedAsset = cleanPart.startsWith('/') ? cleanPart.substring(1) : path.join(fileDir, cleanPart).replace(/\\/g, '/');
      const fullAssetPath = path.join(rootDir, resolvedAsset);
      report.assetsDiscovered.add(resolvedAsset);
      if (!fs.existsSync(fullAssetPath)) {
        report.missingAssets.push({ from: file, asset: part, resolved: resolvedAsset });
      }
    });
  }
});

console.log('Pages Discovered:', report.pagesDiscovered);
console.log('Total Unique Assets Discovered:', report.assetsDiscovered.size);
console.log('Broken Links found (before server routing/fixes):', report.brokenLinks.length);
report.brokenLinks.forEach(b => console.log(`  - In ${b.from}: Broken link to "${b.to}" (Resolved as "${b.resolved}")`));
console.log('Missing Assets found:', report.missingAssets.length);
