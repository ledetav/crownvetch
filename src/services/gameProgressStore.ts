/**
 * Сервис локального автосохранения игрового прогресса в localStorage.
 * Автоматически запоминает текущий акт, точный идентификатор фразы/шага (якорь),
 * интерактивные флаги прохождения и накопленный журнал реплик, чтобы при перезагрузке
 * страницы игрок возвращался ровно на ту точку, где остановился.
 */
import { ACT_ONE_STEPS, type ActOneStepId } from '../data/actOneScript';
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

    return {
      version: 1,
      actId,
      updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : Date.now(),
      actOne,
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
 * Сохраняет текущую точку остановки Акта I (точную фразу, флаги и историю лога).
 * @param actOneState Актуальное состояние прохождения Акта I.
 */
export function saveActOneProgress(actOneState: SavedActOneProgress): void {
  writeGameProgress({
    version: 1,
    actId: 1,
    updatedAt: Date.now(),
    actOne: {
      ...actOneState,
      logEntries: actOneState.logEntries.slice(-MAX_SAVED_LOG_ENTRIES),
    },
  });
}

/**
 * Фиксирует номер активного акта (например, при переходе с Акта I на Акт II),
 * сохраняя при этом последний снимок Акта I.
 * @param actId Номер текущего акта.
 */
export function saveCurrentActProgress(actId: GameActId): void {
  const previous = loadGameProgress();
  writeGameProgress({
    version: 1,
    actId,
    updatedAt: Date.now(),
    actOne: previous?.actOne,
  });
}
