import fs from 'fs';
import path from 'path';
import zlib from 'zlib';

const EXCLUDED_DIRS = new Set(['node_modules', 'dist', '.git', '.aistudio', '.vscode', '.idea', 'data', 'scripts']);
const EXCLUDED_FILES = new Set(['.env', '.env.local', '.env.production', '.DS_Store', 'buyerPackager.ts']);

function walkProjectFiles(rootDir: string, currentDir = rootDir): { relPath: string; fullPath: string; mtime: Date }[] {
  const entries = fs.readdirSync(currentDir, { withFileTypes: true });
  const results: { relPath: string; fullPath: string; mtime: Date }[] = [];

  for (const entry of entries) {
    const fullPath = path.join(currentDir, entry.name);
    const relPath = path.relative(rootDir, fullPath).replace(/\\/g, '/');

    if (entry.isDirectory()) {
      if (EXCLUDED_DIRS.has(entry.name)) continue;
      results.push(...walkProjectFiles(rootDir, fullPath));
    } else if (entry.isFile()) {
      if (EXCLUDED_FILES.has(entry.name)) continue;
      const stat = fs.statSync(fullPath);
      results.push({ relPath, fullPath, mtime: stat.mtime });
    }
  }
  return results;
}

function toDosTimeDate(date: Date): { dosTime: number; dosDate: number } {
  const year = Math.max(1980, date.getFullYear());
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const hours = date.getHours();
  const minutes = date.getMinutes();
  const seconds = Math.floor(date.getSeconds() / 2);

  const dosTime = (hours << 11) | (minutes << 5) | seconds;
  const dosDate = ((year - 1980) << 9) | (month << 5) | day;
  return { dosTime, dosDate };
}

export function buildBuyerReleaseZip(rootDir: string): Buffer {
  const diskFiles = walkProjectFiles(rootDir);

  const items: { name: string; content: Buffer; mtime: Date }[] = diskFiles.map((f) => {
    let content = fs.readFileSync(f.fullPath);
    if (f.relPath === 'package.json') {
      try {
        const pkg = JSON.parse(content.toString('utf8'));
        if (pkg.scripts && pkg.scripts['license:generate']) {
          delete pkg.scripts['license:generate'];
        }
        content = Buffer.from(`${JSON.stringify(pkg, null, 4)}\n`, 'utf8');
      } catch {
        // leave unmodified if parse fails
      }
    }
    return {
      name: `workshop-it/${f.relPath}`,
      content,
      mtime: f.mtime
    };
  });

  // Add buyer installation guide right inside the package root
  const guide = `Workshop iT — Commercial Buyer Installation Guide
==================================================

1. Upload all files inside this folder to your server or public_html directory.
2. Copy .env.example to .env and adjust PORT if required by your Node.js hosting panel.
3. Install dependencies and build:
     npm install
     npm run build
     npm start
4. Open your domain in a browser (https://yourdomain.com).
   Because no install.lock.json exists in /data, the 4-Step Domain Installer Wizard
   will appear automatically on first page load.
5. Enter the Activation Key issued by the vendor for your domain, configure your
   database (Local Persistent Store, PostgreSQL, or MySQL / MariaDB), and create
   your Super Administrator account.
`;
  items.push({
    name: 'workshop-it/BUYER_INSTALL_README.txt',
    content: Buffer.from(guide, 'utf8'),
    mtime: new Date()
  });

  const localParts: Buffer[] = [];
  const centralParts: Buffer[] = [];
  let offset = 0;

  for (const item of items) {
    const nameBuf = Buffer.from(item.name, 'utf8');
    const uncompressed = item.content;
    const compressed = zlib.deflateRawSync(uncompressed);
    const crc = zlib.crc32(uncompressed) >>> 0;
    const { dosTime, dosDate } = toDosTimeDate(item.mtime);

    // Local File Header (30 bytes + name)
    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4); // version needed
    localHeader.writeUInt16LE(0x0800, 6); // UTF-8 flag
    localHeader.writeUInt16LE(8, 8); // deflate
    localHeader.writeUInt16LE(dosTime, 10);
    localHeader.writeUInt16LE(dosDate, 12);
    localHeader.writeUInt32LE(crc, 14);
    localHeader.writeUInt32LE(compressed.length, 18);
    localHeader.writeUInt32LE(uncompressed.length, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28);

    localParts.push(localHeader, nameBuf, compressed);

    // Central Directory Header (46 bytes + name)
    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(20, 4); // version made by
    centralHeader.writeUInt16LE(20, 6); // version needed
    centralHeader.writeUInt16LE(0x0800, 8); // UTF-8 flag
    centralHeader.writeUInt16LE(8, 10); // deflate
    centralHeader.writeUInt16LE(dosTime, 12);
    centralHeader.writeUInt16LE(dosDate, 14);
    centralHeader.writeUInt32LE(crc, 16);
    centralHeader.writeUInt32LE(compressed.length, 20);
    centralHeader.writeUInt32LE(uncompressed.length, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30);
    centralHeader.writeUInt16LE(0, 32);
    centralHeader.writeUInt16LE(0, 34);
    centralHeader.writeUInt16LE(0, 36);
    centralHeader.writeUInt32LE(0, 38);
    centralHeader.writeUInt32LE(offset, 42);

    centralParts.push(centralHeader, nameBuf);
    offset += localHeader.length + nameBuf.length + compressed.length;
  }

  const centralDirBuf = Buffer.concat(centralParts);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(items.length, 8);
  eocd.writeUInt16LE(items.length, 10);
  eocd.writeUInt32LE(centralDirBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, centralDirBuf, eocd]);
}
