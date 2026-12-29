/**
 * Сервис предзагрузки второй части зацикленной музыкальной темы (wishes-theme.mp3)
 * для страницы поздравлений (/wishes). Скачивает MP3 в локальный Blob Object URL
 * один раз на сессию (с защитой от повторных запросов в StrictMode), чтобы музыка
 * стартовала мгновенно и без подтормаживаний при переходе из постскриптума Акта IV.
 */
import { WISHES_THEME_AUDIO_PATH } from '../data/wishesData';
import { resolveAssetUrl } from '../utils/assetUrl';

/** Кэшированный локальный Blob URL предзагруженной аудиодорожки страницы поздравлений */
let cachedWishesAudioUrl: string | null = null;

/** Активный промис загрузки для дедупликации параллельных вызовов */
let activeWishesAudioPromise: Promise<string> | null = null;

/**
 * Возвращает уже закэшированный Blob URL аудиотемы поздравлений (или null, если ещё не загружен).
 * @returns Локальный Blob URL или null.
 */
export function getCachedWishesAudioUrl(): string | null {
  return cachedWishesAudioUrl;
}

/**
 * Загружает и буферизует MP3-трек страницы поздравлений (/wishes) в локальный Blob Object URL.
 * При сетевой ошибке мягко откатывается к обычному публичному URL файла.
 * @returns Промис с готовым URL для HTMLAudioElement.
 */
export function preloadWishesAudio(): Promise<string> {
  if (cachedWishesAudioUrl) {
    return Promise.resolve(cachedWishesAudioUrl);
  }
  if (activeWishesAudioPromise) {
    return activeWishesAudioPromise;
  }

  const resolvedUrl = resolveAssetUrl(WISHES_THEME_AUDIO_PATH);

  activeWishesAudioPromise = (async () => {
    try {
      const response = await fetch(resolvedUrl, { cache: 'force-cache' });
      if (!response.ok) {
        return resolvedUrl;
      }

      const contentType = response.headers.get('content-type') || 'audio/mpeg';
      const rawBlob = await response.blob();
      const typedBlob =
        rawBlob.type === contentType ? rawBlob : new Blob([rawBlob], { type: contentType });

      cachedWishesAudioUrl = URL.createObjectURL(typedBlob);
      return cachedWishesAudioUrl;
    } catch {
      return resolvedUrl;
    } finally {
      activeWishesAudioPromise = null;
    }
  })();

  return activeWishesAudioPromise;
}
