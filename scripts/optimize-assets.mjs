import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const ROOT = process.cwd();
const IMAGE_PRODUIT = path.join(ROOT, 'Image produit');
const OUT_ROOT = path.join(ROOT, 'public', 'images');
const OUT_PRODUCTS = path.join(OUT_ROOT, 'products');

fs.mkdirSync(OUT_PRODUCTS, { recursive: true });

// Supprime toute ancienne image produit qui ne fait plus partie du nouveau jeu officiel
for (const oldFile of fs.readdirSync(OUT_PRODUCTS)) {
  if (oldFile.endsWith('.webp') || oldFile.endsWith('.png') || oldFile.endsWith('.jpg')) {
    fs.unlinkSync(path.join(OUT_PRODUCTS, oldFile));
  }
}

// Résout proprement les noms avec accents (macOS NFD vs NFC)
function resolveInImageProduit(targetName) {
  const exact = path.join(IMAGE_PRODUIT, targetName);
  if (fs.existsSync(exact)) return exact;
  const normalizedTarget = targetName.normalize('NFC').toLowerCase();
  const match = fs
    .readdirSync(IMAGE_PRODUIT)
    .find((f) => f.normalize('NFC').toLowerCase() === normalizedTarget);
  if (!match) {
    throw new Error(`Missing source asset in Image produit/: ${targetName}`);
  }
  return path.join(IMAGE_PRODUIT, match);
}

const JOBS = [
  { src: 'logo.jpeg', dest: path.join(OUT_ROOT, 'logo-zi-store.webp'), width: 640, quality: 92 },
  // Exclusivement les 7 Kits complets officiels présents dans Image produit/
  { src: 'Kit minceur VIP 18500 fcfa.jpeg', dest: path.join(OUT_PRODUCTS, 'kit-minceur-vip.webp'), width: 1254, quality: 90 },
  { src: 'Kit minceur caviar 14000 fcfa.jpeg', dest: path.join(OUT_PRODUCTS, 'kit-minceur-caviar.webp'), width: 1254, quality: 90 },
  { src: 'Kit ventre plat VIP 18.500 fcfa.jpeg', dest: path.join(OUT_PRODUCTS, 'kit-ventre-plat-vip.webp'), width: 1448, quality: 90 },
  { src: 'Kit ventre plat caviar 14000 fcfa.jpeg', dest: path.join(OUT_PRODUCTS, 'kit-ventre-plat-caviar.webp'), width: 1448, quality: 90 },
  { src: 'Duo nourrice VIP 10.500fcfa.jpeg', dest: path.join(OUT_PRODUCTS, 'duo-nourrice-vip.webp'), width: 1200, quality: 90 },
  { src: 'Duo nourrice caviar 6500.jpeg', dest: path.join(OUT_PRODUCTS, 'duo-nourrice-caviar.webp'), width: 1200, quality: 90 },
  { src: 'Duo nourrice simple 4500 fcfa.jpeg', dest: path.join(OUT_PRODUCTS, 'duo-nourrice-simple.webp'), width: 1200, quality: 90 },
];

async function run() {
  for (const job of JOBS) {
    const srcPath = resolveInImageProduit(job.src);
    await sharp(srcPath)
      .rotate()
      .resize({ width: job.width, withoutEnlargement: true })
      .webp({ quality: job.quality })
      .toFile(job.dest);
    const stat = fs.statSync(job.dest);
    console.log(`Optimized ${path.basename(job.dest)} (${Math.round(stat.size / 1024)} KB)`);
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
