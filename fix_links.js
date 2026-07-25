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

const exactMappings = {
  '/home': 'home.html',
  '/about-us': 'about-us.html',
  '/services': 'services.html',
  '/pricing': 'pricing.html',
  '/projects': 'projects.html',
  '/blog': 'blog.html',
  '/contact': 'contact.html',
  '/services/branding': 'services/branding.html',
  '/template-info/style-guide': '#',
  '/template-info/licenses': '#',
  '/template-info/changelog': '#',
  '/401': '#',
  '/404': '#'
};

htmlFiles.forEach(file => {
  const filePath = path.join(rootDir, file);
  if (!fs.existsSync(filePath)) return;

  let content = fs.readFileSync(filePath, 'utf8');
  const isSubdir = file.includes('/');

  // First replace exact mapping keys
  Object.keys(exactMappings).forEach(key => {
    let target = exactMappings[key];
    if (target !== '#') {
      if (isSubdir) {
        if (target === 'services/branding.html') {
          target = 'branding.html';
        } else {
          target = '../' + target;
        }
      }
    }

    const regex = new RegExp(`href="${key}"`, 'g');
    content = content.replace(regex, `href="${target}"`);

    const regexSlash = new RegExp(`href="${key}/"`, 'g');
    content = content.replace(regexSlash, `href="${target}"`);
  });

  // Now handle dynamic routes with regex
  // Let's replace any href="/services/..." that are left
  // Match any href="/services/[anything]" except branding
  content = content.replace(/href="\/services\/(?!branding)([a-zA-Z0-9\-_]+)"/g, (match, sub) => {
    return `href="${isSubdir ? '../services.html' : 'services.html'}"`;
  });

  // Match any href="/projects/[anything]"
  content = content.replace(/href="\/projects\/([a-zA-Z0-9\-_]+)"/g, (match, sub) => {
    return `href="${isSubdir ? '../projects.html' : 'projects.html'}"`;
  });

  // Match any href="/blog/[anything]"
  content = content.replace(/href="\/blog\/([a-zA-Z0-9\-_]+)"/g, (match, sub) => {
    return `href="${isSubdir ? '../blog.html' : 'blog.html'}"`;
  });

  // Match any href="/blog-category/[anything]"
  content = content.replace(/href="\/blog-category\/([a-zA-Z0-9\-_]+)"/g, (match, sub) => {
    return `href="${isSubdir ? '../blog.html' : 'blog.html'}"`;
  });

  fs.writeFileSync(filePath, content, 'utf8');
  console.log(`Updated links (including dynamic) in ${file}`);
});
