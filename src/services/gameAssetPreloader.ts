/**
 * Менеджер предзагрузки и управления памятью графических ресурсов по актам игры.
 * Перед запуском акта:
 * 1) выгружает из памяти (отзывает Object URL и очищает HTMLImageElement) все ресурсы,
 *    которые больше не используются ни в целевом акте, ни в одном из следующих актов;
 * 2) определяет оптимальную WebP-градацию (sm/md/lg) под физическое разрешение экрана игрока
 *    через сгенерированный при сборке manifest.json (с прозрачным откатом на оригинал);
 * 3) дозагружает только те фоны, спрайты и предметы целевого акта, которых ещё нет в кэше,
 *    и монотонно передаёт реальный процент загрузки (0..100).
 */
import {
  getActAssetUrls,
  getRetainedAssetUrlsFromAct,
  type GameActId,
} from '../data/gameActAssets';
import { resolveAssetUrl } from '../utils/assetUrl';

/** Градация размера сжатого WebP-изображения под текущий экран */
type OptimizedImageTier = 'sm' | 'md' | 'lg';

/** Запись в manifest.json оптимизированных WebP-вариантов для одного исходного пути */
type OptimizedManifest = Record<string, Record<OptimizedImageTier, string>>;

/** Запись о загруженном и декодированном графическом ресурсе в оперативной памяти */
interface CachedGameAsset {
  /** Исходный путь ресурса из манифеста акта (ключ кэша) */
  rawPath: string;
  /** Фактически загруженный URL (сжатый WebP нужной градации или исходный файл) */
  resolvedUrl: string;
  /** Локальный Blob Object URL для мгновенной отрисовки из памяти и гарантированной выгрузки */
  objectUrl: string | null;
  /** Декодированный объект изображения, удерживаемый в памяти на время актуальности ресурса */
  image: HTMLImageElement;
}

/** Публичный путь манифеста сжатых WebP-изображений, формируемого viteGameAssetsPlugin */
const OPTIMIZED_MANIFEST_PATH = '/assets/_optimized/manifest.json';

/** Глобальный кэш загруженных ресурсов текущей игровой сессии */
const loadedAssetsCache = new Map<string, CachedGameAsset>();

/** Карта активных промисов загрузки для исключения дублирующих сетевых запросов (в т.ч. в React StrictMode) */
const inFlightLoads = new Map<string, Promise<void>>();

/** Кэшированный промис загрузки манифеста сжатых WebP-вариантов */
let optimizedManifestPromise: Promise<OptimizedManifest | null> | null = null;

/**
 * Определяет подходящую градацию разрешения WebP (sm/md/lg) под реальную физическую ширину
 * 16:9 игровой сцены на экране устройства пользователя.
 * @returns Идентификатор целевого тира ('sm' <= 960px, 'md' <= 1440px, 'lg' <= 2048px).
 */
function selectScreenImageTier(): OptimizedImageTier {
  if (typeof window === 'undefined') {
    return 'md';
  }
  const viewportWidth = Math.max(window.innerWidth || 1280, 320);
  const viewportHeight = Math.max(window.innerHeight || 720, 320);
  // Учитываем реальную ширину 16:9 игровой рамки на экране и плотность пикселей (до 2x)
  const stageCssWidth = Math.min(viewportWidth, (viewportHeight * 16) / 9);
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const physicalStageWidth = Math.round(stageCssWidth * dpr);

  if (physicalStageWidth <= 1040) {
    return 'sm';
  }
  if (physicalStageWidth <= 1600) {
    return 'md';
  }
  return 'lg';
}

/**
 * Единожды запрашивает manifest.json сжатых WebP-вариантов, создаваемый при сборке и в dev-сервере.
 * При отсутствии манифеста возвращает null, обеспечивая незаметный откат на оригинальные PNG.
 * @returns Промис с картой оптимизированных путей или null.
 */
function loadOptimizedManifest(): Promise<OptimizedManifest | null> {
  if (optimizedManifestPromise) {
    return optimizedManifestPromise;
  }

  optimizedManifestPromise = fetch(resolveAssetUrl(OPTIMIZED_MANIFEST_PATH), { cache: 'no-cache' })
    .then(async (response) => {
      if (!response.ok) {
        return null;
      }
      const data = (await response.json()) as OptimizedManifest;
      return data && typeof data === 'object' ? data : null;
    })
    .catch(() => null);

  return optimizedManifestPromise;
}

/**
 * Подбирает оптимальный URL для загрузки ассета: сжатый WebP под текущий экран из манифеста
 * либо исходный файл через resolveAssetUrl, если оптимизированный вариант отсутствует.
 * @param rawPath Исходный путь ресурса вида '/assets/aistudio/...png'.
 * @param manifest Загруженный манифест оптимизированных WebP-файлов (или null).
 * @param tier Выбранная градация разрешения экрана.
 * @returns Готовый URL для скачивания.
 */
function resolveDownloadUrl(
  rawPath: string,
  manifest: OptimizedManifest | null,
  tier: OptimizedImageTier,
): string {
  const normalizedKey = rawPath.startsWith('/') ? rawPath : `/${rawPath}`;
  const optimizedPath = manifest?.[normalizedKey]?.[tier];
  return resolveAssetUrl(optimizedPath ?? rawPath);
}

/**
 * Полностью освобождает память одного кэшированного ресурса:
 * отзывает Blob Object URL, сбрасывает src изображения и удаляет запись из кэша.
 * @param rawPath Исходный путь выгружаемого ресурса.
 */
function releaseCachedAsset(rawPath: string): void {
  const cached = loadedAssetsCache.get(rawPath);
  if (!cached) {
    return;
  }

  if (cached.objectUrl) {
    URL.revokeObjectURL(cached.objectUrl);
  }
  cached.image.onload = null;
  cached.image.onerror = null;
  cached.image.src = '';
  loadedAssetsCache.delete(rawPath);
}

/**
 * Выгружает из памяти все ранее загруженные ресурсы, которые больше не понадобятся
 * ни в целевом акте, ни в одном из последующих актов.
 * @param targetActId Номер акта, перед которым выполняется очистка памяти.
 * @returns Количество выгруженных из памяти ресурсов.
 */
export function evictUnusedAssetsForAct(targetActId: GameActId): number {
  const retainedSet = getRetainedAssetUrlsFromAct(targetActId);
  const pathsToEvict: string[] = [];

  loadedAssetsCache.forEach((_entry, rawPath) => {
    if (!retainedSet.has(rawPath)) {
      pathsToEvict.push(rawPath);
    }
  });

  pathsToEvict.forEach((rawPath) => {
    releaseCachedAsset(rawPath);
  });

  return pathsToEvict.length;
}

/**
 * Декодирует изображение по указанному URL (objectUrl или обычному URL),
 * гарантируя готовность растрового буфера до показа кадра.
 * @param src URL изображения для декодирования.
 * @returns Промис с загруженным HTMLImageElement.
 */
function loadAndDecodeImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new window.Image();
    img.decoding = 'async';

    const finish = () => {
      if (typeof img.decode === 'function') {
        img
          .decode()
          .then(() => resolve(img))
          .catch(() => resolve(img));
      } else {
        resolve(img);
      }
    };

    img.onload = finish;
    img.onerror = () => reject(new Error(`Не удалось загрузить изображение: ${src}`));
    img.src = src;
  });
}

/**
 * Загружает один графический ресурс через fetch с потоковым отслеживанием реальных байтов,
 * декодирует его в HTMLImageElement и сохраняет в кэше памяти под ключом исходного пути.
 * При ошибке сжатого варианта автоматически откатывается к исходному URL.
 * @param rawPath Исходный путь ресурса из манифеста акта.
 * @param downloadUrl Целевой URL скачивания (сжатый WebP под экран или исходный файл).
 * @param onFraction Колбэк прогресса загрузки этого ресурса в диапазоне [0, 1].
 * @returns Промис завершения загрузки и декодирования ресурса.
 */
async function loadSingleAsset(
  rawPath: string,
  downloadUrl: string,
  onFraction: (fraction: number) => void,
): Promise<void> {
  if (loadedAssetsCache.has(rawPath)) {
    onFraction(1);
    return;
  }

  // Если загрузка этого же файла уже идёт в параллельном вызове, дожидаемся её без дублирования запроса
  const existingFlight = inFlightLoads.get(rawPath);
  if (existingFlight) {
    await existingFlight;
    onFraction(1);
    return;
  }

  const fallbackOriginalUrl = resolveAssetUrl(rawPath);

  const loadPromise = (async () => {
    const fetchAndCache = async (targetUrl: string): Promise<void> => {
      const response = await fetch(targetUrl, { cache: 'force-cache' });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status} при загрузке ${targetUrl}`);
      }

      const contentType = response.headers.get('content-type') || 'image/webp';
      const contentLengthHeader = response.headers.get('content-length');
      const totalBytes = contentLengthHeader ? Number.parseInt(contentLengthHeader, 10) : 0;

      let blob: Blob;
      if (response.body && totalBytes > 0) {
        const reader = response.body.getReader();
        const chunks: BlobPart[] = [];
        let loadedBytes = 0;

        // Читаем поток по чанкам, обновляя долю сетевой загрузки (до 85% вклада файла)
        while (true) {
          const { done, value } = await reader.read();
          if (done) {
            break;
          }
          if (value) {
            chunks.push(value);
            loadedBytes += value.byteLength;
            const downloadFraction = Math.min(0.85, (loadedBytes / totalBytes) * 0.85);
            onFraction(downloadFraction);
          }
        }

        blob = new Blob(chunks, { type: contentType });
      } else {
        blob = await response.blob();
        onFraction(0.85);
      }

      const objectUrl = URL.createObjectURL(blob);
      try {
        const image = await loadAndDecodeImage(objectUrl);
        loadedAssetsCache.set(rawPath, {
          rawPath,
          resolvedUrl: targetUrl,
          objectUrl,
          image,
        });
      } catch {
        URL.revokeObjectURL(objectUrl);
        throw new Error(`Ошибка декодирования ресурса: ${targetUrl}`);
      }
    };

    try {
      await fetchAndCache(downloadUrl);
    } catch {
      // Если сжатый вариант недоступен или не декодировался — пробуем оригинал через fetch или Image
      try {
        if (downloadUrl !== fallbackOriginalUrl) {
          await fetchAndCache(fallbackOriginalUrl);
        } else {
          const image = await loadAndDecodeImage(fallbackOriginalUrl);
          loadedAssetsCache.set(rawPath, {
            rawPath,
            resolvedUrl: fallbackOriginalUrl,
            objectUrl: null,
            image,
          });
        }
      } catch {
        try {
          const image = await loadAndDecodeImage(fallbackOriginalUrl);
          loadedAssetsCache.set(rawPath, {
            rawPath,
            resolvedUrl: fallbackOriginalUrl,
            objectUrl: null,
            image,
          });
        } catch {
          // Не блокируем запуск акта при единичном недоступном файле — завершаем его слот прогресса
        }
      }
    } finally {
      onFraction(1);
    }
  })();

  inFlightLoads.set(rawPath, loadPromise);
  try {
    await loadPromise;
  } finally {
    inFlightLoads.delete(rawPath);
  }
}

/**
 * Выполняет полный цикл подготовки памяти перед запуском акта:
 * 1) выгружает из памяти ресурсы, больше не используемые ни в одном последующем акте;
 * 2) выбирает сжатые WebP-варианты под реальный размер экрана устройства;
 * 3) дозагружает только отсутствующие в памяти фоны, спрайты и предметы целевого акта;
 * 4) монотонно сообщает реальный процент загрузки от 0 до 100.
 * @param targetActId Номер загружаемого акта (1..4).
 * @param onProgress Колбэк обновления реального процента загрузки (целое 0..100).
 * @returns Промис завершения подготовки всех ресурсов акта.
 */
export async function preloadActAssets(
  targetActId: GameActId,
  onProgress: (percent: number) => void,
): Promise<void> {
  // Сначала освобождаем память от материалов, которые больше никогда не понадобятся
  evictUnusedAssetsForAct(targetActId);

  const requiredPaths = getActAssetUrls(targetActId);
  const missingPaths = requiredPaths.filter((rawPath) => !loadedAssetsCache.has(rawPath));

  if (missingPaths.length === 0) {
    onProgress(100);
    return;
  }

  let reportedPercent = 0;
  onProgress(0);

  const [manifest, tier] = await Promise.all([
    loadOptimizedManifest(),
    Promise.resolve(selectScreenImageTier()),
  ]);

  const fractions = new Float64Array(missingPaths.length);

  /** Пересчитывает общий реальный процент загрузки и гарантирует монотонное движение 0..100 */
  const emitProgress = () => {
    let totalFraction = 0;
    for (let index = 0; index < fractions.length; index += 1) {
      totalFraction += fractions[index];
    }
    const nextPercent = Math.min(100, Math.max(0, Math.round((totalFraction / fractions.length) * 100)));
    if (nextPercent > reportedPercent) {
      reportedPercent = nextPercent;
      onProgress(nextPercent);
    }
  };

  await Promise.all(
    missingPaths.map((rawPath, index) => {
      const downloadUrl = resolveDownloadUrl(rawPath, manifest, tier);
      return loadSingleAsset(rawPath, downloadUrl, (fraction) => {
        if (fraction > fractions[index]) {
          fractions[index] = Math.min(1, fraction);
          emitProgress();
        }
      });
    }),
  );

  if (reportedPercent < 100) {
    onProgress(100);
  }
}

/**
 * Возвращает оптимальный URL для отрисовки ресурса:
 * если файл уже предзагружен в оперативную память (в виде сжатого WebP нужного размера),
 * отдаёт его локальный Blob Object URL, иначе — нормализованный исходный путь.
 * @param rawPath Исходный путь ресурса.
 * @returns Готовый URL для атрибута src.
 */
export function getPreloadedAssetUrl(rawPath: string): string {
  const cached = loadedAssetsCache.get(rawPath);
  if (cached?.objectUrl) {
    return cached.objectUrl;
  }
  return resolveAssetUrl(rawPath);
}
