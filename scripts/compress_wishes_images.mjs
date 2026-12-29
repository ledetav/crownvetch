/**
 * Утилита пакетного сжатия изображений поздравлений для страницы /wishes.
 * Берёт исходники (PNG/JPG/JPEG/WebP) из public/assets/wishes/raw/,
 * уменьшает ширину до 960px с сохранением пропорций, конвертирует в лёгкий WebP
 * (quality: 78, effort: 6) в public/assets/wishes/ и печатает точные размеры width/height
 * для вставки в src/data/wishesData.ts без смещения вёрстки (CLS = 0).
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const RAW_DIR = path.resolve(process.argv[2] || 'public/assets/wishes/raw');
const OUT_DIR = path.resolve(process.argv[3] || 'public/assets/wishes');
const MAX_WIDTH = 960;
const WEBP_QUALITY = 78;
const SUPPORTED_EXT = new Set(['.png', '.jpg', '.jpeg', '.webp', '.avif']);

/**
 * Сжимает одно изображение в оптимизированный WebP с сохранением исходных пропорций.
 * @param inputPath Полный путь к исходному изображению.
 * @param outputName Базовое имя выходного файла без расширения.
 * @returns Сведения о сжатом файле (публичный путь, ширина, высота и вес в КБ).
 */
async function compressSingleImage(inputPath, outputName) {
  const outPath = path.join(OUT_DIR, `${outputName}.webp`);
  const info = await sharp(inputPath)
    .rotate()
    .resize({ width: MAX_WIDTH, withoutEnlargement: true })
    .webp({ quality: WEBP_QUALITY, effort: 6 })
    .toFile(outPath);

  return {
    src: `/assets/wishes/${outputName}.webp`,
    width: info.width,
    height: info.height,
    sizeKb: Math.round(info.size / 1024),
  };
}

/**
 * Проходит по входной директории, сжимает все найденные изображения и выводит сводку в JSON.
 */
async function run() {
  if (!fs.existsSync(RAW_DIR)) {
    console.log(`Директория с исходниками не найдена: ${RAW_DIR}`);
    console.log('Положите картинки поздравлений в public/assets/wishes/raw/ и запустите скрипт снова.');
    return;
  }

  fs.mkdirSync(OUT_DIR, { recursive: true });
  const entries = fs.readdirSync(RAW_DIR).filter((file) => {
    const ext = path.extname(file).toLowerCase();
    return SUPPORTED_EXT.has(ext);
  });

  if (entries.length === 0) {
    console.log(`В ${RAW_DIR} нет поддерживаемых изображений (.png/.jpg/.webp).`);
    return;
  }

  const results = [];
  for (const filename of entries) {
    const baseName = path.basename(filename, path.extname(filename)).replace(/\s+/g, '-').toLowerCase();
    const result = await compressSingleImage(path.join(RAW_DIR, filename), baseName);
    results.push(result);
    console.log(`OK ${filename} -> ${result.src} (${result.width}x${result.height}, ${result.sizeKb}KB)`);
  }

  console.log('\nГотовые записи для src/data/wishesData.ts:');
  console.log(JSON.stringify(results, null, 2));
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
