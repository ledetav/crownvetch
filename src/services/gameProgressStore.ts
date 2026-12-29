/**
 * Сервис локального автосохранения игрового прогресса в localStorage.
 * Автоматически запоминает текущий акт, точный идентификатор фразы/шага (якорь),
 * интерактивные флаги прохождения и накопленный журнал реплик, чтобы при перезагрузке
 * страницы игрок возвращался ровно на ту точку, где остановился.
 */
import { ACT_FOUR_STEPS, type ActFourStepId } from '../data/actFourScript';
import { ACT_ONE_STEPS, type ActOneStepId } from '../data/actOneScript';
import { ACT_THREE_STEPS, type ActThreeStepId } from '../data/actThreeScript';
import { ACT_TWO_STEPS, type ActTwoStepId } from '../data/actTwoScript';
import type { GameActId } from '../data/gameActAssets';
import type { GameLogEntry } from '../types/game';

/** Ключ хранения версионированного снимка прогресса в localStorage */
const PROGRESS_STORAGE_KEY = 'crownvetch:game-progress:v1';

/** Максимальное количество сохраняемых записей лога (защита от переполнения квоты localStorage) */
const MAX_SAVED_LOG_ENTRIES = 200;

/** Сохранённое состояние прохождения Акта I */
export interface SavedActOneProgress {
  /** Точный идентификатор фразы/шага (якорь точки остановки) */
  stepId: ActOneStepId;
  /** Проверил ли игрок домик сурка в Сцене 3 */
  checkedMarmot: boolean;
  /** Взято ли ведро в Сцене 4 */
  pickedBucket: boolean;
  /** Взят ли фонарик в Сцене 4 */
  pickedFlashlight: boolean;
  /** Последний текст подбора предмета (для восстановления шага scene-4-pickup-dialogue) */
  pickupDialogueText: string;
  /** Осмотрена ли пластинка дагеротипа в Сцене 9.1 */
  seenPhoto: boolean;
  /** Осмотрен ли дневник Лин Сюаня в Сценах 9.2–9.3 */
  seenDiary: boolean;
  /** История пройденных реплик для системного окна «Лог» */
  logEntries: GameLogEntry[];
}

/** Сохранённое состояние прохождения Акта II */
export interface SavedActTwoProgress {
  /** Точный идентификатор фразы/шага Акта II (якорь точки остановки) */
  stepId: ActTwoStepId;
  /** История пройденных реплик Акта II для системного окна «Лог» */
  logEntries: GameLogEntry[];
}

/** Сохранённое состояние прохождения Акта III */
export interface SavedActThreeProgress {
  /** Точный идентификатор шага Акта III (якорь точки остановки) */
  stepId: ActThreeStepId;
  /** История пройденных реплик Акта III для системного окна «Лог» */
  logEntries: GameLogEntry[];
}

/** Сохранённое состояние прохождения Акта IV */
export interface SavedActFourProgress {
  /** Точный идентификатор шага Акта IV (якорь точки остановки) */
  stepId: ActFourStepId;
  /** История пройденных реплик Акта IV для системного окна «Лог» */
  logEntries: GameLogEntry[];
}

/** Полный снимок автосохранения игры в localStorage */
export interface SavedGameProgress {
  /** Версия формата сохранения */
  version: 1;
  /** Номер последнего активного акта */
  actId: GameActId;
  /** Временная метка последнего сохранения (мс с начала эпохи) */
  updatedAt: number;
  /** Снимок состояния Акта I (если игрок уже начинал Акт I) */
  actOne?: SavedActOneProgress;
  /** Снимок состояния Акта II (если игрок уже начинал Акт II) */
  actTwo?: SavedActTwoProgress;
  /** Снимок состояния Акта III (если игрок уже начинал Акт III) */
  actThree?: SavedActThreeProgress;
  /** Снимок состояния Акта IV (если игрок уже начинал Акт IV) */
  actFour?: SavedActFourProgress;
}

/**
 * Проверяет, является ли переданная строка валидным идентификатором шага Акта I.
 * @param value Проверяемое значение.
 * @returns true, если шаг существует в ACT_ONE_STEPS.
 */
function isValidActOneStepId(value: unknown): value is ActOneStepId {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(ACT_ONE_STEPS, value);
}

/**
 * Проверяет, является ли переданная строка валидным идентификатором шага Акта II.
 * @param value Проверяемое значение.
 * @returns true, если шаг существует в ACT_TWO_STEPS.
 */
function isValidActTwoStepId(value: unknown): value is ActTwoStepId {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(ACT_TWO_STEPS, value);
}

/**
 * Проверяет, является ли переданная строка валидным идентификатором шага Акта III.
 * @param value Проверяемое значение.
 * @returns true, если шаг существует в ACT_THREE_STEPS.
 */
function isValidActThreeStepId(value: unknown): value is ActThreeStepId {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(ACT_THREE_STEPS, value);
}

/**
 * Проверяет, является ли переданная строка валидным идентификатором шага Акта IV.
 * @param value Проверяемое значение.
 * @returns true, если шаг существует в ACT_FOUR_STEPS.
 */
function isValidActFourStepId(value: unknown): value is ActFourStepId {
  return typeof value === 'string' && Object.prototype.hasOwnProperty.call(ACT_FOUR_STEPS, value);
}

/**
 * Проверяет и нормализует массив записей лога из сохранённого JSON.
 * @param raw Сырое значение поля logEntries.
 * @returns Валидный массив записей GameLogEntry.
 */
function sanitizeLogEntries(raw: unknown): GameLogEntry[] {
  if (!Array.isArray(raw)) {
    return [];
  }

  const valid: GameLogEntry[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') {
      continue;
    }
    const candidate = item as Partial<GameLogEntry>;
    if (typeof candidate.id !== 'string' || typeof candidate.text !== 'string') {
      continue;
    }
    valid.push({
      id: candidate.id,
      text: candidate.text,
      mode:
        candidate.mode === 'text_fullscreen' ||
        candidate.mode === 'text_quest' ||
        candidate.mode === 'visual_novel'
          ? candidate.mode
          : undefined,
      speaker: typeof candidate.speaker === 'string' ? candidate.speaker : undefined,
      italic: typeof candidate.italic === 'boolean' ? candidate.italic : undefined,
      time: typeof candidate.time === 'string' ? candidate.time : undefined,
    });
  }

  return valid.slice(-MAX_SAVED_LOG_ENTRIES);
}

/**
 * Безопасно читает полный снимок автосохранения из localStorage.
 * При отсутствии данных, повреждённом JSON или недоступном хранилище возвращает null.
 * @returns Валидный снимок прогресса или null.
 */
export function loadGameProgress(): SavedGameProgress | null {
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) {
      return null;
    }

    const parsed = JSON.parse(raw) as Partial<SavedGameProgress>;
    if (!parsed || parsed.version !== 1) {
      return null;
    }

    const actId: GameActId =
      parsed.actId === 1 || parsed.actId === 2 || parsed.actId === 3 || parsed.actId === 4
        ? parsed.actId
        : 1;

    let actOne: SavedActOneProgress | undefined;
    if (parsed.actOne && typeof parsed.actOne === 'object' && isValidActOneStepId(parsed.actOne.stepId)) {
      const rawStep = parsed.actOne.stepId;
      const pickupText =
        typeof parsed.actOne.pickupDialogueText === 'string'
          ? parsed.actOne.pickupDialogueText
          : '';
      // Если игрок перезагрузил страницу на реплике подбора без текста, безопасно возвращаем к выбору предмета
      const safeStepId: ActOneStepId =
        rawStep === 'scene-4-pickup-dialogue' && !pickupText.trim() ? 'scene-4-pickup' : rawStep;

      actOne = {
        stepId: safeStepId,
        checkedMarmot: Boolean(parsed.actOne.checkedMarmot),
        pickedBucket: Boolean(parsed.actOne.pickedBucket),
        pickedFlashlight: Boolean(parsed.actOne.pickedFlashlight),
        pickupDialogueText: pickupText,
        seenPhoto: Boolean(parsed.actOne.seenPhoto),
        seenDiary: Boolean(parsed.actOne.seenDiary),
        logEntries: sanitizeLogEntries(parsed.actOne.logEntries),
      };
    }

    let actTwo: SavedActTwoProgress | undefined;
    if (parsed.actTwo && typeof parsed.actTwo === 'object') {
      const legacyMappedStep =
        parsed.actTwo.stepId === ('scene-1' as string)
          ? 'intro'
          : parsed.actTwo.stepId === ('scene-2' as string)
            ? 'block-1'
            : parsed.actTwo.stepId === ('scene-3-placeholder' as string)
              ? 'scene-3-01'
              : parsed.actTwo.stepId === ('scene-4-placeholder' as string)
                ? 'scene-4-01'
                : parsed.actTwo.stepId === ('scene-5-placeholder' as string)
                  ? 'scene-5-01'
                  : parsed.actTwo.stepId;

      if (isValidActTwoStepId(legacyMappedStep)) {
        actTwo = {
          stepId: legacyMappedStep,
          logEntries: sanitizeLogEntries(parsed.actTwo.logEntries),
        };
      }
    }

    let actThree: SavedActThreeProgress | undefined;
    if (
      parsed.actThree &&
      typeof parsed.actThree === 'object' &&
      isValidActThreeStepId(parsed.actThree.stepId)
    ) {
      actThree = {
        stepId: parsed.actThree.stepId,
        logEntries: sanitizeLogEntries(parsed.actThree.logEntries),
      };
    }

    let actFour: SavedActFourProgress | undefined;
    if (
      parsed.actFour &&
      typeof parsed.actFour === 'object' &&
      isValidActFourStepId(parsed.actFour.stepId)
    ) {
      actFour = {
        stepId: parsed.actFour.stepId,
        logEntries: sanitizeLogEntries(parsed.actFour.logEntries),
      };
    }

    return {
      version: 1,
      actId,
      updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
      actOne,
      actTwo,
      actThree,
      actFour,
    };
  } catch {
    return null;
  }
}

/**
 * Безопасно записывает снимок прогресса в localStorage.
 * @param snapshot Подготовленный объект состояния для сохранения.
 */
function writeGameProgress(snapshot: SavedGameProgress): void {
  try {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    // Тихо игнорируем ошибки приватного режима или переполнения квоты хранилища
  }
}

/**
 * Сохраняет текущую точку остановки Акта I (точную фразу, флаги и историю лога),
 * не затирая ранее сохранённые точки остальных актов.
 * @param actOneState Актуальное состояние прохождения Акта I.
 */
export function saveActOneProgress(actOneState: SavedActOneProgress): void {
  const previous = loadGameProgress();
  writeGameProgress({
    version: 1,
    actId: 1,
    updatedAt: Date.now(),
    actOne: {
      ...actOneState,
      logEntries: actOneState.logEntries.slice(-MAX_SAVED_LOG_ENTRIES),
    },
    actTwo: previous?.actTwo,
    actThree: previous?.actThree,
    actFour: previous?.actFour,
  });
}

/**
 * Сохраняет текущую точку остановки Акта II (точную фразу и историю лога),
 * не затирая ранее сохранённые точки остальных актов.
 * @param actTwoState Актуальное состояние прохождения Акта II.
 */
export function saveActTwoProgress(actTwoState: SavedActTwoProgress): void {
  const previous = loadGameProgress();
  writeGameProgress({
    version: 1,
    actId: 2,
    updatedAt: Date.now(),
    actOne: previous?.actOne,
    actTwo: {
      ...actTwoState,
      logEntries: actTwoState.logEntries.slice(-MAX_SAVED_LOG_ENTRIES),
    },
    actThree: previous?.actThree,
    actFour: previous?.actFour,
  });
}

/**
 * Сохраняет текущую точку остановки Акта III (шаг и историю лога),
 * не затирая ранее сохранённые точки остальных актов.
 * @param actThreeState Актуальное состояние прохождения Акта III.
 */
export function saveActThreeProgress(actThreeState: SavedActThreeProgress): void {
  const previous = loadGameProgress();
  writeGameProgress({
    version: 1,
    actId: 3,
    updatedAt: Date.now(),
    actOne: previous?.actOne,
    actTwo: previous?.actTwo,
    actThree: {
      ...actThreeState,
      logEntries: actThreeState.logEntries.slice(-MAX_SAVED_LOG_ENTRIES),
    },
    actFour: previous?.actFour,
  });
}

/**
 * Сохраняет текущую точку остановки Акта IV (шаг и историю лога),
 * не затирая ранее сохранённые точки остальных актов.
 * @param actFourState Актуальное состояние прохождения Акта IV.
 */
export function saveActFourProgress(actFourState: SavedActFourProgress): void {
  const previous = loadGameProgress();
  writeGameProgress({
    version: 1,
    actId: 4,
    updatedAt: Date.now(),
    actOne: previous?.actOne,
    actTwo: previous?.actTwo,
    actThree: previous?.actThree,
    actFour: {
      ...actFourState,
      logEntries: actFourState.logEntries.slice(-MAX_SAVED_LOG_ENTRIES),
    },
  });
}

/**
 * Фиксирует номер активного акта (например, при переходе между актами),
 * сохраняя при этом последние снимки всех начатых актов.
 * @param actId Номер текущего акта.
 */
export function saveCurrentActProgress(actId: GameActId): void {
  const previous = loadGameProgress();
  writeGameProgress({
    version: 1,
    actId,
    updatedAt: Date.now(),
    actOne: previous?.actOne,
    actTwo: previous?.actTwo,
    actThree: previous?.actThree,
    actFour: previous?.actFour,
  });
}
