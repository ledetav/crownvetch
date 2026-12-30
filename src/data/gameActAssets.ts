/**
 * Реестр графических ресурсов (фонов, спрайтов и предметов) по актам игры (Акты I–IV).
 * Используется менеджером предзагрузки gameAssetPreloader.ts для:
 * 1) вычисления реального процента загрузки всех ассетов текущего акта;
 * 2) дозагрузки перед следующим актом только тех материалов, которые ещё не находятся в памяти;
 * 3) выгрузки из памяти ассетов, которые больше не используются ни в одном последующем акте.
 */
import { ACT_FOUR_DAGUERREOTYPE_IMG, ACT_FOUR_STEPS } from './actFourScript';
import {
  ACT_ONE_ATTIC_BG,
  ACT_ONE_ATTIC_LAYERS,
  ACT_ONE_ATTIC_STAIRS_BG,
  ACT_ONE_BUNDLE_ITEM_IMAGE,
  ACT_ONE_COUCH_DROP_BG,
  ACT_ONE_COUCH_TYPING_BG,
  ACT_ONE_DESK_BG,
  ACT_ONE_DESK_LAYERS,
  ACT_ONE_LIVING_ROOM_BG,
  ACT_ONE_LIVING_ROOM_OVERLAYS,
  ACT_ONE_STEPS,
} from './actOneScript';
import {
  ACT_THREE_ATTIC_BG,
  ACT_THREE_CUTSCENE_8_BG,
  ACT_THREE_INKWELL_SPILLED_OVERLAY,
  ACT_THREE_STEPS,
  ACT_THREE_STUDIO_EVENING_BG,
  ACT_THREE_WORKBENCH_CLEAN_BG,
  ACT_THREE_WORKBENCH_CLUTTERED_BG,
} from './actThreeScript';
import {
  ACT_TWO_BEDROOM_BG,
  ACT_TWO_LIVING_ROOM_BG,
  ACT_TWO_STEPS,
  ACT_TWO_STREET_BG,
  ACT_TWO_STUDIO_BG,
} from './actTwoScript';
import type { GameSpriteItem } from '../types/game';

/** Порядковый номер акта игры */
export type GameActId = 1 | 2 | 3 | 4;

/** Упорядоченный список всех актов игры для расчёта жизненного цикла ресурсов */
export const GAME_ACT_ORDER: readonly GameActId[] = [1, 2, 3, 4];

/** Структурированный манифест графических ресурсов одного акта */
export interface GameActAssetManifest {
  /** Фоновые изображения и катсцены акта */
  backgrounds: string[];
  /** PNG-спрайты персонажей акта */
  sprites: string[];
  /** Предметы, PNG-оверлеи и инвентарные изображения акта */
  items: string[];
}

/**
 * Собирает уникальные непустые пути реальных спрайтов, подключённых в шагах сценария акта.
 * Позволяет автоматически подхватывать новые спрайты в предзагрузку сразу после их добавления в сценарий.
 * @param steps Карта шагов сценария акта с массивом спрайтов.
 * @returns Уникальный список путей спрайтов указанного акта.
 */
function collectScriptSpritePaths(steps: Record<string, { sprites: GameSpriteItem[] }>): string[] {
  const uniquePaths = new Set<string>();
  Object.values(steps).forEach((step) => {
    step.sprites.forEach((sprite) => {
      if (sprite.src && sprite.src.trim()) {
        uniquePaths.add(sprite.src.trim());
      }
    });
  });
  return Array.from(uniquePaths);
}

/** Манифест графических ресурсов для каждого из четырёх актов игры */
export const GAME_ACT_ASSET_MANIFESTS: Record<GameActId, GameActAssetManifest> = {
  1: {
    backgrounds: [
      ACT_ONE_COUCH_TYPING_BG,
      ACT_ONE_COUCH_DROP_BG,
      ACT_ONE_LIVING_ROOM_BG,
      ACT_ONE_ATTIC_STAIRS_BG,
      ACT_ONE_ATTIC_BG,
      ACT_ONE_DESK_BG,
    ],
    sprites: collectScriptSpritePaths(ACT_ONE_STEPS),
    items: [
      ACT_ONE_LIVING_ROOM_OVERLAYS.puddle,
      ACT_ONE_LIVING_ROOM_OVERLAYS.flashlight,
      ACT_ONE_LIVING_ROOM_OVERLAYS.bucket,
      ACT_ONE_ATTIC_LAYERS.floorboard,
      ACT_ONE_ATTIC_LAYERS.light,
      ACT_ONE_ATTIC_LAYERS.puddle,
      ACT_ONE_ATTIC_LAYERS.chestClosed,
      ACT_ONE_ATTIC_LAYERS.chestMoved,
      ACT_ONE_ATTIC_LAYERS.bucket,
      ACT_ONE_BUNDLE_ITEM_IMAGE,
      ACT_ONE_DESK_LAYERS.laptop,
      ACT_ONE_DESK_LAYERS.mug,
      ACT_ONE_DESK_LAYERS.bundle,
      ACT_ONE_DESK_LAYERS.cloth,
      ACT_ONE_DESK_LAYERS.diary,
      ACT_ONE_DESK_LAYERS.daguerreotype,
      ACT_ONE_DESK_LAYERS.diaryOpen,
    ],
  },
  // Перед запуском Акта II неиспользуемые материалы Акта I (ночная гостиная, лужа, ведро, свёрток)
  // выгружаются из памяти, а оверлей фонарика на полке сохраняется в кэше и используется поверх дневной гостиной.
  2: {
    backgrounds: [ACT_TWO_BEDROOM_BG, ACT_TWO_LIVING_ROOM_BG, ACT_TWO_STREET_BG, ACT_TWO_STUDIO_BG],
    sprites: collectScriptSpritePaths(ACT_TWO_STEPS),
    items: [ACT_ONE_LIVING_ROOM_OVERLAYS.flashlight],
  },
  3: {
    backgrounds: [
      ACT_ONE_DESK_BG,
      ACT_TWO_STUDIO_BG,
      ACT_THREE_STUDIO_EVENING_BG,
      ACT_THREE_ATTIC_BG,
      ACT_THREE_WORKBENCH_CLEAN_BG,
      ACT_THREE_WORKBENCH_CLUTTERED_BG,
      ACT_THREE_CUTSCENE_8_BG,
    ],
    sprites: collectScriptSpritePaths(ACT_THREE_STEPS),
    items: [ACT_ONE_DESK_LAYERS.diaryOpen, ACT_THREE_INKWELL_SPILLED_OVERLAY],
  },
  4: {
    backgrounds: [ACT_ONE_LIVING_ROOM_BG, ACT_THREE_STUDIO_EVENING_BG],
    sprites: collectScriptSpritePaths(ACT_FOUR_STEPS),
    items: [ACT_ONE_LIVING_ROOM_OVERLAYS.flashlight, ACT_FOUR_DAGUERREOTYPE_IMG],
  },
};

/**
 * Возвращает уникальный список всех графических ресурсов (фонов, спрайтов и предметов) для указанного акта.
 * @param actId Идентификатор целевого акта (1..4).
 * @returns Массив уникальных исходных путей ресурсов акта.
 */
export function getActAssetUrls(actId: GameActId): string[] {
  const manifest = GAME_ACT_ASSET_MANIFESTS[actId];
  const unique = new Set<string>();
  [...manifest.backgrounds, ...manifest.sprites, ...manifest.items].forEach((assetPath) => {
    if (assetPath && assetPath.trim()) {
      unique.add(assetPath.trim());
    }
  });
  return Array.from(unique);
}

/**
 * Вычисляет множество всех ресурсов, которые потребуются в указанном акте ИЛИ в любом последующем акте.
 * Любой загруженный ранее ресурс, не входящий в это множество, безопасно выгружается из памяти.
 * @param fromActId Номер акта, к которому выполняется переход.
 * @returns Множество путей ресурсов, которые необходимо сохранить в памяти.
 */
export function getRetainedAssetUrlsFromAct(fromActId: GameActId): Set<string> {
  const retained = new Set<string>();
  GAME_ACT_ORDER.forEach((actId) => {
    if (actId >= fromActId) {
      getActAssetUrls(actId).forEach((assetPath) => {
        retained.add(assetPath);
      });
    }
  });
  return retained;
}
