/**
 * Централизованный реестр готовых PNG-спрайтов персонажей игровой новеллы.
 * Хранит исходные пути в public/assets/aistudio/, которые автоматически
 * сжимаются плагином viteGameAssetsPlugin в адаптивные WebP-тиры (sm/md/lg)
 * и предзагружаются по актам через gameActAssets.ts и gameAssetPreloader.ts.
 */

/** Готовые спрайты Лин Вэя (Вязеля) с прозрачным фоном (2500×3500 PNG) */
export const LINWEI_SPRITE_ASSETS = {
  /** Обычный: руки в карманах брюк, спокойное нейтральное выражение */
  neutral: '/assets/aistudio/image_61baada9.png',
  /** Вздыхающий: руки в боки, глаза прикрыты, облачко выдоха */
  sighing: '/assets/aistudio/image_023bb5b8.png',
  /** Задумчивый: лапа у подбородка, внимательный взгляд в сторону */
  thoughtful: '/assets/aistudio/image_84057495.png',
  /** Поймавший идею: сияющая улыбка, звёздочки у головы, кулак по ладони */
  idea: '/assets/aistudio/image_d33978a3.png',
  /** Расстроенный: опущенные уши, расслабленно повисшие руки, капелька у щеки */
  upset: '/assets/aistudio/image_a439ce51.png',
  /** С тёплой усмешкой: скрещённые на груди руки, мягкий тёплый взгляд и лёгкая улыбка */
  'warm-smirk': '/assets/aistudio/image_66fb79e2.png',
} as const;

/** Ключ эмоции Лин Вэя, для которой уже подключён готовый PNG-спрайт */
export type ReadyLinWeiSpriteMood = keyof typeof LINWEI_SPRITE_ASSETS;

/**
 * Возвращает путь к готовому PNG-спрайту Лин Вэя по ключу эмоции,
 * либо undefined, если спрайт для данной эмоции ещё в работе (тогда показывается плейсхолдер).
 * @param moodKey Код эмоции персонажа из сценария акта.
 * @returns Путь к PNG-файлу в public/assets/ или undefined.
 */
export function getLinWeiSpriteSrc(moodKey: string): string | undefined {
  if (Object.prototype.hasOwnProperty.call(LINWEI_SPRITE_ASSETS, moodKey)) {
    return LINWEI_SPRITE_ASSETS[moodKey as ReadyLinWeiSpriteMood];
  }
  return undefined;
}
