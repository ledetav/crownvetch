/**
 * Сервис предзагрузки ресурсов сборной анимированной шапки crownvetch и её аудиотемы.
 * Предзагружает и декодирует в памяти все WebP-спрайты персонажей, миниатюры полароидов,
 * прогревает процедурную текстуру плёночного зерна и буферизует MP3-трек шапки
 * (часть 1 до 1:34 с плавными затуханиями) с монотонным прогрессом 0..100%.
 */
import { HEADER_POLAROID_THUMBNAILS, HEADER_SPRITE_LAYERS } from '../data/headerConfig';
import { resolveAssetUrl } from '../utils/assetUrl';
import { getFilmGrainPatternUrl } from '../utils/headerTextures';

/** Публичный путь к зацикленной аудиотеме шапки (0:00–1:34 с fade-in/fade-out) */
export const HEADER_THEME_AUDIO_PATH = '/assets/audio/header-theme.mp3';

/** Результат предзагрузки ресурсов стартовой шапки */
export interface PreloadedHeaderBundle {
  /** Готовый URL аудиодорожки шапки (локальный Blob URL или исходный путь при откате) */
  audioUrl: string;
}

/** Кэш декодированных HTMLImageElement, удерживаемых в памяти для мгновенного старта шапки */
const decodedHeaderImages = new Map<string, HTMLImageElement>();

/** Кэш локального Blob URL для аудиотемы шапки */
let cachedHeaderAudioUrl: string | null = null;

/** Активный промис предзагрузки (защита от повторных запросов в React StrictMode) */
let activePreloadPromise: Promise<PreloadedHeaderBundle> | null = null;

/**
 * Загружает и декодирует одно графическое изображение шапки в оперативную память.
 * @param rawPath Публичный путь к изображению.
 * @param onFraction Колбэк прогресса загрузки файла в диапазоне [0, 1].
 * @returns Промис завершения загрузки и декодирования.
 */
async function preloadSingleImage(
  rawPath: string,
  onFraction: (fraction: number) => void,
): Promise<void> {
  if (decodedHeaderImages.has(rawPath)) {
    onFraction(1);
    return;
  }

  const resolvedUrl = resolveAssetUrl(rawPath);

  await new Promise<void>((resolve) => {
    const img = new window.Image();
    img.decoding = 'async';

    const finish = () => {
      decodedHeaderImages.set(rawPath, img);
      onFraction(1);
      resolve();
    };

    img.onload = () => {
      onFraction(0.75);
      if (typeof img.decode === 'function') {
        img
          .decode()
          .then(finish)
          .catch(finish);
      } else {
        finish();
      }
    };

    img.onerror = () => {
      // Не блокируем вход при единичной сетевой ошибке
      onFraction(1);
      resolve();
    };

    img.src = resolvedUrl;
  });
}

/**
 * Потоково скачивает MP3-трек шапки в Blob Object URL для мгновенного воспроизведения без лагов.
 * @param rawPath Публичный путь к аудиофайлу.
 * @param onFraction Колбэк реального прогресса загрузки байтов в диапазоне [0, 1].
 * @returns Промис с готовым URL для HTMLAudioElement.
 */
async function preloadAudioBlob(
  rawPath: string,
  onFraction: (fraction: number) => void,
): Promise<string> {
  if (cachedHeaderAudioUrl) {
    onFraction(1);
    return cachedHeaderAudioUrl;
  }

  const resolvedUrl = resolveAssetUrl(rawPath);

  try {
    const response = await fetch(resolvedUrl, { cache: 'force-cache' });
    if (!response.ok) {
      onFraction(1);
      return resolvedUrl;
    }

    const contentType = response.headers.get('content-type') || 'audio/mpeg';
    const contentLengthHeader = response.headers.get('content-length');
    const totalBytes = contentLengthHeader ? Number.parseInt(contentLengthHeader, 10) : 0;

    let blob: Blob;
    if (response.body && totalBytes > 0) {
      const reader = response.body.getReader();
      const chunks: BlobPart[] = [];
      let loadedBytes = 0;

      // Отслеживаем потоковую загрузку байтов аудио для плавного движения полосы прогресса
      while (true) {
        const { done, value } = await reader.read();
        if (done) {
          break;
        }
        if (value) {
          chunks.push(value);
          loadedBytes += value.byteLength;
          onFraction(Math.min(0.98, loadedBytes / totalBytes));
        }
      }

      blob = new Blob(chunks, { type: contentType });
    } else {
      blob = await response.blob();
    }

    cachedHeaderAudioUrl = URL.createObjectURL(blob);
    onFraction(1);
    return cachedHeaderAudioUrl;
  } catch {
    onFraction(1);
    return resolvedUrl;
  }
}

/**
 * Выполняет полную предзагрузку графики, процедурного зерна и аудиотемы шапки.
 * Передаёт монотонный процент готовности от 0 до 100, аналогично предзагрузке актов.
 * @param onProgress Колбэк обновления процента загрузки (целое 0..100).
 * @returns Промис с объектом готовых ресурсов шапки.
 */
export function preloadHeaderExperience(
  onProgress: (percent: number) => void,
): Promise<PreloadedHeaderBundle> {
  if (cachedHeaderAudioUrl && decodedHeaderImages.size >= HEADER_POLAROID_THUMBNAILS.length) {
    getFilmGrainPatternUrl();
    onProgress(100);
    return Promise.resolve({ audioUrl: cachedHeaderAudioUrl });
  }

  if (activePreloadPromise) {
    return activePreloadPromise.then((bundle) => {
      onProgress(100);
      return bundle;
    });
  }

  const spriteUrls = HEADER_SPRITE_LAYERS.map((layer) => layer.src).filter(
    (src): src is string => Boolean(src),
  );
  const uniqueImagePaths = Array.from(new Set([...spriteUrls, ...HEADER_POLAROID_THUMBNAILS]));

  // Взвешиваем прогресс: 55% приходится на графику и текстуры, 45% — на MP3-аудиодорожку
  const imageWeight = 0.55;
  const audioWeight = 0.45;
  const imageFractions = new Float64Array(uniqueImagePaths.length);
  let audioFraction = 0;
  let reportedPercent = 0;

  onProgress(0);

  /** Пересчитывает взвешенный процент загрузки с гарантией монотонного роста 0..100 */
  const emitProgress = () => {
    let imageSum = 0;
    for (let i = 0; i < imageFractions.length; i += 1) {
      imageSum += imageFractions[i];
    }
    const imageAvg = imageFractions.length > 0 ? imageSum / imageFractions.length : 1;
    const totalRatio = imageAvg * imageWeight + audioFraction * audioWeight;
    const nextPercent = Math.min(100, Math.max(0, Math.round(totalRatio * 100)));

    if (nextPercent > reportedPercent) {
      reportedPercent = nextPercent;
      onProgress(nextPercent);
    }
  };

  activePreloadPromise = (async () => {
    // Предгенерируем тайл плёночного зерна заранее, чтобы не тормозить первый кадр шапки
    getFilmGrainPatternUrl();

    const imageTask = Promise.all(
      uniqueImagePaths.map((imgPath, index) =>
        preloadSingleImage(imgPath, (fraction) => {
          if (fraction > imageFractions[index]) {
            imageFractions[index] = Math.min(1, fraction);
            emitProgress();
          }
        }),
      ),
    );

    const audioTask = preloadAudioBlob(HEADER_THEME_AUDIO_PATH, (fraction) => {
      if (fraction > audioFraction) {
        audioFraction = Math.min(1, fraction);
        emitProgress();
      }
    });

    const [, audioUrl] = await Promise.all([imageTask, audioTask]);
    if (reportedPercent < 100) {
      onProgress(100);
    }

    return { audioUrl };
  })().finally(() => {
    activePreloadPromise = null;
  });

  return activePreloadPromise;
}
