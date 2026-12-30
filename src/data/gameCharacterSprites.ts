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
  /** Испуганный: вздрогнувшая поза, поднятые ладони, широко раскрытые глаза */
  scared: '/assets/aistudio/image_1a605098.png',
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

/** Готовые спрайты Лу Гуана с прозрачным фоном (2500×3500 PNG) */
export const LUGUANG_SPRITE_ASSETS = {
  /** Обычный: спокойная сдержанная поза, одна лапа в кармане брюк */
  neutral: '/assets/aistudio/sprite_lu1_425c70e5.png',
  /** Задумчивый: лапа у подбородка и губ, внимательный взгляд чуть в сторону */
  thoughtful: '/assets/aistudio/sprite_lu2_7681426c.png',
  /** Вздыхающий: прикрытые глаза, лапа у переносицы, облачко усталого выдоха */
  sighing: '/assets/aistudio/sprite_lu3_ab3dacf3.png',
  /** Обеспокоенный: сдвинутые брови, предостерегающий жест двумя поднятыми ладонями */
  worried: '/assets/aistudio/sprite_lu4_5674b563.png',
} as const;

/** Ключ эмоции Лу Гуана, для которой уже подключён готовый PNG-спрайт */
export type ReadyLuGuangSpriteMood = keyof typeof LUGUANG_SPRITE_ASSETS;

/**
 * Возвращает путь к готовому PNG-спрайту Лу Гуана по ключу эмоции,
 * либо undefined, если спрайт для данной эмоции ещё в работе (тогда показывается плейсхолдер).
 * @param moodKey Код эмоции персонажа из сценария акта.
 * @returns Путь к PNG-файлу в public/assets/ или undefined.
 */
export function getLuGuangSpriteSrc(moodKey: string): string | undefined {
  if (Object.prototype.hasOwnProperty.call(LUGUANG_SPRITE_ASSETS, moodKey)) {
    return LUGUANG_SPRITE_ASSETS[moodKey as ReadyLuGuangSpriteMood];
  }
  return undefined;
}

/** Готовые спрайты Чэн Сяоши с прозрачным фоном (PNG) */
export const XIAOSHI_SPRITE_ASSETS = {
  /** Обычный: расслабленная поза, рука в кармане брюк, сине-кремовый бомбер */
  neutral: '/assets/aistudio/image_77a53440.png',
  /** Заинтересованный: лапа у подбородка, внимательный участливый взгляд */
  curious: '/assets/aistudio/xiaoshi-curious.png',
  /** Радостный: широкая улыбка, прищуренные от смеха глаза, виляющий хвост */
  happy: '/assets/aistudio/xiaoshi-happy.png',
} as const;

/** Ключ эмоции Чэн Сяоши, для которой уже подключён готовый PNG-спрайт */
export type ReadyXiaoShiSpriteMood = keyof typeof XIAOSHI_SPRITE_ASSETS;

/**
 * Возвращает путь к готовому PNG-спрайту Чэн Сяоши по ключу эмоции,
 * либо undefined, если спрайт для данной эмоции ещё в работе (тогда показывается плейсхолдер).
 * @param moodKey Код эмоции персонажа из сценария акта.
 * @returns Путь к PNG-файлу в public/assets/ или undefined.
 */
export function getXiaoShiSpriteSrc(moodKey: string): string | undefined {
  if (Object.prototype.hasOwnProperty.call(XIAOSHI_SPRITE_ASSETS, moodKey)) {
    return XIAOSHI_SPRITE_ASSETS[moodKey as ReadyXiaoShiSpriteMood];
  }
  return undefined;
}

/** Готовые спрайты Лин Сюаня (Предка Вязеля, 1859) с прозрачным фоном (PNG) */
export const LINXUAN_SPRITE_ASSETS = {
  /** Обычный: спокойная улыбка, руки за спиной */
  neutral: '/assets/aistudio/linxuan-neutral.png',
  /** Задумчивый: профиль влево, лапа у подбородка */
  thoughtful: '/assets/aistudio/linxuan-thoughtful.png',
  /** Недовольный: скрещённые на груди руки, хмурый взгляд */
  displeased: '/assets/aistudio/linxuan-displeased.png',
  /** Воодушевлённый: сияющие звёздочки в глазах и вокруг головы, улыбка */
  inspired: '/assets/aistudio/linxuan-inspired.png',
  /** Испуганный: вздрогнувший профиль с красным восклицательным знаком */
  scared: '/assets/aistudio/linxuan-scared.png',
  /** Расстроенный: опущенные брови, слезинка под красным глазом */
  upset: '/assets/aistudio/linxuan-upset.png',
} as const;

/** Ключ эмоции Лин Сюаня, для которой уже подключён готовый PNG-спрайт */
export type ReadyLinXuanSpriteMood = keyof typeof LINXUAN_SPRITE_ASSETS;

/**
 * Возвращает путь к готовому PNG-спрайту Лин Сюаня по ключу эмоции,
 * либо undefined, если спрайт для данной эмоции отсутствует.
 * @param moodKey Код эмоции Лин Сюаня (или русская подпись, маппится автоматически).
 * @returns Путь к PNG-файлу в public/assets/ или undefined.
 */
export function getLinXuanSpriteSrc(moodKey: string): string | undefined {
  if (Object.prototype.hasOwnProperty.call(LINXUAN_SPRITE_ASSETS, moodKey)) {
    return LINXUAN_SPRITE_ASSETS[moodKey as ReadyLinXuanSpriteMood];
  }
  const lower = moodKey.toLowerCase();
  if (lower.includes('испуг') || lower.includes('растерян') || lower.includes('тревож') || lower.includes('паник') || lower.includes('вздрог')) {
    return LINXUAN_SPRITE_ASSETS.scared;
  }
  if (lower.includes('задум') || lower.includes('сосредоточ') || lower.includes('осматрив') || lower.includes('прицелив')) {
    return LINXUAN_SPRITE_ASSETS.thoughtful;
  }
  if (lower.includes('недовол') || lower.includes('хмур') || lower.includes('сердит') || lower.includes('раздраж')) {
    return LINXUAN_SPRITE_ASSETS.displeased;
  }
  if (lower.includes('воодуш') || lower.includes('рад') || lower.includes('улыб') || lower.includes('довол') || lower.includes('облегч')) {
    return LINXUAN_SPRITE_ASSETS.inspired;
  }
  if (lower.includes('расстро') || lower.includes('груст') || lower.includes('печал') || lower.includes('подавлен') || lower.includes('горьк') || lower.includes('слом')) {
    return LINXUAN_SPRITE_ASSETS.upset;
  }
  return LINXUAN_SPRITE_ASSETS.neutral;
}


