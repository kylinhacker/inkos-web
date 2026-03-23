const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, '..', 'server');
const destDir = path.join(__dirname, '..', 'dist-server');

function copyDir(src, dest) {
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }

  const entries = fs.readdirSync(src, { withFileTypes: true });

  for (const entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

try {
  copyDir(srcDir, destDir);
  console.log('Server built successfully to dist-server/');
} catch (err) {
  console.error('Build failed:', err);
  process.exit(1);
}
