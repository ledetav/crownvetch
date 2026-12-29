/**
 * Плагин Vite для автоматического сжатия и адаптивной нарезки графических ассетов в WebP.
 * Позволяет хранить в репозитории (public/assets/) оригиналы высокого разрешения без ручной обработки:
 * - при сборке (vite build) генерирует в dist/assets/_optimized/ до трёх WebP-вариантов (sm/md/lg)
 *   под разную ширину экрана и плотность пикселей, сохраняя прозрачность PNG, и записывает manifest.json;
 * - в режиме разработки (vite dev) отдаёт manifest.json и нужные WebP-варианты «на лету» с кэшем в памяти.
 */
import { createHash } from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import type { Plugin, ResolvedConfig } from 'vite';

/** Доступные градации качества/разрешения оптимизированных изображений */
export type OptimizedImageTier = 'sm' | 'md' | 'lg';

/** Запись манифеста для одного исходного изображения */
export interface OptimizedImageManifestEntry {
  /** Компактный WebP до 960px (мобильные экраны и компактные окна) */
  sm: string;
  /** Средний WebP до 1440px (стандартные мониторы и ноутбуки 1x) */
  md: string;
  /** Чёткий WebP до 2048px (2K/4K/Retina экраны) */
  lg: string;
}

/** Конфигурация максимальной ширины, высоты и качества сжатия WebP для каждой градации экрана */
const TIER_SETTINGS: Record<
  OptimizedImageTier,
  { maxWidth: number; maxHeight: number; quality: number }
> = {
  sm: { maxWidth: 960, maxHeight: 720, quality: 82 },
  md: { maxWidth: 1440, maxHeight: 1080, quality: 84 },
  lg: { maxWidth: 2048, maxHeight: 1536, quality: 86 },
};

/** Поддерживаемые растровые форматы исходников в public/assets/ */
const RASTER_EXTENSIONS = new Set(['.png', '.jpg', '.jpeg']);

/** Виртуальный/публичный префикс оптимизированных WebP-файлов и манифеста */
const OPTIMIZED_PREFIX = '/assets/_optimized';
const MANIFEST_PUBLIC_PATH = `${OPTIMIZED_PREFIX}/manifest.json`;

/**
 * Рекурсивно собирает все растровые изображения (.png, .jpg, .jpeg) внутри целевого каталога.
 * @param dirPath Абсолютный путь к сканируемой папке.
 * @returns Список абсолютных путей ко всем найденным изображениям.
 */
async function collectRasterFiles(dirPath: string): Promise<string[]> {
  let entries;
  try {
    entries = await fs.readdir(dirPath, { withFileTypes: true });
  } catch {
    return [];
  }

  const results: string[] = [];
  for (const entry of entries) {
    if (entry.name === '_optimized' || entry.name.startsWith('.')) {
      continue;
    }
    const fullPath = path.join(dirPath, entry.name);
    if (entry.isDirectory()) {
      results.push(...(await collectRasterFiles(fullPath)));
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (RASTER_EXTENSIONS.has(ext)) {
        results.push(fullPath);
      }
    }
  }
  return results;
}

/**
 * Преобразует путь исходного файла внутри public/ в стабильный ASCII-идентификатор для имени WebP-файла,
 * чтобы избежать проблем с кириллицей и пробелами в URL на разных хостингах.
 * @param publicAssetPath Нормализованный публичный путь вида '/assets/aistudio/...png'.
 * @returns Короткий детерминированный идентификатор файла (без расширения).
 */
function buildOptimizedSlug(publicAssetPath: string): string {
  const hash = createHash('sha1').update(publicAssetPath).digest('hex').slice(0, 12);
  const rawBase = path.basename(publicAssetPath, path.extname(publicAssetPath));
  const safeBase = rawBase.replace(/[^a-zA-Z0-9_-]+/g, '').slice(0, 24) || 'img';
  return `${safeBase}-${hash}`;
}

/**
 * Конвертирует один исходный растровый файл в WebP нужной градации (без апскейла и с сохранением альфа-канала).
 * Ограничение по ширине и высоте (`fit: 'inside'`) одинаково аккуратно сжимает как 16:9 фоны,
 * так и вертикальные спрайты персонажей.
 * @param sourceFilePath Абсолютный путь к исходнику в public/assets/.
 * @param tier Целевая градация экрана (sm, md или lg).
 * @returns Бинарный буфер готового WebP-изображения.
 */
async function renderOptimizedWebp(
  sourceFilePath: string,
  tier: OptimizedImageTier,
): Promise<Buffer> {
  const { maxWidth, maxHeight, quality } = TIER_SETTINGS[tier];
  return sharp(sourceFilePath, { failOn: 'none' })
    .rotate()
    .resize({
      width: maxWidth,
      height: maxHeight,
      withoutEnlargement: true,
      fit: 'inside',
    })
    .webp({
      quality,
      alphaQuality: 92,
      effort: 4,
    })
    .toBuffer();
}

/**
 * Сканирует public/assets/ и формирует карту соответствия исходных путей и оптимизированных WebP-вариантов.
 * @param publicDir Абсолютный путь к папке public проекта.
 * @returns Карта манифеста и обратный индекс (URL оптимизированного файла -> исходник и тир).
 */
async function scanAssetsManifest(publicDir: string): Promise<{
  manifest: Record<string, OptimizedImageManifestEntry>;
  reverseLookup: Map<string, { sourcePath: string; tier: OptimizedImageTier }>;
}> {
  const assetsRoot = path.join(publicDir, 'assets');
  const files = await collectRasterFiles(assetsRoot);
  const manifest: Record<string, OptimizedImageManifestEntry> = {};
  const reverseLookup = new Map<string, { sourcePath: string; tier: OptimizedImageTier }>();

  for (const filePath of files) {
    const relativeToPublic = path.relative(publicDir, filePath).split(path.sep).join('/');
    const publicPath = `/${relativeToPublic}`;
    const slug = buildOptimizedSlug(publicPath);

    const smPath = `${OPTIMIZED_PREFIX}/sm/${slug}.webp`;
    const mdPath = `${OPTIMIZED_PREFIX}/md/${slug}.webp`;
    const lgPath = `${OPTIMIZED_PREFIX}/lg/${slug}.webp`;

    manifest[publicPath] = { sm: smPath, md: mdPath, lg: lgPath };
    reverseLookup.set(smPath, { sourcePath: filePath, tier: 'sm' });
    reverseLookup.set(mdPath, { sourcePath: filePath, tier: 'md' });
    reverseLookup.set(lgPath, { sourcePath: filePath, tier: 'lg' });
  }

  return { manifest, reverseLookup };
}

/**
 * Создаёт плагин Vite для автоматической WebP-оптимизации изображений под размер экрана.
 * @returns Экземпляр плагина Vite.
 */
export function viteGameAssetsPlugin(): Plugin {
  let resolvedConfig: ResolvedConfig;

  return {
    name: 'vite-game-assets-webp',

    configResolved(config) {
      resolvedConfig = config;
    },

    // В dev-режиме отдаём manifest.json и сжимаем запрошенные WebP-варианты с кэшированием в памяти
    configureServer(server) {
      const memoryCache = new Map<string, { mtimeMs: number; buffer: Buffer }>();
      const basePrefix = resolvedConfig.base === '/' ? '' : resolvedConfig.base.replace(/\/+$/, '');

      server.middlewares.use(async (req, res, next) => {
        const rawUrl = req.url?.split('?')[0] ?? '';
        const normalizedUrl =
          basePrefix && rawUrl.startsWith(basePrefix) ? rawUrl.slice(basePrefix.length) : rawUrl;

        if (!normalizedUrl.startsWith(OPTIMIZED_PREFIX)) {
          next();
          return;
        }

        try {
          const { manifest, reverseLookup } = await scanAssetsManifest(resolvedConfig.publicDir);

          if (normalizedUrl === MANIFEST_PUBLIC_PATH) {
            res.setHeader('Content-Type', 'application/json; charset=utf-8');
            res.setHeader('Cache-Control', 'no-cache');
            res.end(JSON.stringify(manifest));
            return;
          }

          const target = reverseLookup.get(normalizedUrl);
          if (!target) {
            next();
            return;
          }

          const stat = await fs.stat(target.sourcePath);
          const cached = memoryCache.get(normalizedUrl);
          let buffer: Buffer;

          if (cached && cached.mtimeMs === stat.mtimeMs) {
            buffer = cached.buffer;
          } else {
            buffer = await renderOptimizedWebp(target.sourcePath, target.tier);
            memoryCache.set(normalizedUrl, { mtimeMs: stat.mtimeMs, buffer });
          }

          res.setHeader('Content-Type', 'image/webp');
          res.setHeader('Content-Length', String(buffer.byteLength));
          res.setHeader('Cache-Control', 'public, max-age=3600');
          res.end(buffer);
        } catch {
          next();
        }
      });
    },

    // На этапе production-сборки генерируем все сжатые WebP-варианты и manifest.json прямо в dist/
    async closeBundle() {
      if (resolvedConfig.command !== 'build') {
        return;
      }

      const outDir = path.resolve(resolvedConfig.root, resolvedConfig.build.outDir);
      const { manifest, reverseLookup } = await scanAssetsManifest(resolvedConfig.publicDir);

      const tiers: OptimizedImageTier[] = ['sm', 'md', 'lg'];
      await Promise.all(
        tiers.map((tier) =>
          fs.mkdir(path.join(outDir, 'assets', '_optimized', tier), { recursive: true }),
        ),
      );

      // Обрабатываем файлы небольшими батчами, чтобы не перегружать CPU и память при сборке в CI
      const tasks = Array.from(reverseLookup.entries());
      const CONCURRENCY = 6;
      for (let i = 0; i < tasks.length; i += CONCURRENCY) {
        const batch = tasks.slice(i, i + CONCURRENCY);
        await Promise.all(
          batch.map(async ([optimizedUrl, { sourcePath, tier }]) => {
            const outputFilePath = path.join(outDir, optimizedUrl.replace(/^\/+/, ''));
            const buffer = await renderOptimizedWebp(sourcePath, tier);
            await fs.writeFile(outputFilePath, buffer);
          }),
        );
      }

      const manifestOutPath = path.join(outDir, 'assets', '_optimized', 'manifest.json');
      await fs.writeFile(manifestOutPath, JSON.stringify(manifest), 'utf-8');
    },
  };
}
