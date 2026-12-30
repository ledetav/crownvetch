/**
 * Сценарные шаги и структура всех 12 сцен Акта III (включая подшаги 5.1–5.5 и 8.1–8.2).
 * Реализует переключение эпох (2026 / 1859), точное расписание 12-часового таймера HUD
 * (скрыт в Сценах 1–3, появляется после дедукции в Сцене 4 и доходит до 00:05 → 00:00 в Сцене 12),
 * спрайты Лин Вэя, Лу Гуана, Чэн Сяоши и Лин Сюаня, а также точки входа во все интерактивы Акта III.
 */
import type {
  GameEpochMode,
  GameSceneMode,
  GameSpriteItem,
  GameSpritePosition,
  GameWatchState,
} from '../types/game';
import {
  getLinWeiSpriteSrc,
  getLinXuanSpriteSrc,
  getLuGuangSpriteSrc,
} from './gameCharacterSprites';

/** Готовый 16:9 фон мансарды-мастерской Лин Сюаня (1859 год) */
export const ACT_THREE_ATTIC_BG = '/assets/aistudio/act3-attic-1859.jpg';

/** Готовый 16:9 фон расчищенного деревянного верстака (вид сверху, 1859 год) */
export const ACT_THREE_WORKBENCH_CLEAN_BG = '/assets/aistudio/act3-workbench-clean.jpg';

/** Готовый 16:9 фон заваленного бумагами и дневником верстака (вид сверху, 1859 год) */
export const ACT_THREE_WORKBENCH_CLUTTERED_BG = '/assets/aistudio/act3-workbench-cluttered.jpg';

/** Готовый 16:9 фон вечернего/ночного фотоателье «Время» (2026 год) */
export const ACT_THREE_STUDIO_EVENING_BG = '/assets/aistudio/act3-studio-evening.jpg';

/** Готовый 16:9 прозрачный оверлей опрокинутой чернильницы на верстаке (Сцены 8.1, 8.2, 10) */
export const ACT_THREE_INKWELL_SPILLED_OVERLAY = '/assets/aistudio/act3-inkwell-spilled.png';

/** Готовая 16:9 иллюстрация Катсцены 8: Лин Сюань у распахнутого предрассветного окна (Сцена 12) */
export const ACT_THREE_CUTSCENE_8_BG = '/assets/aistudio/act3-cutscene-8.jpg';

/** Тип фоновой декорации для каждого шага Акта III */
export type ActThreeBackdropKind =
  | 'studio-morning'
  | 'studio-evening'
  | 'cutscene-6'
  | 'diary-hold'
  | 'attic-closed'
  | 'attic-open'
  | 'workbench-cluttered'
  | 'workbench-clean'
  | 'workbench-diary'
  | 'workbench-spilled'
  | 'workbench-smudged'
  | 'cutscene-7'
  | 'cutscene-8';

/** Тип специального интерактивного состояния на шаге Акта III */
export type ActThreeInteractiveKind =
  | 'none'
  | 'action-close-eyes'
  | 'hold-read'
  | 'deduction'
  | 'hold-inspect-workbench'
  | 'hold-clear-workbench'
  | 'minigame-vernier'
  | 'minigame-prism'
  | 'minigame-screw'
  | 'qte-eyepiece'
  | 'action-write-diary'
  | 'qte-cassette'
  | 'action-snatch-papers'
  | 'minigame-ink-smudge';

/** Идентификатор каждого шага сценария Акта III */
export type ActThreeStepId =
  // Сцена 1 — Пробуждение в фотоателье, голос Сяоши в голове
  | 's1-01'
  | 's1-02'
  | 's1-03'
  | 's1-04'
  | 's1-04b'
  | 's1-04c'
  | 's1-05'
  | 's1-06'
  | 's1-07'
  | 's1-08'
  | 's1-09'
  | 's1-10'
  | 's1-11'
  | 's1-12'
  | 's1-action'
  // Сцена 2 — Катсцена 6 (1859 POV), глитч-срыв, «Стоять. Оба.»
  | 's2-01'
  | 's2-02'
  | 's2-03'
  | 's2-03b'
  | 's2-04'
  | 's2-05'
  | 's2-06'
  | 's2-06b'
  | 's2-07'
  | 's2-08'
  | 's2-09'
  | 's2-10'
  | 's2-11'
  | 's2-12-glitch'
  | 's2-12b'
  | 's2-13'
  | 's2-14'
  | 's2-15'
  | 's2-16'
  | 's2-17'
  | 's2-18'
  | 's2-19'
  | 's2-20'
  | 's2-20b'
  | 's2-21'
  | 's2-22'
  | 's2-23'
  | 's2-23b'
  | 's2-24'
  // Сцена 3 — Долгое нажатие «Удерживать, чтобы вчитаться»
  | 's3-01'
  | 's3-01b'
  | 's3-01c'
  | 's3-01d'
  | 's3-01e'
  | 's3-01f'
  | 's3-01g'
  | 's3-01h'
  | 's3-01i'
  | 's3-01j'
  | 's3-01k'
  | 's3-hold'
  | 's3-02'
  | 's3-02b'
  | 's3-02c'
  | 's3-02d'
  | 's3-02e'
  | 's3-02f'
  | 's3-02g'
  | 's3-02h'
  | 's3-02i'
  | 's3-02j'
  // Сцена 4 — Правило 12 часов, осмотр мансарды, дедукция #2, появление таймера
  | 's4-01'
  | 's4-01b'
  | 's4-01c'
  | 's4-01d'
  | 's4-01e'
  | 's4-01f'
  | 's4-01g'
  | 's4-01h'
  | 's4-01i'
  | 's4-01j'
  | 's4-01k'
  | 's4-01l'
  | 's4-01m'
  | 's4-02'
  | 's4-02b'
  | 's4-02c'
  | 's4-02d'
  | 's4-02e'
  | 's4-02f'
  | 's4-02g'
  | 's4-02h'
  | 's4-02i'
  | 's4-02j'
  | 's4-02k'
  | 's4-02l'
  | 's4-deduction'
  | 's4-03'
  | 's4-03b'
  | 's4-03c'
  | 's4-03d'
  | 's4-03e'
  | 's4-03f'
  | 's4-03g'
  | 's4-03h'
  | 's4-03i'
  | 's4-04'
  | 's4-04b'
  // Сцена 5.1 — Подготовка прибора, переход к верстаку
  | 's5-1-01'
  | 's5-1-01b'
  | 's5-1-01c'
  | 's5-1-01d'
  | 's5-1-01e'
  | 's5-1-01f'
  | 's5-1-01g'
  | 's5-1-01h'
  | 's5-1-02'
  | 's5-1-02b'
  | 's5-1-02c'
  | 's5-1-02d'
  | 's5-1-02e'
  | 's5-1-02f'
  | 's5-1-02g'
  | 's5-1-02h'
  | 's5-1-02i'
  | 's5-1-02j'
  | 's5-1-02k'
  | 's5-1-02l'
  | 's5-1-action'
  // Сцена 5.2 — Захламлённый верстак, телесные детали, тишина внизу
  | 's5-2-01'
  | 's5-2-02'
  | 's5-2-03'
  | 's5-2-04'
  | 's5-2-05'
  | 's5-2-06'
  | 's5-2-07'
  | 's5-2-08'
  | 's5-2-09'
  | 's5-2-10'
  | 's5-2-11'
  | 's5-2-12'
  | 's5-2-13'
  | 's5-2-14'
  | 's5-2-15'
  | 's5-2-16'
  | 's5-2-17'
  | 's5-2-18'
  | 's5-2-19'
  | 's5-2-20'
  | 's5-2-21'
  | 's5-2-22'
  | 's5-2-23'
  | 's5-2-action'
  // Сцена 5.3 — Калибровка нониуса (#3А)
  | 's5-3-01'
  | 's5-3-02'
  | 's5-3-03'
  | 's5-3-04'
  | 's5-3-05'
  | 's5-3-06'
  | 's5-3-07'
  | 's5-3-08'
  | 's5-3-09'
  | 's5-3-10'
  | 's5-3-11'
  | 's5-3-12'
  | 's5-3-minigame'
  | 's5-3-13'
  | 's5-3-14'
  | 's5-3-15'
  | 's5-3-16'
  | 's5-3-17'
  | 's5-3-18'
  | 's5-3-19'
  | 's5-3-20'
  | 's5-3-21'
  | 's5-3-22'
  | 's5-3-23'
  | 's5-3-24'
  // Сцена 5.4 — Пятнашки 3×3 «Оптический уловитель» (#3Б)
  | 's5-4-01'
  | 's5-4-02'
  | 's5-4-03'
  | 's5-4-04'
  | 's5-4-05'
  | 's5-4-06'
  | 's5-4-07'
  | 's5-4-08'
  | 's5-4-09'
  | 's5-4-10'
  | 's5-4-11'
  | 's5-4-12'
  | 's5-4-minigame'
  | 's5-4-13'
  | 's5-4-14'
  | 's5-4-15'
  | 's5-4-16'
  | 's5-4-17'
  | 's5-4-18'
  | 's5-4-19'
  | 's5-4-20'
  // Сцена 5.5 — Закручивание прижимного винта по кругу (#3В)
  | 's5-5-01'
  | 's5-5-02'
  | 's5-5-03'
  | 's5-5-04'
  | 's5-5-05'
  | 's5-5-06'
  | 's5-5-minigame'
  | 's5-5-07'
  | 's5-5-08'
  | 's5-5-09'
  | 's5-5-10'
  | 's5-5-11'
  | 's5-5-12'
  | 's5-5-13'
  | 's5-5-14'
  | 's5-5-15'
  | 's5-5-16'
  | 's5-5-17'
  | 's5-5-18'
  | 's5-5-19'
  | 's5-5-20'
  | 's5-5-21'
  | 's5-5-22'
  | 's5-5-23'
  // Сцена 6 — Ночные пробы, окрик Лу Гуана, QTE #4А «Поймать окуляр!»
  | 's6-01'
  | 's6-02'
  | 's6-03'
  | 's6-04'
  | 's6-05'
  | 's6-06'
  | 's6-07'
  | 's6-08'
  | 's6-09'
  | 's6-10'
  | 's6-11'
  | 's6-12'
  | 's6-13'
  | 's6-14'
  | 's6-15'
  | 's6-16'
  | 's6-17'
  | 's6-18'
  | 's6-19'
  | 's6-20'
  | 's6-21'
  | 's6-22'
  | 's6-qte'
  | 's6-caught'
  | 's6-caught-2'
  | 's6-caught-3'
  | 's6-caught-4'
  | 's6-caught-5'
  | 's6-caught-6'
  | 's6-missed'
  | 's6-missed-2'
  | 's6-missed-3'
  | 's6-missed-4'
  | 's6-missed-5'
  | 's6-banter-01'
  | 's6-banter-02'
  | 's6-banter-03'
  | 's6-banter-04'
  | 's6-banter-05'
  | 's6-banter-06'
  | 's6-banter-07'
  | 's6-banter-08'
  | 's6-banter-09'
  | 's6-banter-10'
  | 's6-banter-11'
  | 's6-banter-12'
  | 's6-banter-13'
  | 's6-banter-14'
  | 's6-banter-15'
  | 's6-banter-16'
  | 's6-banter-17'
  | 's6-banter-18'
  | 's6-banter-19'
  | 's6-banter-19b'
  | 's6-banter-20'
  | 's6-23'
  | 's6-24'
  | 's6-25'
  | 's6-26'
  | 's6-27'
  | 's6-28'
  | 's6-29'
  | 's6-30'
  | 's6-31'
  // Сцена 7 — Полночная поправка, запись в дневнике, срыв зубцов привода
  | 's7-01'
  | 's7-02'
  | 's7-03'
  | 's7-04'
  | 's7-05'
  | 's7-06'
  | 's7-07'
  | 's7-08'
  | 's7-09'
  | 's7-10'
  | 's7-11'
  | 's7-12'
  | 's7-13'
  | 's7-14'
  | 's7-15'
  | 's7-16'
  | 's7-17'
  | 's7-18'
  | 's7-19'
  | 's7-19b'
  | 's7-action'
  | 's7-20'
  | 's7-21'
  | 's7-22'
  | 's7-23'
  | 's7-24'
  | 's7-25'
  | 's7-26'
  // Сцена 8.1 — Кассета вылетает, QTE #4Б «Перехватить кассету!», разлитые чернила
  | 's8-1-01'
  | 's8-1-01b'
  | 's8-1-01c'
  | 's8-1-qte'
  | 's8-1-caught'
  | 's8-1-caught-2'
  | 's8-1-caught-3'
  | 's8-1-caught-4'
  | 's8-1-caught-5'
  | 's8-1-caught-6'
  | 's8-1-missed'
  | 's8-1-missed-2'
  | 's8-1-missed-3'
  | 's8-1-02'
  | 's8-1-03'
  | 's8-1-04'
  | 's8-1-05'
  | 's8-1-06'
  | 's8-1-07'
  // Сцена 8.2 — Слепое пятно Лу Гуана, спасение писем
  | 's8-2-01'
  | 's8-2-02'
  | 's8-2-03'
  | 's8-2-04'
  | 's8-2-05'
  | 's8-2-06'
  | 's8-2-07'
  | 's8-2-08'
  | 's8-2-09'
  | 's8-2-10'
  | 's8-2-10b'
  | 's8-2-action'
  | 's8-2-11'
  | 's8-2-12'
  // Сцена 9 — Телеграмма от 22 ноября, срыв Сяоши, тихое прозрение Вязеля
  | 's9-01'
  | 's9-02'
  | 's9-03'
  | 's9-04'
  | 's9-05'
  | 's9-06'
  | 's9-07'
  | 's9-08'
  | 's9-09'
  | 's9-10'
  | 's9-11'
  | 's9-12'
  | 's9-13'
  | 's9-14'
  | 's9-15'
  | 's9-16'
  | 's9-17'
  | 's9-18'
  | 's9-19'
  | 's9-20'
  | 's9-21'
  | 's9-22'
  | 's9-23'
  | 's9-24'
  | 's9-25'
  | 's9-26'
  | 's9-27'
  | 's9-28'
  | 's9-29'
  | 's9-30'
  | 's9-31'
  | 's9-32'
  | 's9-33'
  | 's9-34'
  | 's9-35'
  | 's9-36'
  | 's9-37'
  | 's9-38'
  | 's9-38b'
  | 's9-39'
  // Сцена 10 — Интерактив #5А «Чернильная черта» и прощальная приписка
  | 's10-01'
  | 's10-03'
  | 's10-04'
  | 's10-05'
  | 's10-06'
  | 's10-07'
  | 's10-08'
  | 's10-09'
  | 's10-10'
  | 's10-11'
  | 's10-smudge'
  | 's10-02'
  | 's10-12'
  | 's10-13'
  | 's10-14'
  | 's10-15'
  | 's10-16'
  | 's10-17'
  // Сцена 11 — Текстовый блок: уборка чертежей и закладка тайника под 3-й половицей
  | 's11-text'
  | 's11-text-2'
  // Сцена 12 — Катсцена 8 (рассвет у окна), таймер 00:05 → 00:00 → белая вспышка в Акт IV
  | 's12-text'
  | 's12-final';

/** Описание одного шага сценария Акта III */
export interface ActThreeStep {
  /** Идентификатор шага */
  id: ActThreeStepId;
  /** Номер и подпись сцены (для стенда и доступности) */
  sceneLabel: string;
  /** Режим отображения игровой сцены */
  mode: GameSceneMode;
  /** Эпоха сцены (2026 — чистый кадр, 1859 — сепия/виньетка/зерно) */
  epoch: GameEpochMode;
  /** Тип фонового слоя */
  backdrop: ActThreeBackdropKind;
  /** Состояние HUD-часов (null означает скрытый таймер в Сценах 1–3) */
  watch: GameWatchState | null;
  /** Спрайты персонажей на слое z-30 */
  sprites: GameSpriteItem[];
  /** Имя говорящего (для визуальной новеллы) */
  speaker?: string;
  /** Курсив для мыслей или внутренних голосов */
  italic?: boolean;
  /** Увеличенный шрифт для резких окриков */
  largeText?: boolean;
  /** Сторона расположения текстовой колонки в режиме text_quest */
  textSide?: 'left' | 'right';
  /** Скрывать ли нижнее диалоговое окно */
  hideDialogue?: boolean;
  /** Выводить ли короткий визуальный эффект глитча канала */
  glitchEffect?: boolean;
  /** Активный интерактив на данном шаге */
  interactive?: ActThreeInteractiveKind;
  /** Текст реплики или текстового блока */
  text: string;
  /** Следующий линейный шаг (если переход не управляется интерактивом) */
  nextStepId?: ActThreeStepId;
}

/**
 * Создаёт спрайт Лин Вэя (Вязеля) для Акта III.
 * @param moodKey Код эмоции персонажа.
 * @param moodLabel Подпись эмоции.
 * @param position Позиция на сцене.
 * @param active Подсветка активного говорящего.
 * @returns Объект спрайта GameSpriteItem.
 */
function linWei(
  moodKey: string,
  moodLabel: string,
  position: GameSpritePosition,
  active: boolean,
): GameSpriteItem {
  return {
    id: 'linwei-act3',
    name: 'Лин Вэй',
    src: getLinWeiSpriteSrc(moodKey),
    moodLabel,
    position,
    active,
    flipX: position === 'left' || position === 'left-outer' || position === 'left-inner',
  };
}

/**
 * Создаёт спрайт Лу Гуана для Акта III.
 * @param moodKey Код эмоции персонажа.
 * @param moodLabel Подпись эмоции.
 * @param position Позиция на сцене.
 * @param active Подсветка активного говорящего.
 * @returns Объект спрайта GameSpriteItem.
 */
function luGuang(
  moodKey: string,
  moodLabel: string,
  position: GameSpritePosition,
  active: boolean,
): GameSpriteItem {
  return {
    id: 'luguang-act3',
    name: 'Лу Гуан',
    src: getLuGuangSpriteSrc(moodKey),
    moodLabel,
    position,
    active,
    flipX: position === 'left' || position === 'left-outer' || position === 'left-inner',
  };
}

/**
 * Создаёт спрайт Лин Сюаня (1859, под управлением Сяоши) с реальным PNG для Акта III.
 * @param moodLabel Ключ или русская подпись эмоции Лин Сюаня.
 * @param position Позиция на сцене.
 * @param active Подсветка активного говорящего.
 * @returns Объект спрайта GameSpriteItem.
 */
function linXuan(
  moodLabel: string,
  position: GameSpritePosition,
  active: boolean,
): GameSpriteItem {
  return {
    id: 'linxuan-act3',
    name: 'Лин Сюань (Сяоши)',
    src: getLinXuanSpriteSrc(moodLabel),
    moodLabel,
    position,
    active,
    flipX: position === 'left' || position === 'left-outer' || position === 'left-inner',
  };
}

/**
 * Создаёт объект состояния HUD-таймера для Акта III.
 * @param time Игровое время в 1859 году (например, '18:10').
 * @param countdown Оставшееся время до рассвета (например, '11:35').
 * @param date Дата эпохи (по умолчанию '1859.11.24').
 * @param mode Визуальный режим табло (по умолчанию 'normal').
 * @returns Объект GameWatchState.
 */
function watch1859(
  time: string,
  countdown: string,
  date = '1859.11.24',
  mode: GameWatchState['mode'] = 'normal',
): GameWatchState {
  return { time, date, countdown, mode };
}

/** Карта всех шагов сценария Акта III */
export const ACT_THREE_STEPS: Record<ActThreeStepId, ActThreeStep> = {
  // =========================================================================
  // СЦЕНА 1 — Пробуждение в фотоателье, голос Сяоши в голове
  // =========================================================================
  's1-01': {
    id: 's1-01',
    sceneLabel: 'Сцена 1',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', false),
      linWei('upset', 'расстроенный', 'right', true),
    ],
    text: 'Рассеивалось белое полотно нехотя, вязко, оставляя в голове тяжкую муть, словно окунули его только что в желе. Воздух на миг стал густым, тяжело дышать им было, а в висках глухо, раскатисто бухала кровь. Не рухнуть на дощатый пол коту позволила лишь судорожная хватка, которой он вцепился и в дневник, и в столешницу.',
    nextStepId: 's1-02',
  },
  's1-02': {
    id: 's1-02',
    sceneLabel: 'Сцена 1',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', false),
      linWei('upset', 'расстроенный', 'right', true),
    ],
    text: 'Проморгался Лин Вэй, с трудом возвращая очертания привычному миру. Всё то же фотоателье «Время», те же медовые полосы утреннего света из витринного окна, то же негромкое тиканье часов на стене. Ничего вроде бы не изменилось. Только тревожно было от чего-то, грудь сдавивши непонятным, неспокойным чувством.',
    nextStepId: 's1-03',
  },
  's1-03': {
    id: 's1-03',
    sceneLabel: 'Сцена 1',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', true),
      linWei('upset', 'расстроенный', 'right', false),
    ],
    text: 'По ту сторону прилавка застыл Лу Гуан. Вся его невозмутимость тоже куда-то пропала, как и твердый пол под лапами Лин Вэя. Светлые уши напряжённо дёрнулись назад, а взгляд растерянно и лихорадочно метался между тусклой серебряной пластинкой в ладони и неожиданно остолбеневшим клиентом.',
    nextStepId: 's1-04',
  },
  's1-04': {
    id: 's1-04',
    sceneLabel: 'Сцена 1',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', false),
      linWei('thoughtful', 'задумчивый', 'right', true),
    ],
    text: 'Холодок скользнул вдоль хребта Лин Вэя. Чего-то не хватает. Вернее, кого-то.',
    nextStepId: 's1-04b',
  },
  's1-04b': {
    id: 's1-04b',
    sceneLabel: 'Сцена 1',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', false),
      linWei('thoughtful', 'задумчивый', 'right', true),
    ],
    text: 'Моргнул он ещё раз, прогоняя еще пляшущих перед глазами мушек, и перевёл взгляд чуть в сторону — туда, где секунду назад, широко улыбаясь и размахивая пушистым хвостом, стоял до нелепости дружелюбный пёс.',
    nextStepId: 's1-04c',
  },
  's1-04c': {
    id: 's1-04c',
    sceneLabel: 'Сцена 1',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', false),
      linWei('thoughtful', 'задумчивый', 'right', true),
    ],
    text: 'Пусто.',
    nextStepId: 's1-05',
  },
  's1-05': {
    id: 's1-05',
    sceneLabel: 'Сцена 1',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', false),
      linWei('scared', 'испуганный', 'right', true),
    ],
    text: 'Перехватило дыхание, будто ледяной водой окатило. Не успел Лин Вэй даже выдохнуть застрявший в горле вопрос, как прямо внутри черепа, отдаваясь и в виски, и в темечко, грянул донельзя знакомый, сбившийся от растерянности голос:',
    nextStepId: 's1-06',
  },
  's1-06': {
    id: 's1-06',
    sceneLabel: 'Сцена 1',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', false),
      linWei('scared', 'испуганный', 'right', false),
    ],
    speaker: 'Чэн Сяоши',
    italic: true,
    text: 'Лу Гуан? Эй, Лу Гуан! Слышишь меня?!',
    nextStepId: 's1-07',
  },
  's1-07': {
    id: 's1-07',
    sceneLabel: 'Сцена 1',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', false),
      linWei('scared', 'испуганный', 'right', true),
    ],
    text: 'Вздрогнул Лин Вэй всем телом, прижав уши к макушке, и на чистом, обжигающем испуге невольно пробормотал себе под нос.',
    nextStepId: 's1-08',
  },
  's1-08': {
    id: 's1-08',
    sceneLabel: 'Сцена 1',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', false),
      linWei('scared', 'испуганный', 'right', true),
    ],
    speaker: 'Лин Вэй',
    text: 'Чэн Сяоши?.. Что.. Как такое—',
    nextStepId: 's1-09',
  },
  's1-09': {
    id: 's1-09',
    sceneLabel: 'Сцена 1',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', false),
      linWei('scared', 'испуганный', 'right', false),
    ],
    speaker: 'Чэн Сяоши',
    italic: true,
    text: 'ААА!',
    nextStepId: 's1-10',
  },
  's1-10': {
    id: 's1-10',
    sceneLabel: 'Сцена 1',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', false),
      linWei('scared', 'испуганный', 'right', true),
    ],
    text: 'Тут же вскрикнул голос прямо в голове так звонко, что в ушах Лин Вэя неприятно заболело, отзываясь новым приступом головокружения.',
    nextStepId: 's1-11',
  },
  's1-11': {
    id: 's1-11',
    sceneLabel: 'Сцена 1',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', false),
      linWei('scared', 'испуганный', 'right', false),
    ],
    speaker: 'Чэн Сяоши',
    italic: true,
    text: 'Какого чёрта?!',
    nextStepId: 's1-12',
  },
  's1-12': {
    id: 's1-12',
    sceneLabel: 'Сцена 1',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', false),
      linWei('scared', 'испуганный', 'right', true),
    ],
    text: 'Загудела голова пуще прежнего, точно растревоженный улей; чужие панические выкрики бились о виски изнутри, не давая собрать разбежавшиеся мысли. Отчаянно захотелось стряхнуть это наваждение прочь. С силой сжать веки. Переждать проклятый приступ невозможного безумия и очнуться наконец в нормальном мире. Дома. На кровати. Или хотя бы за ноутбуком!',
    nextStepId: 's1-action',
  },
  's1-action': {
    id: 's1-action',
    sceneLabel: 'Сцена 1 · Действие',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', false),
      linWei('scared', 'испуганный', 'right', false),
    ],
    hideDialogue: true,
    interactive: 'action-close-eyes',
    text: '',
  },

  // =========================================================================
  // СЦЕНА 2 — Катсцена 6 (1859 POV), глитч-срыв, «Стоять. Оба.»
  // =========================================================================
  's2-01': {
    id: 's2-01',
    sceneLabel: 'Сцена 2',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'cutscene-6',
    watch: null,
    sprites: [],
    text: 'С силой зажмурил Лин Вэй глаза, надеясь провалиться в спасительную, тихую темноту — но вместо неё под веками вспыхнул чужой, пугающе живой мир.',
    nextStepId: 's2-02',
  },
  's2-02': {
    id: 's2-02',
    sceneLabel: 'Сцена 2',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'cutscene-6',
    watch: null,
    sprites: [],
    text: 'Полутёмная, тесная мансарда под самым скатом крыши. В нос, казалось, даже сквозь расстояние ударил густой, незнакомый дух: смесь едких чернил, холодной латуни, спиртовой горелки да оплывшего свечного воска. На грубом деревянном столе в неверном янтарном свете белели стопки чертежей, а прямо перед глазами, на расстоянии вытянутой лапы, стояла громоздкая старинная фотокамера на треноге.',
    nextStepId: 's2-03',
  },
  's2-03': {
    id: 's2-03',
    sceneLabel: 'Сцена 2',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'cutscene-6',
    watch: null,
    sprites: [],
    text: 'Чужие кошачьи пальцы — тонкие, сплошь перемазанные тёмными чернильными разводами, с мозолями от пера — в тот момент бережно насаживали на объектив тяжёлую латунную крышку.',
    nextStepId: 's2-03b',
  },
  's2-03b': {
    id: 's2-03b',
    sceneLabel: 'Сцена 2',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'cutscene-6',
    watch: null,
    sprites: [],
    text: 'В голове снова взорвался ошалелый, срывающийся голос Чэн Сяоши — на этот раз куда отчётливее, точно оба глядели на эту комнату сквозь одну пару глаз.',
    nextStepId: 's2-04',
  },
  's2-04': {
    id: 's2-04',
    sceneLabel: 'Сцена 2',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'cutscene-6',
    watch: null,
    sprites: [],
    speaker: 'Чэн Сяоши',
    italic: true,
    text: 'Да чтоб меня.. Я реально в фотку провалился! Случайно! Стоп.. какого чёрта камера прямо передо мной стоит?! Это что, автопортрет был?!',
    nextStepId: 's2-05',
  },
  's2-05': {
    id: 's2-05',
    sceneLabel: 'Сцена 2',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'cutscene-6',
    watch: null,
    sprites: [],
    text: 'Чужие лапы дёрнулись от объектива, замелькали прямо перед взором: Сяоши в панике вертел ими так и сяк, с ужасом разглядывая тёмные, пахнущие не столь приятно пятна на шерсти и неловко сжимая чужие пальцы.',
    nextStepId: 's2-06',
  },
  's2-06': {
    id: 's2-06',
    sceneLabel: 'Сцена 2',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'cutscene-6',
    watch: null,
    sprites: [],
    speaker: 'Чэн Сяоши',
    italic: true,
    text: 'И почему это тело так гудит?! Будто током бьёт изнутри..',
    nextStepId: 's2-06b',
  },
  's2-06b': {
    id: 's2-06b',
    sceneLabel: 'Сцена 2',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'cutscene-6',
    watch: null,
    sprites: [],
    speaker: 'Чэн Сяоши',
    italic: true,
    text: 'Лу Гуан! Что вообще происходит?!',
    nextStepId: 's2-07',
  },
  's2-07': {
    id: 's2-07',
    sceneLabel: 'Сцена 2',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', false),
      linWei('scared', 'испуганный', 'right', true),
    ],
    text: 'Резко распахнул глаза Лин Вэй, хватая ртом воздух, и инстинктивно отшатнулся от прилавка, едва не сбив пяткой стул. Пальцы его судорожно скользнули по потёртой обложке дневника, почти теряя хватку. В висках звенело, сердце колотилось о рёбра пойманной птицей, а разум, отчаянно цепляясь за привычные опоры, мгновенно пошёл в пляс.',
    nextStepId: 's2-08',
  },
  's2-08': {
    id: 's2-08',
    sceneLabel: 'Сцена 2',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', false),
      linWei('scared', 'испуганный', 'right', true),
    ],
    speaker: 'Лин Вэй',
    italic: true,
    text: 'Четыре дня без сна.. Крепкий кофе натощак.. Нет, нет-нет, это просто галлюцинация. Переутомление. Микроинсульт..',
    nextStepId: 's2-09',
  },
  's2-09': {
    id: 's2-09',
    sceneLabel: 'Сцена 2',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', false),
      linWei('scared', 'испуганный', 'right', true),
    ],
    text: 'Дёрнул он ушами, впиваясь обезумевшим взглядом в застывшего напротив белого кота, и выкрикнул хрипло, срываясь на фальцет.',
    nextStepId: 's2-10',
  },
  's2-10': {
    id: 's2-10',
    sceneLabel: 'Сцена 2',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', false),
      linWei('scared', 'испуганный', 'right', true),
    ],
    speaker: 'Лин Вэй',
    text: 'Куда вы дели второго парня?! Что вы мне подсыпали?!',
    nextStepId: 's2-11',
  },
  's2-11': {
    id: 's2-11',
    sceneLabel: 'Сцена 2',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', false),
      linWei('scared', 'испуганный', 'right', true),
    ],
    text: 'В то же самое мгновение где-то за гранью зрения Чэн Сяоши, не выдержав давящего, чужеродного гула, уже вскинул перед собой ладони, готовясь выдернуть себя обратно.',
    nextStepId: 's2-12-glitch',
  },
  's2-12-glitch': {
    id: 's2-12-glitch',
    sceneLabel: 'Сцена 2 · Сбой канала',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    glitchEffect: true,
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', true),
      linWei('scared', 'испуганный', 'right', false),
    ],
    text: 'Стоило лапам Лин Вэя лишь на волос ослабить хватку на ветхих страницах, так перед глазами полоснула режущая рябь, голос Сяоши захлебнулся глухим, рваным скрежетом, а сам Лу Гуан резко дёрнулся.',
    nextStepId: 's2-12b',
  },
  's2-12b': {
    id: 's2-12b',
    sceneLabel: 'Сцена 2',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', true),
      linWei('scared', 'испуганный', 'right', false),
    ],
    text: 'Его обычно невозмутимое лицо перекосилось, когда чужое время в его глазах на миг рассыпалось в слепые помехи.',
    nextStepId: 's2-13',
  },
  's2-13': {
    id: 's2-13',
    sceneLabel: 'Сцена 2',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', true),
      linWei('scared', 'испуганный', 'right', false),
    ],
    speaker: 'Лу Гуан',
    text: 'Стоять. Оба.',
    nextStepId: 's2-14',
  },
  's2-14': {
    id: 's2-14',
    sceneLabel: 'Сцена 2',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', true),
      linWei('scared', 'испуганный', 'right', false),
    ],
    text: 'Голос белого кота хлестнул по тишине зала, точно удар ледяной плети, что Лин Вэй невольно врос в половицы, а чужое движение за гранью век замерло на полпути.',
    nextStepId: 's2-15',
  },
  's2-15': {
    id: 's2-15',
    sceneLabel: 'Сцена 2',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', true),
      linWei('scared', 'испуганный', 'right', false),
    ],
    text: 'Лу Гуан медленно, через силу перевёл дыхание. Впервые за всё время их работы в канал затянуло постороннего клиента — да ещё так, что его напарник исчез прямо на глазах у этого гостя. Внутри всё скручивалось в тугой, ледяной узел, но позволить себе растеряться он не имел права. Ни на секунду.',
    nextStepId: 's2-16',
  },
  's2-16': {
    id: 's2-16',
    sceneLabel: 'Сцена 2',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', true),
      linWei('scared', 'испуганный', 'right', false),
    ],
    speaker: 'Лу Гуан',
    text: 'Не смей хлопать, Чэн Сяоши. Руки опусти. А вы — не убирайте лап с дневника.',
    nextStepId: 's2-17',
  },
  's2-17': {
    id: 's2-17',
    sceneLabel: 'Сцена 2',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('neutral', 'обычный', 'left', true),
      linWei('scared', 'испуганный', 'right', false),
    ],
    text: 'Тяжёлый взгляд Лу Гуана упёрся прямо в глаза Лин Вэю.',
    nextStepId: 's2-18',
  },
  's2-18': {
    id: 's2-18',
    sceneLabel: 'Сцена 2',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('neutral', 'обычный', 'left', true),
      linWei('scared', 'испуганный', 'right', false),
    ],
    speaker: 'Лу Гуан',
    text: 'У вас не инсульт и не галлюцинация. Чэн Сяоши сейчас внутри вашей фотографии. В прошлом, в теле того, кто её снимал. Мы.. умеем это делать.',
    nextStepId: 's2-19',
  },
  's2-19': {
    id: 's2-19',
    sceneLabel: 'Сцена 2',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('neutral', 'обычный', 'left', true),
      linWei('scared', 'испуганный', 'right', false),
    ],
    text: 'Пальцы Лу Гуана чуть крепче сжали края тусклой серебряной пластинки — бережно, точно держал он сейчас саму жизнь напарника. Впрочем, так оно и было в какой-то мере.',
    nextStepId: 's2-20',
  },
  's2-20': {
    id: 's2-20',
    sceneLabel: 'Сцена 2',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('neutral', 'обычный', 'left', true),
      linWei('scared', 'испуганный', 'right', false),
    ],
    speaker: 'Лу Гуан',
    text: 'Этому дагеротипу больше ста шестидесяти лет, поверхность почти не имеет изображения, из-за этого прыжок нестабилен.',
    nextStepId: 's2-20b',
  },
  's2-20b': {
    id: 's2-20b',
    sceneLabel: 'Сцена 2',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('neutral', 'обычный', 'left', true),
      linWei('scared', 'испуганный', 'right', false),
    ],
    speaker: 'Лу Гуан',
    text: 'Если вы сейчас отойдёте, а он дёрнется выйти, разрыв может ударить по нему. Я не стану рисковать его головой. Поэтому вы останетесь здесь, пока мы не вытащим его целым.',
    nextStepId: 's2-21',
  },
  's2-21': {
    id: 's2-21',
    sceneLabel: 'Сцена 2',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('neutral', 'обычный', 'left', true),
      linWei('scared', 'испуганный', 'right', false),
    ],
    text: 'Сделал белый кот короткую паузу, пригвождая студента к месту холодным, не терпящим возражений взглядом.',
    nextStepId: 's2-22',
  },
  's2-22': {
    id: 's2-22',
    sceneLabel: 'Сцена 2',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('neutral', 'обычный', 'left', true),
      linWei('scared', 'испуганный', 'right', false),
    ],
    speaker: 'Лу Гуан',
    text: 'И ещё одно. О том, что произошло в этой комнате, не узнает ни одна живая душа. Ни друзья, ни семья, ни даже наша хозяйка, Цяо Лин. Понятно?',
    nextStepId: 's2-23',
  },
  's2-23': {
    id: 's2-23',
    sceneLabel: 'Сцена 2',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('neutral', 'обычный', 'left', false),
      linWei('scared', 'испуганный', 'right', true),
    ],
    text: 'Открыл было рот Лин Вэй — привычный скептицизм, вышколенный годами точных наук, отчаянно требовал рассмеяться в лицо и хлопнуть дверью. Магии не бывает. Сверхспособностей не бывает.',
    nextStepId: 's2-23b',
  },
  's2-23b': {
    id: 's2-23b',
    sceneLabel: 'Сцена 2',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('neutral', 'обычный', 'left', false),
      linWei('scared', 'испуганный', 'right', true),
    ],
    text: 'Вот только спорить с пустым, едва покачивающимся стулом за стойкой и с живым изображением из позапрошлого века, которое всё ещё отчётливо стояло под закрытыми веками, было уже бессмысленно.',
    nextStepId: 's2-24',
  },
  's2-24': {
    id: 's2-24',
    sceneLabel: 'Сцена 2',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('neutral', 'обычный', 'left', false),
      linWei('scared', 'испуганный', 'right', true),
    ],
    text: 'Глухо сглотнув, кот медленно, почти наощупь вернул обе лапы на раскрытые страницы дневника и едва заметно кивнул.',
    nextStepId: 's3-01',
  },

  // =========================================================================
  // СЦЕНА 3 — Интерактив #1 (удержание «Удерживать, чтобы вчитаться»)
  // =========================================================================
  's3-01': {
    id: 's3-01',
    sceneLabel: 'Сцена 3',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', false),
      linWei('thoughtful', 'задумчивый', 'right', true),
    ],
    text: 'Опустились лапы Лин Вэя обратно на шершавую, истёртую бумагу, подальше от обложки. Далёкое, приглушённое сопение Чэн Сяоши в голове вновь сделалось достаточно различимым, чтобы быть противным и раздражающим в какой-то своей мере, точно кто-то нащупал в помехах ускользающую радиоволну.',
    nextStepId: 's3-01b',
  },
  's3-01b': {
    id: 's3-01b',
    sceneLabel: 'Сцена 3',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', true),
      linWei('thoughtful', 'задумчивый', 'right', false),
    ],
    text: 'Лу Гуан не упустил этого. Взгляд белого кота, острый и холодный, скользнул с потемневшей серебряной пластинки на чужие пальцы, вцепившиеся в край переплёта, и брови его едва заметно сдвинулись.',
    nextStepId: 's3-01c',
  },
  's3-01c': {
    id: 's3-01c',
    sceneLabel: 'Сцена 3',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', true),
      linWei('thoughtful', 'задумчивый', 'right', false),
    ],
    speaker: 'Лу Гуан',
    text: 'Снова стабильно..',
    nextStepId: 's3-01d',
  },
  's3-01d': {
    id: 's3-01d',
    sceneLabel: 'Сцена 3',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', true),
      linWei('thoughtful', 'задумчивый', 'right', false),
    ],
    text: 'Произнёс он негромко, скорее для самого себя, сверяя что-то за гранью видимого. Светлые уши его чуть дрогнули вслед за возникшей в голове мыслью.',
    nextStepId: 's3-01e',
  },
  's3-01e': {
    id: 's3-01e',
    sceneLabel: 'Сцена 3',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', true),
      linWei('thoughtful', 'задумчивый', 'right', false),
    ],
    speaker: 'Лу Гуан',
    text: 'Выходит, не совпадение. Стоило вам сдвинуть руки на страницах ближе к краям — и связь между нами тут же просела, а у Чэн Сяоши пошло.. Какое-то отторжение.',
    nextStepId: 's3-01f',
  },
  's3-01f': {
    id: 's3-01f',
    sceneLabel: 'Сцена 3',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', true),
      linWei('thoughtful', 'задумчивый', 'right', false),
    ],
    speaker: 'Лу Гуан',
    text: 'Ваш дневник сейчас держит его там не хуже самой пластинки.',
    nextStepId: 's3-01g',
  },
  's3-01g': {
    id: 's3-01g',
    sceneLabel: 'Сцена 3',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', true),
      linWei('thoughtful', 'задумчивый', 'right', false),
    ],
    speaker: 'Лу Гуан',
    text: 'Но одного касания явно мало. Не просто держите лапы на бумаге. Вчитайтесь в строки. Прямо сейчас.',
    nextStepId: 's3-01h',
  },
  's3-01h': {
    id: 's3-01h',
    sceneLabel: 'Сцена 3',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', false),
      linWei('thoughtful', 'задумчивый', 'right', true),
    ],
    text: 'Лин Вэй моргнул, глядя на белого кота поверх раскрытой тетради, и в груди поверх недавнего ледяного испуга вдруг ворохнулось привычное, почти упрямое студенческое недоверие. Вчитаться? Как будто старая бумага — это какой-то усилитель сигнала, причем еще и волшебный.',
    nextStepId: 's3-01i',
  },
  's3-01i': {
    id: 's3-01i',
    sceneLabel: 'Сцена 3',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', false),
      linWei('thoughtful', 'задумчивый', 'right', true),
    ],
    text: 'Но проверять, как работает непонятный доселе механизм, он умел куда лучше, чем паниковать.',
    nextStepId: 's3-01j',
  },
  's3-01j': {
    id: 's3-01j',
    sceneLabel: 'Сцена 3',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', false),
      linWei('thoughtful', 'задумчивый', 'right', true),
    ],
    speaker: 'Лин Вэй',
    italic: true,
    text: 'Ладно.. Допустим. Проверим как гипотезу. Есть ли тут вообще какая-то закономерность? Если отведу взгляд, то станет хуже? Насколько?',
    nextStepId: 's3-01k',
  },
  's3-01k': {
    id: 's3-01k',
    sceneLabel: 'Сцена 3',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', false),
      linWei('thoughtful', 'задумчивый', 'right', true),
    ],
    text: 'Глубоко вдохнув, кот склонил голову ниже над разворотом.',
    nextStepId: 's3-hold',
  },
  's3-hold': {
    id: 's3-hold',
    sceneLabel: 'Сцена 3 · Интерактив #1',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'diary-hold',
    watch: null,
    sprites: [],
    hideDialogue: true,
    interactive: 'hold-read',
    text: '',
  },
  's3-02': {
    id: 's3-02',
    sceneLabel: 'Сцена 3',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', false),
      linWei('thoughtful', 'задумчивый', 'right', true),
    ],
    text: 'Едва лишь взгляд Лин Вэя перестал скользить по крючкам букв впустую, отвергая саму возможность того, что помочь чтение хоть сколько-то может в сложившейся ситуации, и зацепился за смысл, зыбко-радужная муть по краям взора дрогнула и растаяла.',
    nextStepId: 's3-02b',
  },
  's3-02b': {
    id: 's3-02b',
    sceneLabel: 'Сцена 3',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', false),
      linWei('thoughtful', 'задумчивый', 'right', false),
    ],
    speaker: 'Чэн Сяоши',
    italic: true,
    text: 'Ого.. Эй, Лу Гуан, отпустило! Немножко..',
    nextStepId: 's3-02c',
  },
  's3-02c': {
    id: 's3-02c',
    sceneLabel: 'Сцена 3',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', true),
      linWei('thoughtful', 'задумчивый', 'right', false),
    ],
    text: 'Выдохнул сквозь зубы и сам Лу Гуан; плечи белого кота едва заметно опустились, когда помехи перед его глазами сменились ровной, пусть и неполной, ясностью насчет событий того времени.',
    nextStepId: 's3-02d',
  },
  's3-02d': {
    id: 's3-02d',
    sceneLabel: 'Сцена 3',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', true),
      linWei('thoughtful', 'задумчивый', 'right', false),
    ],
    speaker: 'Лу Гуан',
    text: 'Не отводите взгляд. Кажется, получилось..',
    nextStepId: 's3-02e',
  },
  's3-02e': {
    id: 's3-02e',
    sceneLabel: 'Сцена 3',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', false),
      linWei('thoughtful', 'задумчивый', 'right', true),
    ],
    text: 'Лин Вэй невольно сжал пальцами сухой край страницы, вглядываясь в убористый почерк предка уже совсем иными глазами. Эксперимент сработал с пугающей, почти лабораторной точностью, в которую верить отчаянно не хотелось, но результат был перед глазами.',
    nextStepId: 's3-02f',
  },
  's3-02f': {
    id: 's3-02f',
    sceneLabel: 'Сцена 3',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', false),
      linWei('thoughtful', 'задумчивый', 'right', true),
    ],
    text: 'Точнее, внутри головы и скребся чужим голосом по барабанным перепонкам.',
    nextStepId: 's3-02g',
  },
  's3-02g': {
    id: 's3-02g',
    sceneLabel: 'Сцена 3',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', false),
      linWei('thoughtful', 'задумчивый', 'right', true),
    ],
    speaker: 'Лин Вэй',
    italic: true,
    text: 'Значит, вот как это устроено.. Дело не в бумаге самой по себе. Связь держится через личные рукописи.',
    nextStepId: 's3-02h',
  },
  's3-02h': {
    id: 's3-02h',
    sceneLabel: 'Сцена 3',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', false),
      linWei('thoughtful', 'задумчивый', 'right', true),
    ],
    speaker: 'Лин Вэй',
    italic: true,
    text: 'Чем глубже я вникаю в мысли и состояние того, кто их выводил, тем чище и крепче становится.. канал. Ну или хотя бы пока читаю их про себя..',
    nextStepId: 's3-02i',
  },
  's3-02i': {
    id: 's3-02i',
    sceneLabel: 'Сцена 3',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', false),
      linWei('thoughtful', 'задумчивый', 'right', true),
    ],
    text: 'Кот чуть нахмурился, отгоняя рой новых, слишком уж громких вопросов. Откуда у него вообще взялась такая способность? Почему она молчала всю жизнь и проснулась именно сейчас?',
    nextStepId: 's3-02j',
  },
  's3-02j': {
    id: 's3-02j',
    sceneLabel: 'Сцена 3',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', false),
      linWei('thoughtful', 'задумчивый', 'right', true),
    ],
    speaker: 'Лин Вэй',
    italic: true,
    text: 'Разбираться в природе этого явления будем потом. Сначала надо вытащить второго парня..',
    nextStepId: 's4-01',
  },

  // =========================================================================
  // СЦЕНА 4 — Правило 12 часов, осмотр мансарды, дедукция #2, старт таймера
  // =========================================================================
  's4-01': {
    id: 's4-01',
    sceneLabel: 'Сцена 4',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('sighing', 'вздыхающий', 'left', true),
      linWei('neutral', 'обычный', 'right', false),
    ],
    text: 'Тяжело, едва слышно выдохнул Лу Гуан, не сводя взгляда с тусклого серебряного квадрата на своей ладони. Глаза его чуть прищурились, точно вглядывался белый кот сквозь мутное, затянутое инеем окисла стекло. Вот только увидеть ничего явно не удавалось. По крайней мере достаточно для него самого.',
    nextStepId: 's4-01b',
  },
  's4-01b': {
    id: 's4-01b',
    sceneLabel: 'Сцена 4',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('sighing', 'вздыхающий', 'left', true),
      linWei('neutral', 'обычный', 'right', false),
    ],
    speaker: 'Лу Гуан',
    text: 'Слушайте внимательно. Повторять не стану.',
    nextStepId: 's4-01c',
  },
  's4-01c': {
    id: 's4-01c',
    sceneLabel: 'Сцена 4',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('sighing', 'вздыхающий', 'left', true),
      linWei('neutral', 'обычный', 'right', false),
    ],
    text: 'Голос его звучал ровно. Могло бы показаться, что грубовато даже, но с другой стороны.. случайным-то напарником был сейчас Лин Вэй, а посему и жаловаться было не на что.',
    nextStepId: 's4-01d',
  },
  's4-01d': {
    id: 's4-01d',
    sceneLabel: 'Сцена 4',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('sighing', 'вздыхающий', 'left', true),
      linWei('neutral', 'обычный', 'right', false),
    ],
    speaker: 'Лу Гуан',
    text: 'У Чэн Сяоши в прошлом ровно двенадцать часов. Отсчёт идёт с той самой секунды, когда был сделан снимок. Как только время выйдет — его вытянет обратно в настоящее.',
    nextStepId: 's4-01e',
  },
  's4-01e': {
    id: 's4-01e',
    sceneLabel: 'Сцена 4',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('sighing', 'вздыхающий', 'left', true),
      linWei('neutral', 'обычный', 'right', false),
    ],
    speaker: 'Лу Гуан',
    text: 'Вы здесь остаётесь ровно по одной причине. Без вас связь рассыплется, а я не допущу, чтобы он напортачил в прошлом.',
    nextStepId: 's4-01f',
  },
  's4-01f': {
    id: 's4-01f',
    sceneLabel: 'Сцена 4',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', true),
      linWei('neutral', 'обычный', 'right', false),
    ],
    text: 'Светлые брови Лу Гуана чуть сошлись к переносице, а кончик белого уха недовольно дёрнулся.',
    nextStepId: 's4-01g',
  },
  's4-01g': {
    id: 's4-01g',
    sceneLabel: 'Сцена 4',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', true),
      linWei('neutral', 'обычный', 'right', false),
    ],
    speaker: 'Лу Гуан',
    text: 'Есть ещё одна проблема.',
    nextStepId: 's4-01h',
  },
  's4-01h': {
    id: 's4-01h',
    sceneLabel: 'Сцена 4',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', true),
      linWei('neutral', 'обычный', 'right', false),
    ],
    speaker: 'Лу Гуан',
    text: 'Из-за того, что пластинка почти мертва, а прыжок вышел скомканным, я не вижу целиком все двенадцать часов. Впереди проступают лишь три разрозненных обрывка.',
    nextStepId: 's4-01i',
  },
  's4-01i': {
    id: 's4-01i',
    sceneLabel: 'Сцена 4',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', true),
      linWei('neutral', 'обычный', 'right', false),
    ],
    speaker: 'Лу Гуан',
    text: 'Какой-то латунный прибор, чистое звёздное небо.. и разлитые чернила. Всё остальное как в тумане.',
    nextStepId: 's4-01j',
  },
  's4-01j': {
    id: 's4-01j',
    sceneLabel: 'Сцена 4',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', false),
      linWei('neutral', 'обычный', 'right', true),
    ],
    text: 'Лин Вэй моргнул, переваривая услышанное, — и невольно покосился на буро-чёрную кляксу под собственными пальцами.',
    nextStepId: 's4-01k',
  },
  's4-01k': {
    id: 's4-01k',
    sceneLabel: 'Сцена 4',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', false),
      linWei('neutral', 'обычный', 'right', true),
    ],
    speaker: 'Лин Вэй',
    text: 'Разлитые чернила.. Значит, мы попали как раз до того, как он всё бросил?',
    nextStepId: 's4-01l',
  },
  's4-01l': {
    id: 's4-01l',
    sceneLabel: 'Сцена 4',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', true),
      linWei('neutral', 'обычный', 'right', false),
    ],
    speaker: 'Лу Гуан',
    text: 'Чтобы понять точно, нужно знать час и число..',
    nextStepId: 's4-01m',
  },
  's4-01m': {
    id: 's4-01m',
    sceneLabel: 'Сцена 4',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', true),
      linWei('neutral', 'обычный', 'right', false),
    ],
    speaker: 'Лу Гуан',
    text: 'Чэн Сяоши. Не стой столбом, оглядись вокруг. Что видишь на столе и в комнате?',
    nextStepId: 's4-02',
  },
  's4-02': {
    id: 's4-02',
    sceneLabel: 'Сцена 4',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-closed',
    watch: null,
    sprites: [linXuan('neutral', 'right', true)],
    text: 'Лин Вэй тут же закрыл глаза. И проступила под закрытыми веками вновь полутёмная, тесная мансарда под самым скошенным скатом крыши. За узким слуховым окном уже стояла густая темень, а в неровном янтарном свете оплывших свечей вытягивались по стенам длинные, дрожащие тени.',
    nextStepId: 's4-02b',
  },
  's4-02b': {
    id: 's4-02b',
    sceneLabel: 'Сцена 4',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-closed',
    watch: null,
    sprites: [linXuan('neutral', 'right', true)],
    text: 'Чэн Сяоши, в чужом, непривычно худощавом кошачьем теле, зябко передёрнув плечами от ползущего по полу холода, неторопливо повёл взглядом по заставленному верстаку.',
    nextStepId: 's4-02c',
  },
  's4-02c': {
    id: 's4-02c',
    sceneLabel: 'Сцена 4',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-closed',
    watch: null,
    sprites: [linXuan('neutral', 'right', true)],
    speaker: 'Чэн Сяоши',
    text: 'Тэкс.. ну и дубак тут, конечно.',
    nextStepId: 's4-02d',
  },
  's4-02d': {
    id: 's4-02d',
    sceneLabel: 'Сцена 4',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-closed',
    watch: null,
    sprites: [linXuan('neutral', 'right', true)],
    speaker: 'Чэн Сяоши',
    text: 'Ладно, смотрю. Прямо передо мной.. эта здоровенная камера на треноге, крышку на объектив я — ну, то есть он — только что надел.',
    nextStepId: 's4-02e',
  },
  's4-02e': {
    id: 's4-02e',
    sceneLabel: 'Сцена 4',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-closed',
    watch: null,
    sprites: [linXuan('neutral', 'right', true)],
    speaker: 'Чэн Сяоши',
    text: 'Рядом на столе.. или верстаке.. стоит какая-то чугунная штука над спиртовкой..',
    nextStepId: 's4-02f',
  },
  's4-02f': {
    id: 's4-02f',
    sceneLabel: 'Сцена 4',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-closed',
    watch: null,
    sprites: [linXuan('neutral', 'right', true)],
    text: 'Он осторожно поднёс ладонь поближе к потемневшему чугуну и тут же отдёрнул пальцы.',
    nextStepId: 's4-02g',
  },
  's4-02g': {
    id: 's4-02g',
    sceneLabel: 'Сцена 4',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-closed',
    watch: null,
    sprites: [linXuan('neutral', 'right', true)],
    speaker: 'Чэн Сяоши',
    text: 'Ртутная баня, да? Она ещё тёплая. Возле окна торчит здоровенный латунный прибор — кажется, его даже не трогали пока. А ещё..',
    nextStepId: 's4-02h',
  },
  's4-02h': {
    id: 's4-02h',
    sceneLabel: 'Сцена 4',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-closed',
    watch: null,
    sprites: [linXuan('neutral', 'right', true)],
    text: 'Взгляд скользнул к краю массивного стола, выхватывая из полумрака золотистый кружок металла и неровную стопку бумаги.',
    nextStepId: 's4-02i',
  },
  's4-02i': {
    id: 's4-02i',
    sceneLabel: 'Сцена 4',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-closed',
    watch: null,
    sprites: [linXuan('neutral', 'right', true)],
    speaker: 'Чэн Сяоши',
    text: 'Карманные часы лежат, крышка откинута. Стрелки замерли на пяти сорока пяти — только поди разбери, утра или вечера, за окном темно хоть глаз выколи.',
    nextStepId: 's4-02j',
  },
  's4-02j': {
    id: 's4-02j',
    sceneLabel: 'Сцена 4',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-closed',
    watch: null,
    sprites: [linXuan('neutral', 'right', true)],
    speaker: 'Чэн Сяоши',
    text: 'Рядом пылится целая пачка нераспечатанных писем со штемпелями.. Ну и, видимо, та самая кожаная тетрадь нашего клиента. Открытая.',
    nextStepId: 's4-02k',
  },
  's4-02k': {
    id: 's4-02k',
    sceneLabel: 'Сцена 4',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', false),
      linWei('thoughtful', 'задумчивый', 'right', true),
    ],
    text: 'Прищурился Лин Вэй, пробегая взглядом по потёртым страницам под лапами. В голове — вопреки всей дикости происходящего — вдруг щёлкнуло привычное желание собрать воедино разрозненные, казалось бы, факты.',
    nextStepId: 's4-02l',
  },
  's4-02l': {
    id: 's4-02l',
    sceneLabel: 'Сцена 4',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', false),
      linWei('thoughtful', 'задумчивый', 'right', true),
    ],
    speaker: 'Лин Вэй',
    italic: true,
    text: 'За окном темно, на часах пять сорок пять, ртутная баня ещё не остыла.. Надо сопоставить всё это с дневником и понять точно, в какой час мы угодили.',
    nextStepId: 's4-deduction',
  },
  's4-deduction': {
    id: 's4-deduction',
    sceneLabel: 'Сцена 4 · Дедукция #2',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'attic-closed',
    watch: null,
    sprites: [],
    hideDialogue: true,
    interactive: 'deduction',
    text: '',
  },
  's4-03': {
    id: 's4-03',
    sceneLabel: 'Сцена 4',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', false),
      linWei('idea', 'поймавший идею', 'right', true),
    ],
    text: 'Выдохнул Лин Вэй, вскидывая взгляд на белого кота поверх раскрытой тетради.',
    nextStepId: 's4-03b',
  },
  's4-03b': {
    id: 's4-03b',
    sceneLabel: 'Сцена 4',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', false),
      linWei('idea', 'поймавший идею', 'right', true),
    ],
    speaker: 'Лин Вэй',
    text: 'Всё сходится. Сейчас около пяти сорока пяти вечера, двадцать четвёртое ноября. Та самая ночь новолуния, когда видимость для наблюдений самая лучшая!',
    nextStepId: 's4-03c',
  },
  's4-03c': {
    id: 's4-03c',
    sceneLabel: 'Сцена 4',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', false),
      linWei('idea', 'поймавший идею', 'right', true),
    ],
    speaker: 'Лин Вэй',
    text: 'Снимок он сделал на закате, до начала наблюдений. Значит, двенадцать часов закончатся на рассвете, около пяти сорока пяти утра.',
    nextStepId: 's4-03d',
  },
  's4-03d': {
    id: 's4-03d',
    sceneLabel: 'Сцена 4',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: null,
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', true),
      linWei('idea', 'поймавший идею', 'right', false),
    ],
    text: 'Лу Гуан коротко кивнул, принимая расчёт без единого лишнего слова. Глаза его чуть сузились, сверяя с мерным тиканьем настенных часов.',
    nextStepId: 's4-03e',
  },
  's4-03e': {
    id: 's4-03e',
    sceneLabel: 'Сцена 4',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: watch1859('18:10', '11:35'),
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', true),
      linWei('idea', 'поймавший идею', 'right', false),
    ],
    speaker: 'Лу Гуан',
    text: 'Прошло около 25 минут из-за кое-чьей паники и расчетов нашего клиента..',
    nextStepId: 's4-03f',
  },
  's4-03f': {
    id: 's4-03f',
    sceneLabel: 'Сцена 4',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: watch1859('18:10', '11:35'),
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', false),
      linWei('idea', 'поймавший идею', 'right', false),
    ],
    speaker: 'Чэн Сяоши',
    italic: true,
    text: 'Эй! Ты на что это намекаешь? И вообще паниковал тут не только я!',
    nextStepId: 's4-03g',
  },
  's4-03g': {
    id: 's4-03g',
    sceneLabel: 'Сцена 4',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: watch1859('18:10', '11:35'),
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', true),
      linWei('idea', 'поймавший идею', 'right', false),
    ],
    text: 'Тут же возмущённо отозвался в голове голос Чэн Сяоши, но Лу Гуан даже ухом не повёл.',
    nextStepId: 's4-03h',
  },
  's4-03h': {
    id: 's4-03h',
    sceneLabel: 'Сцена 4',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: watch1859('18:10', '11:35'),
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', true),
      linWei('idea', 'поймавший идею', 'right', false),
    ],
    text: 'Белый кот перевёл взгляд на Лин Вэя, всё ещё стоявшего у стойки, чуть помедлил — а затем, не говоря ни слова, шагнул в сторону, подхватил стоявший у стены второй деревянный стул и молча придвинул его к прилавку.',
    nextStepId: 's4-03i',
  },
  's4-03i': {
    id: 's4-03i',
    sceneLabel: 'Сцена 4',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: watch1859('18:10', '11:35'),
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', true),
      linWei('idea', 'поймавший идею', 'right', false),
    ],
    speaker: 'Лу Гуан',
    text: 'Садитесь. Простоять здесь до самого позднего вечера вы всё равно не сможете.',
    nextStepId: 's4-04',
  },
  's4-04': {
    id: 's4-04',
    sceneLabel: 'Сцена 4',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: watch1859('18:10', '11:35'),
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', false),
      linWei('neutral', 'обычный', 'right', true),
    ],
    text: 'Лин Вэй озадаченно моргнул, глядя на скрипучую деревянную спинку, — и только сейчас до него по-настоящему дошло, что двенадцать часов там означают двенадцать долгих часов здесь. В этом самом зале.',
    nextStepId: 's4-04b',
  },
  's4-04b': {
    id: 's4-04b',
    sceneLabel: 'Сцена 4',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: watch1859('18:10', '11:35'),
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', false),
      linWei('neutral', 'обычный', 'right', true),
    ],
    text: 'Негромко выдохнув, кот осторожно опустился на жёсткое сиденье, не убирая лап с потёртого дневника. А то мало ли что..',
    nextStepId: 's5-1-01',
  },

  // =========================================================================
  // СЦЕНА 5.1 — Подготовка прибора, осмотр верстака (−15 мин → 11:20)
  // =========================================================================
  's5-1-01': {
    id: 's5-1-01',
    sceneLabel: 'Сцена 5.1',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: watch1859('18:10', '11:35'),
    sprites: [
      luGuang('neutral', 'обычный', 'left', true),
      linWei('neutral', 'обычный', 'right', false),
    ],
    text: 'Стоило ножкам стула тихо скрипнуть под Лин Вэем, как в ателье вновь повисла сосредоточенная, звенящая тишина. Лу Гуан всмотрелся вновь в дагеротип, — светлые уши его чуть дрогнули, а глаза, казалось, на мгновение вспыхнули синим еще ярче.',
    nextStepId: 's5-1-01b',
  },
  's5-1-01b': {
    id: 's5-1-01b',
    sceneLabel: 'Сцена 5.1',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: watch1859('18:10', '11:35'),
    sprites: [
      luGuang('neutral', 'обычный', 'left', true),
      linWei('neutral', 'обычный', 'right', false),
    ],
    speaker: 'Лу Гуан',
    text: 'Первый узел стал чётче. Латунный прибор у окна.',
    nextStepId: 's5-1-01c',
  },
  's5-1-01c': {
    id: 's5-1-01c',
    sceneLabel: 'Сцена 5.1',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: watch1859('18:10', '11:35'),
    sprites: [
      luGuang('neutral', 'обычный', 'left', true),
      linWei('neutral', 'обычный', 'right', false),
    ],
    speaker: 'Лу Гуан',
    text: 'Если по дневнику сегодня ночь наблюдений, значит, прибор нужно подготовить и настроить точно так, как это сделал бы сам хозяин. Не тронешь его — собьёшь ход событий. Чэн Сяоши, подходи к столу.',
    nextStepId: 's5-1-01d',
  },
  's5-1-01d': {
    id: 's5-1-01d',
    sceneLabel: 'Сцена 5.1',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-closed',
    watch: watch1859('18:10', '11:35'),
    sprites: [linXuan('displeased', 'right', true)],
    text: 'Чэн Сяоши в чужом теле зябко передёрнул плечами, с откровенным ужасом уставившись на громоздкое латунное чудовище у окна да на густо исписанные столбцами цифр листы, расползшиеся по краю верстака.',
    nextStepId: 's5-1-01e',
  },
  's5-1-01e': {
    id: 's5-1-01e',
    sceneLabel: 'Сцена 5.1',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-closed',
    watch: watch1859('18:10', '11:35'),
    sprites: [linXuan('displeased', 'right', true)],
    speaker: 'Чэн Сяоши',
    text: 'Чего?! Настроить вот это?',
    nextStepId: 's5-1-01f',
  },
  's5-1-01f': {
    id: 's5-1-01f',
    sceneLabel: 'Сцена 5.1',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-closed',
    watch: watch1859('18:10', '11:35'),
    sprites: [linXuan('displeased', 'right', true)],
    text: 'В голосе его, звеневшем прямо в висках Лин Вэя, прорвалось самое живое, неподдельное возмущение.',
    nextStepId: 's5-1-01g',
  },
  's5-1-01g': {
    id: 's5-1-01g',
    sceneLabel: 'Сцена 5.1',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-closed',
    watch: watch1859('18:10', '11:35'),
    sprites: [linXuan('displeased', 'right', true)],
    speaker: 'Чэн Сяоши',
    text: 'Лу Гуан, ты издеваешься?! Тут дубак такой, что у меня хвост сейчас отвалится, а вокруг сплошные синусы, углы да какие-то ручки с шестерёнками!',
    nextStepId: 's5-1-01h',
  },
  's5-1-01h': {
    id: 's5-1-01h',
    sceneLabel: 'Сцена 5.1',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-closed',
    watch: watch1859('18:10', '11:35'),
    sprites: [linXuan('displeased', 'right', true)],
    speaker: 'Чэн Сяоши',
    text: 'Я, знаешь ли, с обычным фотоаппаратом на “ты”, а не с этой.. космической мясорубкой! Мне от одних этих таблиц уже дурно! Даже не вчитываясь!',
    nextStepId: 's5-1-02',
  },
  's5-1-02': {
    id: 's5-1-02',
    sceneLabel: 'Сцена 5.1',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: watch1859('18:10', '11:35'),
    sprites: [
      luGuang('neutral', 'обычный', 'left', true),
      linWei('thoughtful', 'задумчивый', 'right', false),
    ],
    text: 'Лу Гуан даже бровью не повёл на эту тираду, лишь чуть заметно прищурился, вглядываясь в остаточную рябь перед глазами.',
    nextStepId: 's5-1-02b',
  },
  's5-1-02b': {
    id: 's5-1-02b',
    sceneLabel: 'Сцена 5.1',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: watch1859('18:10', '11:35'),
    sprites: [
      luGuang('neutral', 'обычный', 'left', true),
      linWei('thoughtful', 'задумчивый', 'right', false),
    ],
    speaker: 'Лу Гуан',
    text: 'Я бы продиктовал сам, но.. несколько ограничен в зрении. Общий силуэт я вижу, а вот мелких делений и нужных деталей в записях не различаю.',
    nextStepId: 's5-1-02c',
  },
  's5-1-02c': {
    id: 's5-1-02c',
    sceneLabel: 'Сцена 5.1',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: watch1859('18:10', '11:35'),
    sprites: [
      luGuang('neutral', 'обычный', 'left', true),
      linWei('thoughtful', 'задумчивый', 'right', false),
    ],
    text: 'Белый кот перевёл спокойный, выжидающий взгляд на студента, сидевшего по ту сторону прилавка с раскрытой тетрадью под лапами.',
    nextStepId: 's5-1-02d',
  },
  's5-1-02d': {
    id: 's5-1-02d',
    sceneLabel: 'Сцена 5.1',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: watch1859('18:10', '11:35'),
    sprites: [
      luGuang('neutral', 'обычный', 'left', true),
      linWei('thoughtful', 'задумчивый', 'right', false),
    ],
    speaker: 'Лу Гуан',
    text: 'Астрономия, кажется, ваша часть? Судя по тому, как вы понимающе глядите на записи',
    nextStepId: 's5-1-02e',
  },
  's5-1-02e': {
    id: 's5-1-02e',
    sceneLabel: 'Сцена 5.1',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: watch1859('18:10', '11:35'),
    sprites: [
      luGuang('neutral', 'обычный', 'left', false),
      linWei('thoughtful', 'задумчивый', 'right', true),
    ],
    text: 'Лин Вэй моргнул, на миг замерев, — а затем впервые с того самого хлопка ощутил под ногами твёрдую, знакомую почву. Никакой мистики, никаких скачков во времени. Просто старая добрая оптика. То, с чем он управлялся куда лучше, чем с чужими голосами в собственной голове. Которые еще и возникли не от учебы и не по своей воле заселились.',
    nextStepId: 's5-1-02f',
  },
  's5-1-02f': {
    id: 's5-1-02f',
    sceneLabel: 'Сцена 5.1',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: watch1859('18:10', '11:35'),
    sprites: [
      luGuang('neutral', 'обычный', 'left', false),
      linWei('thoughtful', 'задумчивый', 'right', true),
    ],
    text: 'Кот пробежал глазами по убористым столбцам поправок на раскрытых страницах и коротко, деловито кивнул.',
    nextStepId: 's5-1-02g',
  },
  's5-1-02g': {
    id: 's5-1-02g',
    sceneLabel: 'Сцена 5.1',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: watch1859('18:10', '11:35'),
    sprites: [
      luGuang('neutral', 'обычный', 'left', false),
      linWei('thoughtful', 'задумчивый', 'right', true),
    ],
    speaker: 'Лин Вэй',
    text: 'Ладно.. С формулами я разберусь.',
    nextStepId: 's5-1-02h',
  },
  's5-1-02h': {
    id: 's5-1-02h',
    sceneLabel: 'Сцена 5.1',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: watch1859('18:10', '11:35'),
    sprites: [
      luGuang('neutral', 'обычный', 'left', false),
      linWei('neutral', 'обычный', 'right', true),
    ],
    text: 'Он чуть наклонил голову, обращаясь уже напрямую в сторону того самого недовольного сопения за гранью собственных век.',
    nextStepId: 's5-1-02i',
  },
  's5-1-02i': {
    id: 's5-1-02i',
    sceneLabel: 'Сцена 5.1',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: watch1859('18:10', '11:35'),
    sprites: [
      luGuang('neutral', 'обычный', 'left', false),
      linWei('neutral', 'обычный', 'right', true),
    ],
    speaker: 'Лин Вэй',
    text: 'Не паникуй раньше времени. Тебе не придётся ничего считать в уме. Я сам проверю все таблицы по дневнику и переведу их в нормальные, человеческие шаги. Что крутить, куда сдвинуть. Справишься?',
    nextStepId: 's5-1-02j',
  },
  's5-1-02j': {
    id: 's5-1-02j',
    sceneLabel: 'Сцена 5.1',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-closed',
    watch: watch1859('18:10', '11:35'),
    sprites: [linXuan('thoughtful', 'right', true)],
    text: 'На том конце канала послышался сдержанный, чуть облегчённый выдох. Чэн Сяоши потёр озябшие ладони друг о друга, искоса поглядывая на хитросплетение латунных винтов и заваленный бумагами край стола.',
    nextStepId: 's5-1-02k',
  },
  's5-1-02k': {
    id: 's5-1-02k',
    sceneLabel: 'Сцена 5.1',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-closed',
    watch: watch1859('18:10', '11:35'),
    sprites: [linXuan('inspired', 'right', true)],
    speaker: 'Чэн Сяоши',
    text: 'О, вот это по нашему! Если без высшей математики, то ладно, ещё поживём. Говори, с чего начинать, профессор!',
    nextStepId: 's5-1-02l',
  },
  's5-1-02l': {
    id: 's5-1-02l',
    sceneLabel: 'Сцена 5.1',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-closed',
    watch: watch1859('18:25', '11:20'),
    sprites: [linXuan('inspired', 'right', false)],
    speaker: 'Лин Вэй',
    text: 'Сначала подойди поближе к верстаку и как следует его рассмотри, — отозвался Лин Вэй, поудобнее перехватывая края пожелтевших страниц. — Понять бы толком, что там вообще лежит и в каком состоянии сам прибор, прежде чем что-то крутить.',
    nextStepId: 's5-1-action',
  },
  's5-1-action': {
    id: 's5-1-action',
    sceneLabel: 'Сцена 5.1 · Действие',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-closed',
    watch: watch1859('18:25', '11:20'),
    sprites: [],
    hideDialogue: true,
    interactive: 'hold-inspect-workbench',
    text: '',
  },

  // =========================================================================
  // СЦЕНА 5.2 — Захламлённый верстак, телесные детали (−15 мин → 11:05)
  // =========================================================================
  's5-2-01': {
    id: 's5-2-01',
    sceneLabel: 'Сцена 5.2',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-cluttered',
    watch: watch1859('18:25', '11:20'),
    sprites: [linXuan('displeased', 'center', true)],
    text: 'Шагнул Чэн Сяоши вплотную к массивному, потемневшему от лет верстаку — и невольно поморщился, едва наклонившись над заваленной столешницей. В тусклом, маслянисто-жёлтом свете лампы перед глазами раскинулся настоящий бумажный.. бардак: стопки истёртых черновиков, склянки с мутным осадком, замасленная ветошь да рассыпанные вокруг тонкие латунные винтики.',
    nextStepId: 's5-2-02',
  },
  's5-2-02': {
    id: 's5-2-02',
    sceneLabel: 'Сцена 5.2',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-cluttered',
    watch: watch1859('18:25', '11:20'),
    sprites: [linXuan('displeased', 'center', true)],
    speaker: 'Чэн Сяоши',
    text: 'Фу-у.. Ну и запашок тут стоит.',
    nextStepId: 's5-2-03',
  },
  's5-2-03': {
    id: 's5-2-03',
    sceneLabel: 'Сцена 5.2',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-cluttered',
    watch: watch1859('18:25', '11:20'),
    sprites: [linXuan('displeased', 'center', true)],
    text: 'Повёл он носом, тут же сморщив переносицу, — в старое, изрезанное царапинами дерево намертво въелся едкий, щекочущий горло дух спирта, серы да каких-то кислых реактивов, перебивающие даже железистый запах древних чернил.',
    nextStepId: 's5-2-04',
  },
  's5-2-04': {
    id: 's5-2-04',
    sceneLabel: 'Сцена 5.2',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-cluttered',
    watch: watch1859('18:25', '11:20'),
    sprites: [linXuan('displeased', 'center', true)],
    text: 'Прямо под локтем приткнулась щербатая железная кружка с давно остывшим, подёрнутым тёмной плёнкой чаем. От одного его вида на языке неприятно горчило.',
    nextStepId: 's5-2-05',
  },
  's5-2-05': {
    id: 's5-2-05',
    sceneLabel: 'Сцена 5.2',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-cluttered',
    watch: watch1859('18:25', '11:20'),
    sprites: [linXuan('displeased', 'center', true)],
    text: 'Чэн Сяоши переступил с ноги на ногу, потянулся было размять плечи, которые свело немного от перспективы поработать руками, — и глухо крякнул, тут же хватаясь лапой за поясницу.',
    nextStepId: 's5-2-06',
  },
  's5-2-06': {
    id: 's5-2-06',
    sceneLabel: 'Сцена 5.2',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-cluttered',
    watch: watch1859('18:25', '11:20'),
    sprites: [linXuan('displeased', 'center', true)],
    speaker: 'Чэн Сяоши',
    text: 'Ай.. Да сколько он тут просидел, не вставая?!',
    nextStepId: 's5-2-07',
  },
  's5-2-07': {
    id: 's5-2-07',
    sceneLabel: 'Сцена 5.2',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-cluttered',
    watch: watch1859('18:25', '11:20'),
    sprites: [linXuan('displeased', 'center', true)],
    speaker: 'Чэн Сяоши',
    text: 'Спину ломит так, будто я полдня мешки с песком ворочал..',
    nextStepId: 's5-2-08',
  },
  's5-2-08': {
    id: 's5-2-08',
    sceneLabel: 'Сцена 5.2',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: watch1859('18:25', '11:20'),
    sprites: [
      luGuang('neutral', 'обычный', 'left', false),
      linWei('thoughtful', 'задумчивый', 'right', true),
    ],
    text: 'По ту сторону прилавка Лин Вэй невольно замолчал, замерев над раскрытым дневником. Ещё минуту назад он глядел на все эти столбцы поправок лишь как на любопытную задачку из прошлого — сухие цифры, знакомые формулы, досадная погрешность в две угловые секунды, которые решались буквально добавлением новой переменной..',
    nextStepId: 's5-2-09',
  },
  's5-2-09': {
    id: 's5-2-09',
    sceneLabel: 'Сцена 5.2',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: watch1859('18:25', '11:20'),
    sprites: [
      luGuang('neutral', 'обычный', 'left', false),
      linWei('thoughtful', 'задумчивый', 'right', true),
    ],
    text: 'Но теперь, глядя на заваленный верстак чужими глазами, кот впервые ощутил эту разницу. Острую, неприятную, стыдливую даже.',
    nextStepId: 's5-2-10',
  },
  's5-2-10': {
    id: 's5-2-10',
    sceneLabel: 'Сцена 5.2',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: watch1859('18:25', '11:20'),
    sprites: [
      luGuang('neutral', 'обычный', 'left', false),
      linWei('thoughtful', 'задумчивый', 'right', true),
    ],
    text: 'Его собственная курсовая по звёздной эволюции писалась в тёплой, протопленной гостиной, на мягком диване, с какао да под ярким светом от экрана ноутбука, который сам строит графики за долю секунды.',
    nextStepId: 's5-2-11',
  },
  's5-2-11': {
    id: 's5-2-11',
    sceneLabel: 'Сцена 5.2',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: watch1859('18:25', '11:20'),
    sprites: [
      luGuang('neutral', 'обычный', 'left', false),
      linWei('thoughtful', 'задумчивый', 'right', true),
    ],
    text: 'И вот это — холодная мансарда, ноющая от усталости спина, потому что из сидений был только плохо сколоченный стул, мёрзнущие пальцы да едкая гарь реактивов, которая наверняка в будущем скажется на здоровье.',
    nextStepId: 's5-2-12',
  },
  's5-2-12': {
    id: 's5-2-12',
    sceneLabel: 'Сцена 5.2',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: watch1859('18:25', '11:20'),
    sprites: [
      luGuang('neutral', 'обычный', 'left', false),
      linWei('thoughtful', 'задумчивый', 'right', true),
    ],
    text: 'Эпоха, когда сама астрофизика только делала первые, неуверенные шаги вслепую, а каждую точку на небе приходилось выцарапывать у темноты голыми лапами.',
    nextStepId: 's5-2-13',
  },
  's5-2-13': {
    id: 's5-2-13',
    sceneLabel: 'Сцена 5.2',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: watch1859('18:25', '11:20'),
    sprites: [
      luGuang('neutral', 'обычный', 'left', false),
      linWei('thoughtful', 'задумчивый', 'right', true),
    ],
    text: 'Мысль уколола застрявшим в горле кашлем от одного представления о том, что потенциально и ему самому бы пришлось так жить.',
    nextStepId: 's5-2-14',
  },
  's5-2-14': {
    id: 's5-2-14',
    sceneLabel: 'Сцена 5.2',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: watch1859('18:25', '11:20'),
    sprites: [
      luGuang('neutral', 'обычный', 'left', false),
      linWei('thoughtful', 'задумчивый', 'right', true),
    ],
    speaker: 'Лин Вэй',
    italic: true,
    text: 'А я ещё жаловался на четыре дня в четырёх стенах..',
    nextStepId: 's5-2-15',
  },
  's5-2-15': {
    id: 's5-2-15',
    sceneLabel: 'Сцена 5.2',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-cluttered',
    watch: watch1859('18:25', '11:20'),
    sprites: [linXuan('thoughtful', 'center', true)],
    speaker: 'Чэн Сяоши',
    text: 'Странно еще так.. Вокруг тишина. Ни шагов, ни голосов, ни даже посуды не слышно снизу.',
    nextStepId: 's5-2-16',
  },
  's5-2-16': {
    id: 's5-2-16',
    sceneLabel: 'Сцена 5.2',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-cluttered',
    watch: watch1859('18:25', '11:20'),
    sprites: [linXuan('thoughtful', 'center', true)],
    speaker: 'Чэн Сяоши',
    text: 'Он тут один, что ли, живёт? Тогда вообще кто-то один жил, а, Лу Гуан?',
    nextStepId: 's5-2-17',
  },
  's5-2-17': {
    id: 's5-2-17',
    sceneLabel: 'Сцена 5.2',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: watch1859('18:25', '11:20'),
    sprites: [
      luGuang('neutral', 'обычный', 'left', true),
      linWei('neutral', 'обычный', 'right', false),
    ],
    text: 'Лу Гуан едва заметно покачал головой. В его видении на этот счёт тоже висели знаки вопроса.',
    nextStepId: 's5-2-18',
  },
  's5-2-18': {
    id: 's5-2-18',
    sceneLabel: 'Сцена 5.2',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: watch1859('18:25', '11:20'),
    sprites: [
      luGuang('neutral', 'обычный', 'left', true),
      linWei('neutral', 'обычный', 'right', false),
    ],
    speaker: 'Лу Гуан',
    text: 'Не отвлекайся на постороннее.',
    nextStepId: 's5-2-19',
  },
  's5-2-19': {
    id: 's5-2-19',
    sceneLabel: 'Сцена 5.2',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: watch1859('18:25', '11:20'),
    sprites: [
      luGuang('neutral', 'обычный', 'left', false),
      linWei('neutral', 'обычный', 'right', true),
    ],
    text: 'Лин Вэй моргнул, прогоняя невольный холодок от этого вопроса, и вновь опустил взгляд на убористые строки. Сейчас гадать о тишине было и правда некогда. В этом белый кот был прав.',
    nextStepId: 's5-2-20',
  },
  's5-2-20': {
    id: 's5-2-20',
    sceneLabel: 'Сцена 5.2',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: watch1859('18:25', '11:20'),
    sprites: [
      luGuang('neutral', 'обычный', 'left', false),
      linWei('neutral', 'обычный', 'right', true),
    ],
    speaker: 'Лин Вэй',
    text: 'Мы ни одну шкалу нормально не выставим, а если мелкая линза укатится под черновики, вообще не найдём. Для начала нужно хотя бы сдвинуть все, что нам не понадобится, в сторону.',
    nextStepId: 's5-2-21',
  },
  's5-2-21': {
    id: 's5-2-21',
    sceneLabel: 'Сцена 5.2',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: watch1859('18:25', '11:20'),
    sprites: [linWei('thoughtful', 'задумчивый', 'center', true)],
    speaker: 'Лин Вэй',
    text: 'Вон те бумаги и.. старые тряпки. Этого должно быть достаточно.',
    nextStepId: 's5-2-22',
  },
  's5-2-22': {
    id: 's5-2-22',
    sceneLabel: 'Сцена 5.2',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: watch1859('18:25', '11:20'),
    sprites: [linWei('thoughtful', 'задумчивый', 'center', true)],
    speaker: 'Лин Вэй',
    text: 'Только после этого сними кожух с оптического узла. Посмотрим, на чем остановилась настройка..',
    nextStepId: 's5-2-23',
  },
  's5-2-23': {
    id: 's5-2-23',
    sceneLabel: 'Сцена 5.2',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-cluttered',
    watch: watch1859('18:40', '11:05'),
    sprites: [linXuan('displeased', 'center', true)],
    speaker: 'Чэн Сяоши',
    text: 'Уборка.. Прекрасно, именно об этом я и мечтал всю жизнь. Ладно, ладно, если для дела нужно..',
    nextStepId: 's5-2-action',
  },
  's5-2-action': {
    id: 's5-2-action',
    sceneLabel: 'Сцена 5.2 · Действие',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-cluttered',
    watch: watch1859('18:40', '11:05'),
    sprites: [],
    hideDialogue: true,
    interactive: 'hold-clear-workbench',
    text: '',
  },

  // =========================================================================
  // СЦЕНА 5.3 — Калибровка нониуса #3А (−30 мин → 10:35)
  // =========================================================================
  's5-3-01': {
    id: 's5-3-01',
    sceneLabel: 'Сцена 5.3',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-clean',
    watch: watch1859('18:40', '11:05'),
    sprites: [linXuan('thoughtful', 'center', true)],
    text: 'Стоило лишним бумагам, склянкам да замасленной ветоши отползти к краям верстака, как в центре столешницы наконец показалось свободное, потемневшее от лет дерево. Стянул Чэн Сяоши с оптического узла жёсткий кожаный кожух, отбросил его в сторону — и в тусклом, янтарно-маслянистом свете лампы блеснула холодная латунь.',
    nextStepId: 's5-3-03',
  },
  's5-3-03': {
    id: 's5-3-03',
    sceneLabel: 'Сцена 5.3',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-clean',
    watch: watch1859('18:40', '11:05'),
    sprites: [linXuan('thoughtful', 'center', true)],
    text: 'На массивном кольце тянулись тончайшие, едва различимые риски шкалы, а сбоку торчал небольшой ребристый винт нониуса. Кот склонился ниже, щурясь до рези в глазах, и недоверчиво ткнул когтем в ледяной металл.',
    nextStepId: 's5-3-04',
  },
  's5-3-04': {
    id: 's5-3-04',
    sceneLabel: 'Сцена 5.3',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-clean',
    watch: watch1859('18:40', '11:05'),
    sprites: [linXuan('thoughtful', 'center', true)],
    speaker: 'Чэн Сяоши',
    text: 'Ну вот, расчистил. И кожух снял. Тут какая-то латунная линейка с засечками мельче, чем нос у комара..',
    nextStepId: 's5-3-05',
  },
  's5-3-05': {
    id: 's5-3-05',
    sceneLabel: 'Сцена 5.3',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-clean',
    watch: watch1859('18:40', '11:05'),
    sprites: [linXuan('thoughtful', 'center', true)],
    speaker: 'Чэн Сяоши',
    text: 'Мне точно не нужна лупа, чтобы это крутить? Или что там еще обычно используют?',
    nextStepId: 's5-3-06',
  },
  's5-3-06': {
    id: 's5-3-06',
    sceneLabel: 'Сцена 5.3',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: watch1859('18:40', '11:05'),
    sprites: [linWei('idea', 'поймавший идею', 'center', true)],
    text: 'Лин Вэй едва заметно усмехнулся. Всколыхнул разум азарт, который возникал сам собой, стоило прикоснуться, умом или же руками, к загадке и она сама, под кропотливым трудом, начинала поддаваться. Пальцы его пробежали по строчкам дневника, выцепляя из текста нужные цифры.',
    nextStepId: 's5-3-07',
  },
  's5-3-07': {
    id: 's5-3-07',
    sceneLabel: 'Сцена 5.3',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: watch1859('18:40', '11:05'),
    sprites: [linWei('idea', 'поймавший идею', 'center', true)],
    speaker: 'Лин Вэй',
    text: 'Не нужна, справишься и так. Это нониус — шкала склонения. Сейчас она явно сбита после прошлых сборок, так что первым делом выставим точный угол по записанным расчётам.',
    nextStepId: 's5-3-08',
  },
  's5-3-08': {
    id: 's5-3-08',
    sceneLabel: 'Сцена 5.3',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: watch1859('18:40', '11:05'),
    sprites: [linWei('idea', 'поймавший идею', 'center', true)],
    text: 'Он чуть подался вперёд над раскрытым дневником, сверяя в уме поправку на ноябрьскую рефракцию.',
    nextStepId: 's5-3-09',
  },
  's5-3-09': {
    id: 's5-3-09',
    sceneLabel: 'Сцена 5.3',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: watch1859('18:40', '11:05'),
    sprites: [linWei('idea', 'поймавший идею', 'center', true)],
    speaker: 'Лин Вэй',
    text: 'Запоминай, а лучше — просто крути винт, пока риски не сойдутся. Базовый угол склонения — 42 градуса и тридцать минут. Прибавляем поправку на рефракцию — ещё 2 градуса пятнадцать минут.',
    nextStepId: 's5-3-10',
  },
  's5-3-10': {
    id: 's5-3-10',
    sceneLabel: 'Сцена 5.3',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: watch1859('18:40', '11:05'),
    sprites: [linWei('idea', 'поймавший идею', 'center', true)],
    speaker: 'Лин Вэй',
    text: 'Итого тебе нужно вывести шкалу ровно на 44 градуса и сорок пять минут.',
    nextStepId: 's5-3-11',
  },
  's5-3-11': {
    id: 's5-3-11',
    sceneLabel: 'Сцена 5.3',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-clean',
    watch: watch1859('18:40', '11:05'),
    sprites: [linXuan('displeased', 'center', true)],
    speaker: 'Чэн Сяоши',
    text: 'Сорок четыре.. сорок пять.. Как сложно!',
    nextStepId: 's5-3-12',
  },
  's5-3-12': {
    id: 's5-3-12',
    sceneLabel: 'Сцена 5.3',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-clean',
    watch: watch1859('18:40', '11:05'),
    sprites: [linXuan('displeased', 'center', true)],
    text: 'Пробурчал Сяоши, перехватывая тугую от мороза латунную головку винта пальцами, которые так и норовили соскользнуть с непривычки.',
    nextStepId: 's5-3-13',
  },
  's5-3-13': {
    id: 's5-3-13',
    sceneLabel: 'Сцена 5.3',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-clean',
    watch: watch1859('18:40', '11:05'),
    sprites: [linXuan('displeased', 'center', true)],
    speaker: 'Чэн Сяоши',
    text: 'Профессор, ты же обещал без высшей математики! Только если я сейчас промахнусь, чур не ворчать, что я все испортил! Опять!',
    nextStepId: 's5-3-minigame',
  },
  's5-3-minigame': {
    id: 's5-3-minigame',
    sceneLabel: 'Сцена 5.3 · Нониус #3А',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-clean',
    watch: watch1859('18:40', '11:05'),
    sprites: [],
    hideDialogue: true,
    interactive: 'minigame-vernier',
    text: '',
  },
  's5-3-02': {
    id: 's5-3-02',
    sceneLabel: 'Сцена 5.3',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-clean',
    watch: watch1859('18:40', '11:05'),
    sprites: [linXuan('thoughtful', 'center', true)],
    text: 'Под онемевшими пальцами наконец прозвучал щелчок. Стопор мягко встал в паз, намертво фиксируя латунное кольцо. Чэн Сяоши отнял лапы от металла, с облегчением выдохнул облачко пара и гордо выпрямился.',
    nextStepId: 's5-3-14',
  },
  's5-3-14': {
    id: 's5-3-14',
    sceneLabel: 'Сцена 5.3',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-clean',
    watch: watch1859('18:40', '11:05'),
    sprites: [linXuan('thoughtful', 'center', true)],
    speaker: 'Чэн Сяоши',
    text: 'Есть! Щёлкнуло! Ровно сорок четыре сорок пять, миллиметр в миллиметр!',
    nextStepId: 's5-3-15',
  },
  's5-3-15': {
    id: 's5-3-15',
    sceneLabel: 'Сцена 5.3',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-clean',
    watch: watch1859('18:40', '11:05'),
    sprites: [linXuan('thoughtful', 'center', true)],
    speaker: 'Чэн Сяоши',
    text: 'Ну что, всё, открываем окно и любуемся на звёзды?',
    nextStepId: 's5-3-16',
  },
  's5-3-16': {
    id: 's5-3-16',
    sceneLabel: 'Сцена 5.3',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: watch1859('18:40', '11:05'),
    sprites: [linWei('thoughtful', 'задумчивый', 'center', true)],
    text: 'Лин Вэй же не торопился радоваться. Перевернув край листа, он прищурился на аккуратный чертёж оптического узла на соседней странице. Тонкие стрелки, подписанные римскими цифрами, и мелкую приписку на полях. Уши кота чуть дёрнулись.',
    nextStepId: 's5-3-17',
  },
  's5-3-17': {
    id: 's5-3-17',
    sceneLabel: 'Сцена 5.3',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: watch1859('18:40', '11:05'),
    sprites: [linWei('thoughtful', 'задумчивый', 'center', true)],
    speaker: 'Лин Вэй',
    text: 'Погоди с окном. Есть еще кое-что..',
    nextStepId: 's5-3-18',
  },
  's5-3-18': {
    id: 's5-3-18',
    sceneLabel: 'Сцена 5.3',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: watch1859('18:40', '11:05'),
    sprites: [linWei('thoughtful', 'задумчивый', 'center', true)],
    text: 'Взгляд его ещё раз пробежал по схеме, сверяя порядок линз.',
    nextStepId: 's5-3-19',
  },
  's5-3-19': {
    id: 's5-3-19',
    sceneLabel: 'Сцена 5.3',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: watch1859('18:40', '11:05'),
    sprites: [linWei('thoughtful', 'задумчивый', 'center', true)],
    speaker: 'Лин Вэй',
    text: 'Шкалу-то мы выставили, только на чертеже указано, что перед выносом нужно заново собрать подвижные призмы в латунной обойме. Сейчас в кассете они перемешаны в случайном порядке..',
    nextStepId: 's5-3-20',
  },
  's5-3-20': {
    id: 's5-3-20',
    sceneLabel: 'Сцена 5.3',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: watch1859('18:40', '11:05'),
    sprites: [linWei('thoughtful', 'задумчивый', 'center', true)],
    speaker: 'Лин Вэй',
    text: 'Если не выстроить их в строгом порядке, свет рассеется. Вместо звёзд в окуляре будет в лучшем случае просто темно.',
    nextStepId: 's5-3-21',
  },
  's5-3-21': {
    id: 's5-3-21',
    sceneLabel: 'Сцена 5.3',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-clean',
    watch: watch1859('18:40', '11:05'),
    sprites: [linXuan('displeased', 'center', true)],
    text: 'На том конце канала раздался протяжный, искренне страдальческий стон.',
    nextStepId: 's5-3-22',
  },
  's5-3-22': {
    id: 's5-3-22',
    sceneLabel: 'Сцена 5.3',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-clean',
    watch: watch1859('18:40', '11:05'),
    sprites: [linXuan('displeased', 'center', true)],
    speaker: 'Чэн Сяоши',
    text: 'Да вы издеваетесь!.. То уборка, то линейки с минутами, теперь ещё и стекляшки какие-то собирать!',
    nextStepId: 's5-3-23',
  },
  's5-3-23': {
    id: 's5-3-23',
    sceneLabel: 'Сцена 5.3',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-clean',
    watch: watch1859('18:40', '11:05'),
    sprites: [linXuan('displeased', 'center', true)],
    speaker: 'Чэн Сяоши',
    text: 'В девятнадцатом веке вообще знали слово “автофокус”?! Или тут всё надо собирать, как конструктор для мазохистов по типу сборки мебели?..',
    nextStepId: 's5-3-24',
  },
  's5-3-24': {
    id: 's5-3-24',
    sceneLabel: 'Сцена 5.3',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-clean',
    watch: watch1859('19:10', '10:35'),
    sprites: [linXuan('displeased', 'center', true)],
    text: 'Сяоши тяжело вздохнул, но всё же потянулся к снятой латунной кассете у края верстака. Бурчать не переставал, но делал.',
    nextStepId: 's5-4-01',
  },

  // =========================================================================
  // СЦЕНА 5.4 — Пятнашки 3×3 «Оптический уловитель» #3Б (−25 мин → 10:10)
  // =========================================================================
  's5-4-01': {
    id: 's5-4-01',
    sceneLabel: 'Сцена 5.4',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-clean',
    watch: watch1859('19:10', '10:35'),
    sprites: [linXuan('displeased', 'center', true)],
    text: 'Опустилась на расчищенную середину верстака тяжёлая латунная кассета, глухо звякнуло в ней стекло. Подцепил Чэн Сяоши когтем тугую защёлку, откинул металлическую крышку. В тусклом, янтарно-маслянистом свете лампы мягко блеснули грани толстого, чуть зеленоватого стекла.',
    nextStepId: 's5-4-03',
  },
  's5-4-03': {
    id: 's5-4-03',
    sceneLabel: 'Сцена 5.4',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-clean',
    watch: watch1859('19:10', '10:35'),
    sprites: [linXuan('displeased', 'center', true)],
    text: 'Внутри квадратной обоймы, разделённой тонкими перегородками, покоились восемь призменных плиток и один пустой паз — только сдвинуты они были вразнобой, точно кто-то впопыхах перетасовал их и так и бросил. По углам каждого стёклышка тянулась тонкая, едва заметная гравировка римскими цифрами.',
    nextStepId: 's5-4-04',
  },
  's5-4-04': {
    id: 's5-4-04',
    sceneLabel: 'Сцена 5.4',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-clean',
    watch: watch1859('19:10', '10:35'),
    sprites: [linXuan('thoughtful', 'center', true)],
    text: 'Наклонился Чэн Сяоши ниже, вглядываясь в перепутанные линии, и недоверчиво хмыкнул. Почесал затылок лапой.',
    nextStepId: 's5-4-05',
  },
  's5-4-05': {
    id: 's5-4-05',
    sceneLabel: 'Сцена 5.4',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-clean',
    watch: watch1859('19:10', '10:35'),
    sprites: [linXuan('thoughtful', 'center', true)],
    speaker: 'Чэн Сяоши',
    text: 'Погоди-ка.. Да это же натуральные пятнашки! Только вместо костяшек — стекло.',
    nextStepId: 's5-4-06',
  },
  's5-4-06': {
    id: 's5-4-06',
    sceneLabel: 'Сцена 5.4',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-clean',
    watch: watch1859('19:10', '10:35'),
    sprites: [linXuan('thoughtful', 'center', true)],
    text: 'Он осторожно тронул кончиком испачканного в чернилах пальца край одной плитки — та с тихим, стеклянным шорохом скользнула по латунному пазу на свободное место.',
    nextStepId: 's5-4-07',
  },
  's5-4-07': {
    id: 's5-4-07',
    sceneLabel: 'Сцена 5.4',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-clean',
    watch: watch1859('19:10', '10:35'),
    sprites: [linXuan('displeased', 'center', true)],
    speaker: 'Чэн Сяоши',
    text: 'Тц, не люблю эту игру. Сложная просто потому что такой решила быть!',
    nextStepId: 's5-4-08',
  },
  's5-4-08': {
    id: 's5-4-08',
    sceneLabel: 'Сцена 5.4',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-clean',
    watch: watch1859('19:10', '10:35'),
    sprites: [linXuan('displeased', 'center', true)],
    speaker: 'Чэн Сяоши',
    text: 'И как мне их расставлять? По римским или по закорючкам на стеклышках?',
    nextStepId: 's5-4-09',
  },
  's5-4-09': {
    id: 's5-4-09',
    sceneLabel: 'Сцена 5.4',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: watch1859('19:10', '10:35'),
    sprites: [linWei('idea', 'поймавший идею', 'center', true)],
    text: 'Лин Вэй вновь вчитался в строки дневника. В этой головоломке, к счастью, не было ничего сложного. Обычные пятнашки, современные, и то были сложнее в разы того, что предстояло выполнить.',
    nextStepId: 's5-4-10',
  },
  's5-4-10': {
    id: 's5-4-10',
    sceneLabel: 'Сцена 5.4',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: watch1859('19:10', '10:35'),
    sprites: [linWei('idea', 'поймавший идею', 'center', true)],
    speaker: 'Лин Вэй',
    text: 'И по тому, и по другому — они совпадают. Раз ворчишь на сложность, то как играть знаешь..',
    nextStepId: 's5-4-11',
  },
  's5-4-11': {
    id: 's5-4-11',
    sceneLabel: 'Сцена 5.4',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: watch1859('19:10', '10:35'),
    sprites: [linWei('thoughtful', 'задумчивый', 'center', true)],
    speaker: 'Лин Вэй',
    text: 'Главное — не дёргай их наверх, сдвигай плавно по пазам. Вряд ли мы найдем запасные, чтобы заменить треснувшее..',
    nextStepId: 's5-4-12',
  },
  's5-4-12': {
    id: 's5-4-12',
    sceneLabel: 'Сцена 5.4',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-clean',
    watch: watch1859('19:10', '10:35'),
    sprites: [linXuan('displeased', 'center', true)],
    speaker: 'Чэн Сяоши',
    text: 'Лу Гуан, когда мы отсюда выберемся, ты мне должен горячую лапшу. Две порции!',
    nextStepId: 's5-4-minigame',
  },
  's5-4-minigame': {
    id: 's5-4-minigame',
    sceneLabel: 'Сцена 5.4 · Призмы #3Б',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-clean',
    watch: watch1859('19:10', '10:35'),
    sprites: [],
    hideDialogue: true,
    interactive: 'minigame-prism',
    text: '',
  },
  's5-4-02': {
    id: 's5-4-02',
    sceneLabel: 'Сцена 5.4',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-clean',
    watch: watch1859('19:10', '10:35'),
    sprites: [linXuan('inspired', 'center', true)],
    text: 'Последний стеклянный модуль скользнул в свой паз. Тончайшие линии гравировки на стекле блеснули под дрогнувшим светом настольной лампы, будто в подтверждение, что все сделано как надо.',
    nextStepId: 's5-4-13',
  },
  's5-4-13': {
    id: 's5-4-13',
    sceneLabel: 'Сцена 5.4',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-clean',
    watch: watch1859('19:10', '10:35'),
    sprites: [linXuan('inspired', 'center', true)],
    speaker: 'Чэн Сяоши',
    text: 'Ого.. А это даже красиво!',
    nextStepId: 's5-4-14',
  },
  's5-4-14': {
    id: 's5-4-14',
    sceneLabel: 'Сцена 5.4',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-clean',
    watch: watch1859('19:10', '10:35'),
    sprites: [linXuan('inspired', 'center', true)],
    text: 'Довольно выдохнув, Чэн Сяоши захлопнул латунную крышку кассеты и приподнял её над верстаком, чтобы вернуть на место. Но стоило ему чуть наклонить ладонь, как внутри что-то неприятно звякнуло — гляди и стеклышки повыпадают наружу, стоит качнуть сильнее, — а сама крышка ощутимо сдвинулась под пальцами. Кот торопливо зажал кассету обеими руками.',
    nextStepId: 's5-4-15',
  },
  's5-4-15': {
    id: 's5-4-15',
    sceneLabel: 'Сцена 5.4',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-clean',
    watch: watch1859('19:10', '10:35'),
    sprites: [linXuan('displeased', 'center', true)],
    speaker: 'Чэн Сяоши',
    text: 'Эй.. А чего она болтается-то? Я же вроде всё ровно сложил!',
    nextStepId: 's5-4-16',
  },
  's5-4-16': {
    id: 's5-4-16',
    sceneLabel: 'Сцена 5.4',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: watch1859('19:10', '10:35'),
    sprites: [linWei('thoughtful', 'задумчивый', 'center', true)],
    speaker: 'Лин Вэй',
    text: 'Не переворачивай её пока! Там сбоку прижимной винт должен быть, судя по чертежу.',
    nextStepId: 's5-4-17',
  },
  's5-4-17': {
    id: 's5-4-17',
    sceneLabel: 'Сцена 5.4',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-clean',
    watch: watch1859('19:10', '10:35'),
    sprites: [linXuan('thoughtful', 'center', true)],
    text: 'Осторожно вернул Чэн Сяоши кассету обратно на дерево, нашаривая на её боку массивную, покрытую тёмным налётом головку прижимного винта.',
    nextStepId: 's5-4-18',
  },
  's5-4-18': {
    id: 's5-4-18',
    sceneLabel: 'Сцена 5.4',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-clean',
    watch: watch1859('19:10', '10:35'),
    sprites: [linXuan('thoughtful', 'center', true)],
    speaker: 'Чэн Сяоши',
    text: 'Нашёл.. Его по часовой крутить, как все нормальные люди?',
    nextStepId: 's5-4-19',
  },
  's5-4-19': {
    id: 's5-4-19',
    sceneLabel: 'Сцена 5.4',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-clean',
    watch: watch1859('19:10', '10:35'),
    sprites: [linXuan('thoughtful', 'center', true)],
    speaker: 'Чэн Сяоши',
    text: 'Или тут тоже подвох какой-нибудь? Решить сканворд, чтобы он сам закрутился?',
    nextStepId: 's5-4-20',
  },
  's5-4-20': {
    id: 's5-4-20',
    sceneLabel: 'Сцена 5.4',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-clean',
    watch: watch1859('19:35', '10:10'),
    sprites: [linXuan('thoughtful', 'center', true)],
    text: 'К счастью, его нужно было просто закрутить отверткой, которая как нельзя кстати лежала на том же столе.',
    nextStepId: 's5-5-01',
  },

  // =========================================================================
  // СЦЕНА 5.5 — Закручивание винта по кругу #3В (−15 мин → 09:55)
  // =========================================================================
  's5-5-01': {
    id: 's5-5-01',
    sceneLabel: 'Сцена 5.5',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-clean',
    watch: watch1859('19:35', '10:10'),
    sprites: [linXuan('neutral', 'center', true)],
    text: 'Подхватил Чэн Сяоши с верстака старую отвёртку с обтёртой деревянной рукоятью, покрепче прижал латунную кассету свободной лапой к столу, прищурился, чтобы крышка легла вровень, не перекашивалась. Жало отвертки уперлось в торец винта.',
    nextStepId: 's5-5-04',
  },
  's5-5-04': {
    id: 's5-5-04',
    sceneLabel: 'Сцена 5.5',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-clean',
    watch: watch1859('19:35', '10:10'),
    sprites: [linXuan('neutral', 'center', true)],
    text: 'Потянул по часовой — да только металл едва шевельнулся, отозвавшись протяжным скрипом. Старая смазка на резьбе загустела от ноябрьской стужи, схватившись вязкой, почти смоляной коркой, не давая винту ни выйти из паза, ни войти в него глубже.',
    nextStepId: 's5-5-05',
  },
  's5-5-05': {
    id: 's5-5-05',
    sceneLabel: 'Сцена 5.5',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-clean',
    watch: watch1859('19:35', '10:10'),
    sprites: [linXuan('neutral', 'center', true)],
    speaker: 'Чэн Сяоши',
    text: 'Ух ты ж..',
    nextStepId: 's5-5-06',
  },
  's5-5-06': {
    id: 's5-5-06',
    sceneLabel: 'Сцена 5.5',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-clean',
    watch: watch1859('19:35', '10:10'),
    sprites: [linXuan('neutral', 'center', true)],
    text: 'Выдохнул Чэн Сяоши сквозь зубы, перехватывая рукоять поудобнее и плотнее вжимая кассету в доски верстака, чтобы ненароком не соскользнула отвертка прочь — или по ладони собственной, или, не дай звезды, по самой кассете.',
    nextStepId: 's5-5-03',
  },
  's5-5-03': {
    id: 's5-5-03',
    sceneLabel: 'Сцена 5.5',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-clean',
    watch: watch1859('19:35', '10:10'),
    sprites: [linXuan('neutral', 'center', true)],
    speaker: 'Чэн Сяоши',
    text: 'Ничего-ничего, сейчас мы тебя докрутим, винтик!',
    nextStepId: 's5-5-minigame',
  },
  's5-5-minigame': {
    id: 's5-5-minigame',
    sceneLabel: 'Сцена 5.5 · Винт #3В',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-clean',
    watch: watch1859('19:35', '10:10'),
    sprites: [],
    hideDialogue: true,
    interactive: 'minigame-screw',
    text: '',
  },
  's5-5-02': {
    id: 's5-5-02',
    sceneLabel: 'Сцена 5.5',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-clean',
    watch: watch1859('19:35', '10:10'),
    sprites: [linXuan('inspired', 'center', true)],
    text: 'Пошёл винт сначала рывками, с тягучим металлическим скрежетом, но на третьем обороте наконец сдался — вжался в гнездо плотно, до самого упора. Осторожно приподнял Чэн Сяоши кассету, едва заметно качнул её в ладони — не звенели больше стеклышки, не ползла крышка в бок.',
    nextStepId: 's5-5-07',
  },
  's5-5-07': {
    id: 's5-5-07',
    sceneLabel: 'Сцена 5.5',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-clean',
    watch: watch1859('19:35', '10:10'),
    sprites: [linXuan('inspired', 'center', true)],
    speaker: 'Чэн Сяоши',
    text: 'О! Сидит как влитая!',
    nextStepId: 's5-5-08',
  },
  's5-5-08': {
    id: 's5-5-08',
    sceneLabel: 'Сцена 5.5',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-closed',
    watch: watch1859('19:35', '10:10'),
    sprites: [linXuan('inspired', 'center', true)],
    text: 'Отложив отвёртку на край стола, он шагнул обратно к громоздкому латунному прибору у окна и бережно, почти с гордостью вдвинул собранную кассету на её законное место. Защёлкнулись фиксаторы, тускло блеснула начищенная когда-то латунь в неровном свете масляной лампы — прибор наконец стоял в полной боевой готовности ловить в ночной мгле сияние всех звезд мира.',
    nextStepId: 's5-5-09',
  },
  's5-5-09': {
    id: 's5-5-09',
    sceneLabel: 'Сцена 5.5',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-closed',
    watch: watch1859('19:35', '10:10'),
    sprites: [linXuan('inspired', 'center', true)],
    text: 'Чэн Сяоши вытер взмокший даже на морозе лоб тыльной стороной лапы, довольно выдохнул в стылый воздух облачко пара.. и вдруг замер на полувдохе.',
    nextStepId: 's5-5-10',
  },
  's5-5-10': {
    id: 's5-5-10',
    sceneLabel: 'Сцена 5.5',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-closed',
    watch: watch1859('19:35', '10:10'),
    sprites: [linXuan('neutral', 'center', true)],
    text: 'Пёс в чужом теле опустил взгляд на собственные пальцы, медленно сжал и разжал ладонь, прислушиваясь к себе с нескрываемым удивлением.',
    nextStepId: 's5-5-11',
  },
  's5-5-11': {
    id: 's5-5-11',
    sceneLabel: 'Сцена 5.5',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-closed',
    watch: watch1859('19:35', '10:10'),
    sprites: [linXuan('neutral', 'center', true)],
    speaker: 'Чэн Сяоши',
    text: 'Погоди-ка.. Эй, Лу Гуан!',
    nextStepId: 's5-5-12',
  },
  's5-5-12': {
    id: 's5-5-12',
    sceneLabel: 'Сцена 5.5',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-closed',
    watch: watch1859('19:35', '10:10'),
    sprites: [linXuan('neutral', 'center', true)],
    text: 'То самое противное, колючее чувство, которое с первой минуты клокотало внутри и норовило вышвырнуть его вон из этого времени, точно чужое тело противилось каждому движению иного разума, куда-то исчезло. Бесследно. Больше не сводило виски, не дёргало за шкирку судорогой.',
    nextStepId: 's5-5-13',
  },
  's5-5-13': {
    id: 's5-5-13',
    sceneLabel: 'Сцена 5.5',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-closed',
    watch: watch1859('19:35', '10:10'),
    sprites: [linXuan('neutral', 'center', true)],
    speaker: 'Чэн Сяоши',
    text: 'Тело меня больше не отторгает! Серьезно, как будто бы мы наконец-то договорились, что пока что я в нем хозяин!',
    nextStepId: 's5-5-14',
  },
  's5-5-14': {
    id: 's5-5-14',
    sceneLabel: 'Сцена 5.5',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-closed',
    watch: watch1859('19:35', '10:10'),
    sprites: [linXuan('neutral', 'center', true)],
    text: 'Хотел было Чэн Сяоши хвостом махнуть по привычке, но вышло это скорее злобно в кошачьем теле, чем радостно, посему тут же задумку эту и отпустил.',
    nextStepId: 's5-5-15',
  },
  's5-5-15': {
    id: 's5-5-15',
    sceneLabel: 'Сцена 5.5',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: watch1859('19:35', '10:10'),
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', false),
      linWei('warm-smirk', 'с тёплой усмешкой', 'right', true),
    ],
    text: 'Весь этот час Лин Вэй глядел сквозь чужие глаза на то, как собирается прибор, гордость его предка — винтик за винтиком, риска к риске, стекляшка к стекляшке. Остыло и растаяло в груди его недавнее недоумение, а вместе с ним — и та стыдливая, колкая растерянность.',
    nextStepId: 's5-5-16',
  },
  's5-5-16': {
    id: 's5-5-16',
    sceneLabel: 'Сцена 5.5',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: watch1859('19:35', '10:10'),
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', false),
      linWei('warm-smirk', 'с тёплой усмешкой', 'right', true),
    ],
    text: 'На их место пришло бережное уважение к человеку, чьё имя он ещё вчера знал лишь по обрывку старой подписи. Уголки губ кота дрогнули в мягкой, негромкой усмешке, а пальцы сами собой легли на сухую бумагу свободнее и спокойнее. Будто так и надо было.',
    nextStepId: 's5-5-17',
  },
  's5-5-17': {
    id: 's5-5-17',
    sceneLabel: 'Сцена 5.5',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: watch1859('19:35', '10:10'),
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', false),
      linWei('warm-smirk', 'с тёплой усмешкой', 'right', true),
    ],
    speaker: 'Лин Вэй',
    italic: true,
    text: 'Так вот каким ты был.. Не чудак и не растерявшийся мечтатель. Просто донельзя упрямый..',
    nextStepId: 's5-5-18',
  },
  's5-5-18': {
    id: 's5-5-18',
    sceneLabel: 'Сцена 5.5',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: watch1859('19:35', '10:10'),
    sprites: [luGuang('neutral', 'обычный', 'center', true)],
    text: 'По другую сторону прилавка Лу Гуан чуть приподнял подбородок. Светлые уши его насторожённо шевельнулись, а в спокойных, холодно-голубых глазах на мгновение вспыхнул чистый, ясный отблеск.',
    nextStepId: 's5-5-19',
  },
  's5-5-19': {
    id: 's5-5-19',
    sceneLabel: 'Сцена 5.5',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: watch1859('19:35', '10:10'),
    sprites: [luGuang('neutral', 'обычный', 'center', true)],
    speaker: 'Лу Гуан',
    text: 'Хм, я стал куда больше видеть событий..',
    nextStepId: 's5-5-20',
  },
  's5-5-20': {
    id: 's5-5-20',
    sceneLabel: 'Сцена 5.5',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: watch1859('19:35', '10:10'),
    sprites: [luGuang('neutral', 'обычный', 'center', true)],
    text: 'Произнёс белый кот ровным, чуть потеплевшим от облегчения голосом, глядя прямо на серебряную пластинку в своей ладони.',
    nextStepId: 's5-5-21',
  },
  's5-5-21': {
    id: 's5-5-21',
    sceneLabel: 'Сцена 5.5',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-morning',
    watch: watch1859('19:35', '10:10'),
    sprites: [luGuang('neutral', 'обычный', 'center', true)],
    speaker: 'Лу Гуан',
    text: 'Не всё ещё открыто до конца, но стало куда проще. Можете продолжать.',
    nextStepId: 's5-5-22',
  },
  's5-5-22': {
    id: 's5-5-22',
    sceneLabel: 'Сцена 5.5',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-closed',
    watch: watch1859('19:35', '10:10'),
    sprites: [linXuan('inspired', 'center', true)],
    text: 'Тут же оживился Чэн Сяоши, бодро потирая озябшие ладони и косясь на тёмное слуховое окно, за которым стыла безлунная ноябрьская ночь.',
    nextStepId: 's5-5-23',
  },
  's5-5-23': {
    id: 's5-5-23',
    sceneLabel: 'Сцена 5.5',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-closed',
    watch: watch1859('19:50', '09:55'),
    sprites: [linXuan('inspired', 'center', true)],
    speaker: 'Чэн Сяоши',
    text: 'Отлично! Прибор собран, Лу Гуан наконец хоть что-то видит.. Ну что, открываем створку?',
    nextStepId: 's6-01',
  },

  // =========================================================================
  // СЦЕНА 6 — Ночные пробы на морозе, QTE #4А «Поймать окуляр!» (−3ч 15м → 06:40)
  // =========================================================================
  's6-01': {
    id: 's6-01',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('19:50', '09:55'),
    sprites: [linXuan('thoughtful', 'center', true)],
    text: 'Поддалась старая щеколда на удивление легко после всех пройденных испытаний, и распахнутая створка окна впустила в душную мансарду безжалостный ноябрьский холод. Студёный воздух хлестнул по морде колючей крапивой, мигом выметая остатки тепла, а по деревянному краю рамы, точно живой, тут же проступил тонкий серебристый иней.',
    nextStepId: 's6-02',
  },
  's6-02': {
    id: 's6-02',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('19:50', '09:55'),
    sprites: [linXuan('thoughtful', 'center', true)],
    text: 'Над покатыми крышами распахнулось огромное, бездонно-чёрное безлунное небо — чистое, усыпанное россыпью острых, льдистых огней. Чэн Сяоши даже присвистнул тихонько, щурясь от режущего сквозняка.',
    nextStepId: 's6-03',
  },
  's6-03': {
    id: 's6-03',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('19:50', '09:55'),
    sprites: [linXuan('thoughtful', 'center', true)],
    speaker: 'Чэн Сяоши',
    text: 'Ого.. А небо-то и правда как на ладони. Не то, что в городах сейчас!',
    nextStepId: 's6-05',
  },
  's6-05': {
    id: 's6-05',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('19:50', '09:55'),
    sprites: [linXuan('thoughtful', 'center', true)],
    text: 'Время потекло тягуче, вязко, отмеряя час за часом перестуком ветра по черепице да редким потрескиванием догорающих свечей, когда ветер намеревался заглянуть в комнатушку да потушить единственный источник хоть какого-то света.',
    nextStepId: 's6-06',
  },
  's6-06': {
    id: 's6-06',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('19:50', '09:55'),
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', false),
      linWei('thoughtful', 'задумчивый', 'right', true),
    ],
    text: 'За витринным стеклом фотоателье тем временем успело незаметно выцвести дневное золото. На улицу опустились густые сизые сумерки, один за другим вспыхнули жёлтые фонари, бросая на деревянную стойку длинные вечерние тени. Лин Вэй сидел, не отнимая лап от раскрытой тетради, и с каждым новым часом, прожитым чужими глазами под тем далёким ноябрьским небом, плечи его опускались всё ниже. Вот каково это..',
    nextStepId: 's6-07',
  },
  's6-07': {
    id: 's6-07',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('19:50', '09:55'),
    sprites: [linXuan('displeased', 'center', true)],
    text: 'Одна ночная проба срывалась за другой. Сначала в остывающей латунной трубе заходили невидимые волны тёплого воздуха. Чэн Сяоши припал к окуляру, вглядываясь до рези в глазах, и тут же разочарованно фыркнул, отстраняясь от холодного металла.',
    nextStepId: 's6-08',
  },
  's6-08': {
    id: 's6-08',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('19:50', '09:55'),
    sprites: [linXuan('displeased', 'center', true)],
    speaker: 'Чэн Сяоши',
    text: 'Да что за ерунда.. Звёзды плывут, будто я на них сквозь дно стакана смотрю! Дёргаются и размазываются.',
    nextStepId: 's6-09',
  },
  's6-09': {
    id: 's6-09',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('19:50', '09:55'),
    sprites: [linXuan('displeased', 'center', true)],
    text: 'Спустя час труба вроде бы остыла, но следом взбунтовался часовой привод. Шестерёнки заскрипели натужно, срываясь с ровного хода. Сгустилась пуще прежнего смазка в винтах, делая каждое движение ручки тяжелым трудом.',
    nextStepId: 's6-10',
  },
  's6-10': {
    id: 's6-10',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('19:50', '09:55'),
    sprites: [linXuan('displeased', 'center', true)],
    text: 'Чэн Сяоши со злости выдохнул густое облако пара и зарычал, хоть это и получилось скорее недовольное ворчание, срывающееся с усов чужого тела, перехватывая очередную самодельную пластину за мокрые, обжигающе-холодные края.',
    nextStepId: 's6-11',
  },
  's6-11': {
    id: 's6-11',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('19:50', '09:55'),
    sprites: [linXuan('displeased', 'center', true)],
    speaker: 'Чэн Сяоши',
    text: 'И пластины эти проклятые.. Пока тусклый свет хоть чуть-чуть пропечатается, эта штука на морозе успевает коркой схватиться! Высыхает раньше, чем звёзды след оставят!',
    nextStepId: 's6-12',
  },
  's6-12': {
    id: 's6-12',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('19:50', '09:55'),
    sprites: [linWei('thoughtful', 'задумчивый', 'center', true)],
    speaker: 'Лин Вэй',
    text: 'Коллодий.. Это называется коллодий.',
    nextStepId: 's6-13',
  },
  's6-13': {
    id: 's6-13',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('19:50', '09:55'),
    sprites: [linXuan('displeased', 'center', true)],
    text: 'Голос Чэн Сяоши уже хрипел от усталости, онемевшие пальцы едва слушались, а спина под старым сукном ныла так, словно к ней привязали пудовый камень.',
    nextStepId: 's6-14',
  },
  's6-14': {
    id: 's6-14',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('19:50', '09:55'),
    sprites: [linXuan('displeased', 'center', true)],
    text: 'Он наклонился ниже к открытому узлу, чтобы переставить сменный окуляр, — и замер, с досадой вглядываясь в глубь трубы. По глади посеребрённого зеркала на глазах расползалась мутная, белёсая дымка конденсата.',
    nextStepId: 's6-15',
  },
  's6-15': {
    id: 's6-15',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('19:50', '09:55'),
    sprites: [linXuan('displeased', 'center', true)],
    speaker: 'Чэн Сяоши',
    text: 'О, ну вот ещё.. Запотело!',
    nextStepId: 's6-16',
  },
  's6-16': {
    id: 's6-16',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('19:50', '09:55'),
    sprites: [linXuan('displeased', 'center', true)],
    text: 'Не раздумывая ни секунды, на чистом, привычном рефлексе фотографа, Чэн Сяоши вскинул согнутую руку, собираясь быстрым движением протереть туманное стекло рукавом.',
    nextStepId: 's6-17',
  },
  's6-17': {
    id: 's6-17',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('19:50', '09:55'),
    sprites: [luGuang('worried', 'обеспокоенный', 'center', true)],
    speaker: 'Лу Гуан',
    largeText: true,
    text: 'Не смей!!',
    nextStepId: 's6-18',
  },
  's6-18': {
    id: 's6-18',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('19:50', '09:55'),
    sprites: [luGuang('worried', 'обеспокоенный', 'center', true)],
    text: 'Резкий, хлесткий окрик Лу Гуана грянул прямо внутри головы. Белый кот за прилавком даже подался вперёд, впиваясь побелевшими пальцами в край стола.',
    nextStepId: 's6-19',
  },
  's6-19': {
    id: 's6-19',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('19:50', '09:55'),
    sprites: [luGuang('worried', 'обеспокоенный', 'center', true)],
    speaker: 'Лу Гуан',
    text: 'Убери руку! Поцарапаешь, если протрешь рукавом! Изменишь прошлое!',
    nextStepId: 's6-20',
  },
  's6-20': {
    id: 's6-20',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('19:50', '09:55'),
    sprites: [linXuan('scared', 'center', true)],
    text: 'От внезапного, громового рявканья прямо в висках Чэн Сяоши дёрнулся всем телом, точно ошпаренный. Рукав замер в волоске от зеркала, но закоченевшие пальцы второй лапы предательски разжались.',
    nextStepId: 's6-21',
  },
  's6-21': {
    id: 's6-21',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('19:50', '09:55'),
    sprites: [linXuan('scared', 'center', true)],
    text: 'Тяжёлый сменный окуляр в латунной оправе выскользнул из ладони, блеснул в свете лампы и стремительно полетел вниз, прямо к дощатому полу!',
    nextStepId: 's6-22',
  },
  's6-22': {
    id: 's6-22',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('19:50', '09:55'),
    sprites: [linXuan('scared', 'center', true)],
    speaker: 'Чэн Сяоши',
    largeText: true,
    text: 'Черт!!',
    nextStepId: 's6-qte',
  },
  's6-qte': {
    id: 's6-qte',
    sceneLabel: 'Сцена 6 · QTE #4А',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('19:50', '09:55'),
    sprites: [],
    hideDialogue: true,
    interactive: 'qte-eyepiece',
    text: '',
  },
  's6-caught': {
    id: 's6-caught',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('19:50', '09:55'),
    sprites: [linXuan('scared', 'center', true)],
    text: 'Сорвался Чэн Сяоши с места в отчаянном, почти акробатическом броске, насколько отмороженная спина могла себе позволить. Лапа метнулась к самому полу, чужие колени больно ударились о половицы, а скрюченные от холода пальцы чудом сомкнулись вокруг ледяной латуни буквально в паре сантиметров от дерева.',
    nextStepId: 's6-caught-2',
  },
  's6-caught-2': {
    id: 's6-caught-2',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('19:50', '09:55'),
    sprites: [linXuan('scared', 'center', true)],
    speaker: 'Чэн Сяоши',
    text: 'Поймал! Поймал, живой!!',
    nextStepId: 's6-caught-3',
  },
  's6-caught-3': {
    id: 's6-caught-3',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('19:50', '09:55'),
    sprites: [linXuan('scared', 'center', true)],
    text: 'В груди колотилось загнанное сердце, а на том конце канала, в вечерней тишине фотоателье, разом послышались два судорожных, сбитых выдоха — и Лу Гуана, и Лин Вэя.',
    nextStepId: 's6-caught-4',
  },
  's6-caught-4': {
    id: 's6-caught-4',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('19:50', '09:55'),
    sprites: [linXuan('displeased', 'center', true)],
    text: 'Чэн Сяоши перевёл дух, собираясь уже с гордостью приподняться.. и вдруг опустил взгляд прямо под пойманную оправу. Ровно под тем местом, куда должен был шлёпнуться окуляр, лежало скомканное, брошенное с вечера на пол толстое старое пальто.',
    nextStepId: 's6-caught-5',
  },
  's6-caught-5': {
    id: 's6-caught-5',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('19:50', '09:55'),
    sprites: [linXuan('displeased', 'center', true)],
    text: 'Глухо фыркнул он, уставившись на мягкие шерстяные складки. И нахмурился, будто бы ему мяса в тарелку не доложили.',
    nextStepId: 's6-caught-6',
  },
  's6-caught-6': {
    id: 's6-caught-6',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('19:50', '09:55'),
    sprites: [linXuan('displeased', 'center', true)],
    speaker: 'Чэн Сяоши',
    text: '..Серьёзно? Я чуть коленки себе не расшиб, а он бы и так на мягкое упал?!',
    nextStepId: 's6-banter-01',
  },
  's6-missed': {
    id: 's6-missed',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('19:50', '09:55'),
    sprites: [linXuan('scared', 'center', true)],
    text: 'Пальцы лишь чиркнули по холодной латуни, не сумев удержать вес — окуляр сорвался вниз. Все трое на мучительную долю секунды замерли в ледяном оцепенении, вжав головы в плечи в ожидании пронзительного звона разбитого стекла..',
    nextStepId: 's6-missed-2',
  },
  's6-missed-2': {
    id: 's6-missed-2',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('19:50', '09:55'),
    sprites: [linXuan('scared', 'center', true)],
    text: 'Шлёп.',
    nextStepId: 's6-missed-3',
  },
  's6-missed-3': {
    id: 's6-missed-3',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('19:50', '09:55'),
    sprites: [linXuan('scared', 'center', true)],
    text: 'Вместо звона раздался глухой, мягкий, донельзя безобидный стук. Целёхонький окуляр, не получив ни царапинки, плавно закатился в пышные складки толстого старого пальто, брошенного с вечера у самых ног.',
    nextStepId: 's6-missed-4',
  },
  's6-missed-4': {
    id: 's6-missed-4',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('19:50', '09:55'),
    sprites: [linXuan('thoughtful', 'center', true)],
    text: 'Чэн Сяоши медленно, дрожащей лапой подхватил уцелевшее стекло, осмотрел его со всех сторон на свету и шумно выдохнул, чуть не сползая по верстаку на пол.',
    nextStepId: 's6-missed-5',
  },
  's6-missed-5': {
    id: 's6-missed-5',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('19:50', '09:55'),
    sprites: [linXuan('thoughtful', 'center', true)],
    speaker: 'Чэн Сяоши',
    text: 'Фух.. Сердце аж в пятки ушло. Повезло же, что он тут вещи по полу раскидал..',
    nextStepId: 's6-banter-01',
  },
  's6-banter-01': {
    id: 's6-banter-01',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('19:50', '09:55'),
    sprites: [linXuan('displeased', 'center', true)],
    text: 'Отпустил первый ледяной испуг — и в ту же секунду у Чэн Сяоши вспыхнула куда более привычная горячность. Он бережно вернул злосчастный окуляр на верстак, дёрнул ухом от всё ещё стоящего в висках звона и возмущённо выдохнул в пустоту мансарды.',
    nextStepId: 's6-banter-02',
  },
  's6-banter-02': {
    id: 's6-banter-02',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('19:50', '09:55'),
    sprites: [linXuan('displeased', 'center', true)],
    speaker: 'Чэн Сяоши',
    text: 'Эй! Лу Гуан, ты вообще в своём уме так орать прямо в ухо?! Я чуть сердце не выплюнул вслед за окуляром!',
    nextStepId: 's6-banter-03',
  },
  's6-banter-03': {
    id: 's6-banter-03',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('19:50', '09:55'),
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', true),
      linWei('thoughtful', 'задумчивый', 'right', false),
    ],
    text: 'Белый кот за стойкой даже не моргнул — лишь светлые уши его ещё заметнее прижались к макушке, а голос стал ледяным и острым, точно бритва.',
    nextStepId: 's6-banter-04',
  },
  's6-banter-04': {
    id: 's6-banter-04',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('19:50', '09:55'),
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', true),
      linWei('thoughtful', 'задумчивый', 'right', false),
    ],
    speaker: 'Лу Гуан',
    text: 'А кто секунду назад тянулся тереть зеркало грязным рукавом? Напомнить, чем обычно заканчиваются твои «я только поправлю»?',
    nextStepId: 's6-banter-05',
  },
  's6-banter-05': {
    id: 's6-banter-05',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('19:50', '09:55'),
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', false),
      linWei('thoughtful', 'задумчивый', 'right', false),
    ],
    speaker: 'Чэн Сяоши',
    italic: true,
    text: 'Да я бы аккуратненько!',
    nextStepId: 's6-banter-06',
  },
  's6-banter-06': {
    id: 's6-banter-06',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('19:50', '09:55'),
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', false),
      linWei('thoughtful', 'задумчивый', 'right', false),
    ],
    text: 'Тут же взвился в голове голос Чэн Сяоши, и в тесном черепе Лин Вэя будто разом включили два радио на полной громкости.',
    nextStepId: 's6-banter-07',
  },
  's6-banter-07': {
    id: 's6-banter-07',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('19:50', '09:55'),
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', false),
      linWei('thoughtful', 'задумчивый', 'right', false),
    ],
    speaker: 'Чэн Сяоши',
    italic: true,
    text: 'Сам же говорил «без резких движений», а рявкнул так, будто я этот телескоп в окно выкидывал! Предупреждать надо спокойно!',
    nextStepId: 's6-banter-08',
  },
  's6-banter-08': {
    id: 's6-banter-08',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('19:50', '09:55'),
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', true),
      linWei('thoughtful', 'задумчивый', 'right', false),
    ],
    speaker: 'Лу Гуан',
    text: 'Спокойно ты не слышишь. Особенно когда лапы у тебя срабатывают раньше головы.',
    nextStepId: 's6-banter-09',
  },
  's6-banter-09': {
    id: 's6-banter-09',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('19:50', '09:55'),
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', false),
      linWei('thoughtful', 'задумчивый', 'right', false),
    ],
    speaker: 'Чэн Сяоши',
    italic: true,
    text: 'Ах, вот как?! Да я тут вообще-то четвёртый час в сосульку превращаюсь, пока ты в тёплом ателье сидишь и—',
    nextStepId: 's6-banter-10',
  },
  's6-banter-10': {
    id: 's6-banter-10',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('19:50', '09:55'),
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', true),
      linWei('thoughtful', 'задумчивый', 'right', false),
    ],
    speaker: 'Лу Гуан',
    text: 'Я тебя в этот снимок силком не тащил, Чэн Сяоши. Кто у нас размахивал руками над пластинкой?..',
    nextStepId: 's6-banter-11',
  },
  's6-banter-11': {
    id: 's6-banter-11',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('19:50', '09:55'),
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', false),
      linWei('thoughtful', 'задумчивый', 'right', true),
    ],
    text: 'Перепалка набирала обороты с пугающей, отточенной годами скоростью. Лин Вэй, оказавшийся ровно посередине этого стерео-скандала в собственной невыспавшейся голове, медленно прикрыл глаза, опёрся подбородком о свободную лапу и выдал самым ровным, вымученно-спокойным тоном, на какой ещё оставались силы.',
    nextStepId: 's6-banter-12',
  },
  's6-banter-12': {
    id: 's6-banter-12',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('19:50', '09:55'),
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', false),
      linWei('thoughtful', 'задумчивый', 'right', true),
    ],
    speaker: 'Лин Вэй',
    text: 'Парни, не ссорьтесь.. Салфетка для оптики всё равно у меня.',
    nextStepId: 's6-banter-13',
  },
  's6-banter-13': {
    id: 's6-banter-13',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('19:50', '09:55'),
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', false),
      linWei('thoughtful', 'задумчивый', 'right', true),
    ],
    text: 'Над прилавком и в голове разом повисла ошарашенная, звонкая тишина.',
    nextStepId: 's6-banter-14',
  },
  's6-banter-14': {
    id: 's6-banter-14',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('19:50', '09:55'),
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', false),
      linWei('thoughtful', 'задумчивый', 'right', false),
    ],
    speaker: 'Чэн Сяоши',
    italic: true,
    text: '..Чего?',
    nextStepId: 's6-banter-15',
  },
  's6-banter-15': {
    id: 's6-banter-15',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('19:50', '09:55'),
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', false),
      linWei('thoughtful', 'задумчивый', 'right', false),
    ],
    text: 'Наконец растерянно моргнул в пустоте Чэн Сяоши, начисто сбившись с боевого настроя.',
    nextStepId: 's6-banter-16',
  },
  's6-banter-16': {
    id: 's6-banter-16',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('19:50', '09:55'),
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', false),
      linWei('thoughtful', 'задумчивый', 'right', false),
    ],
    speaker: 'Чэн Сяоши',
    italic: true,
    text: 'Какая ещё салфетка?',
    nextStepId: 's6-banter-17',
  },
  's6-banter-17': {
    id: 's6-banter-17',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('19:50', '09:55'),
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', false),
      linWei('thoughtful', 'задумчивый', 'right', true),
    ],
    speaker: 'Лин Вэй',
    text: 'Микрофибра. Лежит в сумке.',
    nextStepId: 's6-banter-18',
  },
  's6-banter-18': {
    id: 's6-banter-18',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('19:50', '09:55'),
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', false),
      linWei('thoughtful', 'задумчивый', 'right', true),
    ],
    text: 'Бесстрастно уточнил Лин Вэй, не открывая глаз.',
    nextStepId: 's6-banter-19',
  },
  's6-banter-19': {
    id: 's6-banter-19',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('19:50', '09:55'),
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', false),
      linWei('thoughtful', 'задумчивый', 'right', true),
    ],
    speaker: 'Лин Вэй',
    text: 'Правда, через сто шестьдесят семь лет, так что помочь ничем не могу.',
    nextStepId: 's6-banter-19b',
  },
  's6-banter-19b': {
    id: 's6-banter-19b',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('19:50', '09:55'),
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', false),
      linWei('thoughtful', 'задумчивый', 'right', false),
    ],
    text: 'Чэн Сяоши на том конце канала издал какой-то придушенный звук — не то фыркнул, не то хмыкнул сквозь зубы — и нехотя буркнул себе под нос.',
    nextStepId: 's6-banter-20',
  },
  's6-banter-20': {
    id: 's6-banter-20',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('19:50', '09:55'),
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', false),
      linWei('thoughtful', 'задумчивый', 'right', false),
    ],
    speaker: 'Чэн Сяоши',
    italic: true,
    text: 'Да ну вас обоих..',
    nextStepId: 's6-04',
  },
  's6-04': {
    id: 's6-04',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('19:50', '09:55'),
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', false),
      linWei('upset', 'расстроенный', 'right', true),
    ],
    text: 'По ту сторону времени Лин Вэй медленно откинулся на жёсткую спинку стула и прикрыл глаза, чувствуя, как после недавней встряски в груди оседает странная горечь.',
    nextStepId: 's6-23',
  },
  's6-23': {
    id: 's6-23',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('19:50', '09:55'),
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', false),
      linWei('upset', 'расстроенный', 'right', true),
    ],
    text: 'Лу Гуан рядом сдержанно выдохнул, вновь выпрямляясь и возвращая себе привычное спокойное выражение, но светлые уши его ещё были чуть прижаты назад, а сам он поправил нервным движением рукав рубашки, явно собираясь с мыслями.',
    nextStepId: 's6-24',
  },
  's6-24': {
    id: 's6-24',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('19:50', '09:55'),
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', false),
      linWei('upset', 'расстроенный', 'right', true),
    ],
    text: 'Пальцы Лин Вэя легонько скользнули по странице дневника. Теперь, после трёх часов борьбы, картинка сложилась окончательно. Засаднила разочаровывающая мысль под ребрами неприятно, сковывала изнутри обручем.',
    nextStepId: 's6-25',
  },
  's6-25': {
    id: 's6-25',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('19:50', '09:55'),
    sprites: [linWei('thoughtful', 'задумчивый', 'center', true)],
    speaker: 'Лин Вэй',
    text: 'Дело было не в ошибке..',
    nextStepId: 's6-26',
  },
  's6-26': {
    id: 's6-26',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('19:50', '09:55'),
    sprites: [linWei('thoughtful', 'задумчивый', 'center', true)],
    text: 'Произнёс кот тихо, почти шёпотом, обращаясь скорее к пожелтевшим строкам под лапами, чем к обоим напарникам.',
    nextStepId: 's6-27',
  },
  's6-27': {
    id: 's6-27',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('19:50', '09:55'),
    sprites: [linWei('thoughtful', 'задумчивый', 'center', true)],
    speaker: 'Лин Вэй',
    text: 'Я всё утро думал, что он где-то просчитался, упустил что-то. А он не ошибся. Ни в одной цифре не ошибся..',
    nextStepId: 's6-28',
  },
  's6-28': {
    id: 's6-28',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('19:50', '09:55'),
    sprites: [linWei('thoughtful', 'задумчивый', 'center', true)],
    text: 'Лин Вэй приоткрыл глаза, глядя на отражение уличных фонарей в тёмном витринном стекле.',
    nextStepId: 's6-29',
  },
  's6-29': {
    id: 's6-29',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('19:50', '09:55'),
    sprites: [linWei('thoughtful', 'задумчивый', 'center', true)],
    speaker: 'Лин Вэй',
    text: 'Он просто попытался в одиночку прыгнуть выше потолка всего своего века. Без нормальной оптики, без сухих фотопластин, без подогрева и точных приводов..',
    nextStepId: 's6-30',
  },
  's6-30': {
    id: 's6-30',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('19:50', '09:55'),
    sprites: [linWei('thoughtful', 'задумчивый', 'center', true)],
    speaker: 'Лин Вэй',
    text: 'До того, что он пытался снять этой ночью, наука дорастёт только через десятки лет. А он сидел, вымерял и продолжал пытаться.',
    nextStepId: 's6-31',
  },
  's6-31': {
    id: 's6-31',
    sceneLabel: 'Сцена 6',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('23:05', '06:40'),
    sprites: [linWei('thoughtful', 'задумчивый', 'center', true)],
    text: 'В канале повисла короткая пауза. Даже Чэн Сяоши, обычно готовый отшутиться на любой повод, притих там, на другом конце времени, лишь негромко вздохнув в темноту. Все трое понимали это.',
    nextStepId: 's7-01',
  },

  // =========================================================================
  // СЦЕНА 7 — Полночная поправка, запись в дневнике (−55 мин → 05:45)
  // =========================================================================
  's7-01': {
    id: 's7-01',
    sceneLabel: 'Сцена 7',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('23:05', '06:40'),
    sprites: [linXuan('displeased', 'center', true)],
    text: 'Подбиралась стрелка карманных часов к самой полуночи. Стужа за распахнутым окном окрепла пуще прежнего — кусала за кончики ушей, пробиралась сквозь шерсть до самых костей, вытягивая из остывшей мансарды последний живой дух. Оплывшая свеча на краю стола трепыхалась низким, янтарно-дрожащим огоньком, отбрасывая на покатый потолок длинные, изломанные тени.',
    nextStepId: 's7-02',
  },
  's7-02': {
    id: 's7-02',
    sceneLabel: 'Сцена 7',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('23:05', '06:40'),
    sprites: [linXuan('displeased', 'center', true)],
    text: 'Чэн Сяоши стоял у верстака, втянув голову в плечи и дыша в онемевшие ладони. Зуб на зуб уже почти не попадал — но вопреки всей усталости, внутри, под самыми рёбрами, ворочалось чужое, лихорадочное, до озноба знакомое упрямство. Оно не давало сесть, не давало махнуть лапой и признать поражение, подталкивая снова и снова: ну ещё разок, ну проверь ещё одну строчку..',
    nextStepId: 's7-04',
  },
  's7-04': {
    id: 's7-04',
    sceneLabel: 'Сцена 7',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('23:05', '06:40'),
    sprites: [linXuan('displeased', 'center', true)],
    speaker: 'Чэн Сяоши',
    text: 'Да ну его к чёрту, сдаваться вот так!',
    nextStepId: 's7-05',
  },
  's7-05': {
    id: 's7-05',
    sceneLabel: 'Сцена 7',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('23:05', '06:40'),
    sprites: [linXuan('displeased', 'center', true)],
    text: 'Хрипло выдохнул он, выхватывая из стопки истёртый, исписанный мелким бисером лист таблиц.',
    nextStepId: 's7-06',
  },
  's7-06': {
    id: 's7-06',
    sceneLabel: 'Сцена 7',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('23:05', '06:40'),
    sprites: [linXuan('displeased', 'center', true)],
    speaker: 'Чэн Сяоши',
    text: 'Эй, профессор! Ты ещё там не уснул? Давай ещё раз поправки прогоним — вот самую последнюю колонку, где про сырость у горизонта! Вдруг мы там пару сотых потеряли, когда ту штуку крутили?',
    nextStepId: 's7-07',
  },
  's7-07': {
    id: 's7-07',
    sceneLabel: 'Сцена 7',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('23:05', '06:40'),
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', false),
      linWei('thoughtful', 'задумчивый', 'right', true),
    ],
    text: 'Лин Вэй потёр уставшие глаза лапой — от многочасового вглядывания в мелкий почерк буквы уже слегка двоились, но горячий, упрямый напор на том конце канала невольно подхватил и его самого.',
    nextStepId: 's7-08',
  },
  's7-08': {
    id: 's7-08',
    sceneLabel: 'Сцена 7',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('23:05', '06:40'),
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', false),
      linWei('thoughtful', 'задумчивый', 'right', true),
    ],
    speaker: 'Лин Вэй',
    text: 'Не уснул.. Диктуй. Четвёртая строка снизу, давление и влажность.',
    nextStepId: 's7-09',
  },
  's7-09': {
    id: 's7-09',
    sceneLabel: 'Сцена 7',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('23:05', '06:40'),
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', true),
      linWei('thoughtful', 'задумчивый', 'right', false),
    ],
    text: 'Лу Гуан выразительно промолчал, лишь чуть заметно сдвинул светлые брови, не отрывая взгляда от тусклого серебряного квадрата. Время подходило к полуночи — и тот самый третий, последний маяк из его мутного видения, тёмное пятно разлитых чернил, подступал всё ближе, давя на виски неясным, холодным предчувствием.',
    nextStepId: 's7-10',
  },
  's7-10': {
    id: 's7-10',
    sceneLabel: 'Сцена 7',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('23:05', '06:40'),
    sprites: [linXuan('thoughtful', 'center', true)],
    text: 'Чэн Сяоши поднёс лист поближе к дрожащему огоньку лампы, щурясь до слёз, и принялся негромко, спотыкаясь о выцветшие крючки, зачитывать столбцы цифр.',
    nextStepId: 's7-11',
  },
  's7-11': {
    id: 's7-11',
    sceneLabel: 'Сцена 7',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('23:05', '06:40'),
    sprites: [linXuan('thoughtful', 'center', true)],
    speaker: 'Чэн Сяоши',
    text: 'Девять.. запятая ноль четыре.. Дальше поправка на ноябрьскую изморозь.. Погоди, тут перо смазалось — то ли семёрка, то ли единица..',
    nextStepId: 's7-12',
  },
  's7-12': {
    id: 's7-12',
    sceneLabel: 'Сцена 7',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('23:05', '06:40'),
    sprites: [linWei('idea', 'поймавший идею', 'center', true)],
    speaker: 'Лин Вэй',
    text: 'Стоп!',
    nextStepId: 's7-13',
  },
  's7-13': {
    id: 's7-13',
    sceneLabel: 'Сцена 7',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('23:05', '06:40'),
    sprites: [linWei('idea', 'поймавший идею', 'center', true)],
    text: 'Вскинул уши Лин Вэй, резко подаваясь грудью к раскрытому дневнику. Пальцы его замерли на полях, где среди черновых пометок пряталась крошечная, едва заметная приписка о ночной влажности. Глаза его вспыхнули внезапным, живым блеском.',
    nextStepId: 's7-14',
  },
  's7-14': {
    id: 's7-14',
    sceneLabel: 'Сцена 7',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('23:05', '06:40'),
    sprites: [linWei('idea', 'поймавший идею', 'center', true)],
    speaker: 'Лин Вэй',
    text: 'Семёрка! Там не единица, а семёрка — он перенёс её из прошлой таблицы без учёта мороза! Погоди.. если сдвинуть поправку на влажность всего на шесть сотых, то с учётом сегодняшней стужи у горизонта..',
    nextStepId: 's7-15',
  },
  's7-15': {
    id: 's7-15',
    sceneLabel: 'Сцена 7',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('23:05', '06:40'),
    sprites: [linWei('idea', 'поймавший идею', 'center', true)],
    text: 'Быстро, почти лихорадочно прикинул кот цифры в уме — и выдохнул коротко, не веря собственному расчёту.',
    nextStepId: 's7-16',
  },
  's7-16': {
    id: 's7-16',
    sceneLabel: 'Сцена 7',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('23:05', '06:40'),
    sprites: [linWei('idea', 'поймавший идею', 'center', true)],
    speaker: 'Лин Вэй',
    text: 'Сходится! Сдвиг крошечный, буквально на волосок, но если чуть перевести угол и перенавести часовой привод — времени выдержки хватит впритык до того, как коллодий схватится коркой!',
    nextStepId: 's7-17',
  },
  's7-17': {
    id: 's7-17',
    sceneLabel: 'Сцена 7',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('23:05', '06:40'),
    sprites: [linXuan('inspired', 'center', true)],
    text: 'Разом смыло с Чэн Сяоши всю телесную скованность, по жилам ударила горячая, обжигающая волна чистой, мальчишеской радости. Позабыв и про ноющую спину, и про закоченевшие пальцы, он сорвался от окна обратно к рабочему столу.',
    nextStepId: 's7-18',
  },
  's7-18': {
    id: 's7-18',
    sceneLabel: 'Сцена 7',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('23:05', '06:40'),
    sprites: [linXuan('inspired', 'center', true)],
    speaker: 'Чэн Сяоши',
    text: 'Да ладно?! Серьёзно сходится?!',
    nextStepId: 's7-19',
  },
  's7-19': {
    id: 's7-19',
    sceneLabel: 'Сцена 7',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('23:05', '06:40'),
    sprites: [linXuan('inspired', 'center', true)],
    text: 'Подхватил он на ходу потрёпанную кожаную тетрадь и рванулся к лампе, нащупывая на краю верстака перо да открытую стеклянную чернильницу.',
    nextStepId: 's7-19b',
  },
  's7-19b': {
    id: 's7-19b',
    sceneLabel: 'Сцена 7',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('23:05', '06:40'),
    sprites: [linXuan('inspired', 'center', true)],
    speaker: 'Чэн Сяоши',
    text: 'Быстро, быстро, пока из головы не вылетело!',
    nextStepId: 's7-action',
  },
  's7-action': {
    id: 's7-action',
    sceneLabel: 'Сцена 7 · Действие',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-clean',
    watch: watch1859('00:00', '05:45', '1859.11.25'),
    sprites: [],
    hideDialogue: true,
    interactive: 'action-write-diary',
    text: '',
  },
  's7-03': {
    id: 's7-03',
    sceneLabel: 'Сцена 7',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-diary',
    watch: watch1859('00:00', '05:45', '1859.11.25'),
    sprites: [linXuan('inspired', 'center', true)],
    text: 'Глухо шлёпнулась кожаная тетрадь на расчищенную середину верстака, распахиваясь на чистом, нетронутом развороте. Ни единого слова диктовки не понадобилось — рука сама, точно ведомая чужой памятью и нетерпеливым, бьющимся в висках восторгом, обмакнула тонкое перо в чернильницу и торопливо, с размашистым скрипом побежала по бумаге, оставляя влажные, блестящие в свете лампы сине-чёрные штрихи.',
    nextStepId: 's7-20',
  },
  's7-20': {
    id: 's7-20',
    sceneLabel: 'Сцена 7',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-diary',
    watch: watch1859('00:00', '05:45', '1859.11.25'),
    sprites: [linXuan('inspired', 'center', true)],
    italic: true,
    text: 'Расчёты сошлись! Сегодня я наконец-то смогу завершить—',
    nextStepId: 's7-21',
  },
  's7-21': {
    id: 's7-21',
    sceneLabel: 'Сцена 7',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('00:00', '05:45', '1859.11.25'),
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', false),
      linWei('thoughtful', 'задумчивый', 'right', true),
    ],
    text: 'Замер Лин Вэй над стойкой, чувствуя, как по спине пробежал ледяной холодок. Прямо под его лапами, на пожелтевшей странице сто шестьдесят семь лет спустя, виднелись те самые слова, обрывающиеся на полуфразе..',
    nextStepId: 's7-22',
  },
  's7-22': {
    id: 's7-22',
    sceneLabel: 'Сцена 7',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('00:00', '05:45', '1859.11.25'),
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', false),
      linWei('thoughtful', 'задумчивый', 'right', true),
    ],
    speaker: 'Лин Вэй',
    text: 'Стой.. Это же та самая стро—',
    nextStepId: 's7-23',
  },
  's7-23': {
    id: 's7-23',
    sceneLabel: 'Сцена 7',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-diary',
    watch: watch1859('00:00', '05:45', '1859.11.25'),
    sprites: [linXuan('displeased', 'center', true)],
    text: 'Не успел он договорить — да и Чэн Сяоши, окрылённый близкой победой, уже не слушал. Не дописав последнего слова и даже не отложив толком перо, он резко крутнулся и потянулся к рукоятке часового привода, чтобы немедленно пустить механизм в ход.',
    nextStepId: 's7-24',
  },
  's7-24': {
    id: 's7-24',
    sceneLabel: 'Сцена 7',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-diary',
    watch: watch1859('00:00', '05:45', '1859.11.25'),
    sprites: [linXuan('displeased', 'center', true)],
    speaker: 'Чэн Сяоши',
    text: 'Поехали! Ну, давай, родной, не подкач—',
    nextStepId: 's7-25',
  },
  's7-25': {
    id: 's7-25',
    sceneLabel: 'Сцена 7',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-diary',
    watch: watch1859('00:00', '05:45', '1859.11.25'),
    sprites: [linXuan('scared', 'center', true)],
    largeText: true,
    text: 'ХРЯСЬ!!',
    nextStepId: 's7-26',
  },
  's7-26': {
    id: 's7-26',
    sceneLabel: 'Сцена 7',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-diary',
    watch: watch1859('00:00', '05:45', '1859.11.25'),
    sprites: [linXuan('scared', 'center', true)],
    text: 'Пронзительный, режущий уши металлический скрежет разом разорвал ночную тишину мансарды. Шестерёнка, намертво схваченная загустевшим на морозе маслом, дёрнулась, жалобно взвизгнула — и зубцы с треском сорвались с оси!',
    nextStepId: 's8-1-01',
  },

  // =========================================================================
  // СЦЕНА 8.1 — QTE #4Б «Перехватить кассету!» и разлитые чернила (−5 мин → 05:40)
  // =========================================================================
  's8-1-01': {
    id: 's8-1-01',
    sceneLabel: 'Сцена 8.1',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-diary',
    watch: watch1859('00:00', '05:45', '1859.11.25'),
    sprites: [linXuan('scared', 'center', true)],
    text: 'С коротким визгом выбило фиксатор, и тяжёлая оптическая кассета сама вылетела из паза. Запрыгала, заскользила она по гладкому, наклонённому от времени краю верстака прямо туда, где за кромкой зияла голая дощатая пустота пола.',
    nextStepId: 's8-1-01b',
  },
  's8-1-01b': {
    id: 's8-1-01b',
    sceneLabel: 'Сцена 8.1',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-diary',
    watch: watch1859('00:00', '05:45', '1859.11.25'),
    sprites: [linXuan('scared', 'center', true)],
    speaker: 'Чэн Сяоши',
    largeText: true,
    text: 'Стой! Нет-нет, стой—!',
    nextStepId: 's8-1-01c',
  },
  's8-1-01c': {
    id: 's8-1-01c',
    sceneLabel: 'Сцена 8.1',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-diary',
    watch: watch1859('00:00', '05:45', '1859.11.25'),
    sprites: [linXuan('scared', 'center', true)],
    text: 'Сорвался голос Чэн Сяоши на крик, перебивая затихающий лязг шестерёнок. Забыв и про перо, и про дневник, он бросился вперёд, выбрасывая второй раз лапы навстречу ледяному металлу.',
    nextStepId: 's8-1-qte',
  },
  's8-1-qte': {
    id: 's8-1-qte',
    sceneLabel: 'Сцена 8.1 · QTE #4Б',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-diary',
    watch: watch1859('00:00', '05:45', '1859.11.25'),
    sprites: [],
    hideDialogue: true,
    interactive: 'qte-cassette',
    text: '',
  },
  's8-1-caught': {
    id: 's8-1-caught',
    sceneLabel: 'Сцена 8.1',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-diary',
    watch: watch1859('00:00', '05:45', '1859.11.25'),
    sprites: [linXuan('scared', 'center', true)],
    text: 'Чудом ухватил Чэн Сяоши упрямую латунь прямо над самой бездной — пальцы обожгло металлическим холодом, но кассета, к счастью, осталась целой в дрожащих ладонях.',
    nextStepId: 's8-1-caught-2',
  },
  's8-1-caught-2': {
    id: 's8-1-caught-2',
    sceneLabel: 'Сцена 8.1',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-diary',
    watch: watch1859('00:00', '05:45', '1859.11.25'),
    sprites: [linXuan('scared', 'center', true)],
    speaker: 'Чэн Сяоши',
    text: 'Фу-ух.. Успел!',
    nextStepId: 's8-1-caught-3',
  },
  's8-1-caught-3': {
    id: 's8-1-caught-3',
    sceneLabel: 'Сцена 8.1',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-diary',
    watch: watch1859('00:00', '05:45', '1859.11.25'),
    sprites: [linXuan('scared', 'center', true)],
    text: 'Только вот в этом лихорадочном развороте локоть его зацепил стоявшую под самым краем дневника открытую стеклянную чернильницу.',
    nextStepId: 's8-1-caught-4',
  },
  's8-1-caught-4': {
    id: 's8-1-caught-4',
    sceneLabel: 'Сцена 8.1',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-diary',
    watch: watch1859('00:00', '05:45', '1859.11.25'),
    sprites: [linXuan('scared', 'center', true)],
    text: 'Тук.',
    nextStepId: 's8-1-caught-5',
  },
  's8-1-caught-5': {
    id: 's8-1-caught-5',
    sceneLabel: 'Сцена 8.1',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-spilled',
    watch: watch1859('00:00', '05:45', '1859.11.25'),
    sprites: [linXuan('scared', 'center', true)],
    text: 'Негромкий, донельзя поганый звук глухого падения на бок. Пузырёк, лениво покатившись по дереву, широко распахнул горлышко прямо над страницей.',
    nextStepId: 's8-1-caught-6',
  },
  's8-1-caught-6': {
    id: 's8-1-caught-6',
    sceneLabel: 'Сцена 8.1',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-spilled',
    watch: watch1859('00:00', '05:45', '1859.11.25'),
    sprites: [linXuan('displeased', 'center', true)],
    speaker: 'Чэн Сяоши',
    text: 'Нет, только не это.. Чёрт!',
    nextStepId: 's8-1-02',
  },
  's8-1-missed': {
    id: 's8-1-missed',
    sceneLabel: 'Сцена 8.1',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-diary',
    watch: watch1859('00:00', '05:45', '1859.11.25'),
    sprites: [linXuan('scared', 'center', true)],
    text: 'Пальцы прошлись по боку гладкого футляра. Кассета сорвалась вниз и с тяжёлым, гулким грохотом рухнула прямо на толстую стопку черновиков и жёсткий кожаный футляр у самого края верстака.',
    nextStepId: 's8-1-missed-2',
  },
  's8-1-missed-2': {
    id: 's8-1-missed-2',
    sceneLabel: 'Сцена 8.1',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-spilled',
    watch: watch1859('00:00', '05:45', '1859.11.25'),
    sprites: [linXuan('scared', 'center', true)],
    text: 'Стекло внутри не треснуло, если по звуку судить, но выдыхать было рано.. От резкого удара по столешнице стоявшая рядом открытая чернильница подпрыгнула, звонко шлёпнулась на бок и кувырком покатилась по доскам прямо к раскрытому дневнику.',
    nextStepId: 's8-1-missed-3',
  },
  's8-1-missed-3': {
    id: 's8-1-missed-3',
    sceneLabel: 'Сцена 8.1',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-spilled',
    watch: watch1859('00:00', '05:45', '1859.11.25'),
    sprites: [linXuan('displeased', 'center', true)],
    speaker: 'Чэн Сяоши',
    text: 'Черт! Нет!',
    nextStepId: 's8-1-02',
  },
  's8-1-02': {
    id: 's8-1-02',
    sceneLabel: 'Сцена 8.1',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-spilled',
    watch: watch1859('00:00', '05:45', '1859.11.25'),
    sprites: [linXuan('scared', 'center', true)],
    text: 'Жадно хлынула из опрокинутого горлышка густая буро-чёрная волна. Пряный, железисто-горький дух свежих чернил мигом перебил все запахи. Блестящая в янтарном свете лампы лужа разом захлестнула едва просохшую восторженную строку, на глазах съедая буквы, размывая их в вязкую кляксу.. и тут же змеёй поползла дальше по наклону стола.',
    nextStepId: 's8-1-03',
  },
  's8-1-03': {
    id: 's8-1-03',
    sceneLabel: 'Сцена 8.1',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-spilled',
    watch: watch1859('00:00', '05:45', '1859.11.25'),
    sprites: [linXuan('scared', 'center', true)],
    text: 'Прямо к пыльной стопке нераспечатанных писем с восемнадцатого ноября.',
    nextStepId: 's8-1-04',
  },
  's8-1-04': {
    id: 's8-1-04',
    sceneLabel: 'Сцена 8.1',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('00:00', '05:45', '1859.11.25'),
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', false),
      linWei('scared', 'испуганный', 'right', true),
    ],
    text: 'Отшатнулся Лин Вэй в своём стуле так, будто лужа плеснула прямо ему на лапы, — и на миг потерял дыхание, уставившись на буро-чёрный развод под своими пальцами. Тот самый развод, пролежавший здесь больше полутора веков.',
    nextStepId: 's8-1-05',
  },
  's8-1-05': {
    id: 's8-1-05',
    sceneLabel: 'Сцена 8.1',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('00:00', '05:45', '1859.11.25'),
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', false),
      linWei('scared', 'испуганный', 'right', true),
    ],
    speaker: 'Лин Вэй',
    text: 'Это.. оно..',
    nextStepId: 's8-1-06',
  },
  's8-1-06': {
    id: 's8-1-06',
    sceneLabel: 'Сцена 8.1',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('00:00', '05:45', '1859.11.25'),
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', false),
      linWei('scared', 'испуганный', 'right', true),
    ],
    text: 'Выдохнул кот едва слышно, чувствуя, как холодком стянуло горло.',
    nextStepId: 's8-1-07',
  },
  's8-1-07': {
    id: 's8-1-07',
    sceneLabel: 'Сцена 8.1',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('00:05', '05:40', '1859.11.25'),
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', true),
      linWei('scared', 'испуганный', 'right', false),
    ],
    text: 'По ту сторону прилавка Лу Гуан резко напрягся — светлые уши прижались к макушке, а взгляд, обычно острый и холодный, впервые дрогнул от глухого бессилия.',
    nextStepId: 's8-2-01',
  },

  // =========================================================================
  // СЦЕНА 8.2 — Слепое пятно Лу Гуана, спасение писем (−5 мин → 05:35)
  // =========================================================================
  's8-2-01': {
    id: 's8-2-01',
    sceneLabel: 'Сцена 8.2',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('00:05', '05:40', '1859.11.25'),
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', true),
      linWei('scared', 'испуганный', 'right', false),
    ],
    text: 'Впился Лу Гуан глазами в старый дагеротип. Пытался пробить взглядом этот стык, хоть краешком зацепить, что случится в следующую секунду. Но даже теперь, когда, казалось, ничего не мешало увидеть прошлое, прямо посреди этой минуты повисло плотное, непроглядное пятно.',
    nextStepId: 's8-2-02',
  },
  's8-2-02': {
    id: 's8-2-02',
    sceneLabel: 'Сцена 8.2',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('00:05', '05:40', '1859.11.25'),
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', true),
      linWei('scared', 'испуганный', 'right', false),
    ],
    text: 'Слепое пятно. Ни образа, ни подсказки.',
    nextStepId: 's8-2-03',
  },
  's8-2-03': {
    id: 's8-2-03',
    sceneLabel: 'Сцена 8.2',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('00:05', '05:40', '1859.11.25'),
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', true),
      linWei('scared', 'испуганный', 'right', false),
    ],
    text: 'Сжались челюсти белого кота; тонкие пальцы вцепились в край столешницы до побелевших костяшек, а голос хлестнул по каналу резко, почти на срыве. Страх.',
    nextStepId: 's8-2-04',
  },
  's8-2-04': {
    id: 's8-2-04',
    sceneLabel: 'Сцена 8.2',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('00:05', '05:40', '1859.11.25'),
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', true),
      linWei('scared', 'испуганный', 'right', false),
    ],
    speaker: 'Лу Гуан',
    text: 'Не трогай ничего! Не лезь!',
    nextStepId: 's8-2-05',
  },
  's8-2-05': {
    id: 's8-2-05',
    sceneLabel: 'Сцена 8.2',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('00:05', '05:40', '1859.11.25'),
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', false),
      linWei('scared', 'испуганный', 'right', true),
    ],
    text: 'Метнулся взгляд Лин Вэя к обеспокоенной морде кота, потом обратно к страницам — сердце стучало в горле мелкой, загнанной дрожью.',
    nextStepId: 's8-2-06',
  },
  's8-2-06': {
    id: 's8-2-06',
    sceneLabel: 'Сцена 8.2',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('00:05', '05:40', '1859.11.25'),
    sprites: [
      luGuang('worried', 'обеспокоенный', 'left', true),
      linWei('scared', 'испуганный', 'right', false),
    ],
    speaker: 'Лу Гуан',
    text: 'Не смей менять прошлое, Чэн Сяоши! Оставь всё как есть! Ты уже достаточно сделал!',
    nextStepId: 's8-2-07',
  },
  's8-2-07': {
    id: 's8-2-07',
    sceneLabel: 'Сцена 8.2',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-spilled',
    watch: watch1859('00:05', '05:40', '1859.11.25'),
    sprites: [linXuan('displeased', 'center', true)],
    text: 'Но Чэн Сяоши уже не слушал. В ушах глухо гудел приказ напарника, от которого всегда полагалось отступить — да вот только перед глазами неумолимо полз блестящий язык чёрной жижи. Ещё секунда, две — и он накроет пачку конвертов на самом краю верстака. Чужие строки, которые прождали с восемнадцатого числа, которые хозяин этой мансарды даже не удосужился вскрыть..',
    nextStepId: 's8-2-08',
  },
  's8-2-08': {
    id: 's8-2-08',
    sceneLabel: 'Сцена 8.2',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-spilled',
    watch: watch1859('00:05', '05:40', '1859.11.25'),
    sprites: [linXuan('displeased', 'center', true)],
    text: 'Нехорошее, щемящее чувство под самыми рёбрами, горячее и упрямое, сильнее всякого страха перед правилами, разом пересилило окрик Лу Гуана.',
    nextStepId: 's8-2-09',
  },
  's8-2-09': {
    id: 's8-2-09',
    sceneLabel: 'Сцена 8.2',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-spilled',
    watch: watch1859('00:05', '05:40', '1859.11.25'),
    sprites: [linXuan('displeased', 'center', true)],
    text: 'Дрогнули кошачьи уши, прижимаясь назад, а губы упрямо сжались в тонкую линию.',
    nextStepId: 's8-2-10',
  },
  's8-2-10': {
    id: 's8-2-10',
    sceneLabel: 'Сцена 8.2',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-spilled',
    watch: watch1859('00:05', '05:40', '1859.11.25'),
    sprites: [linXuan('scared', 'center', true)],
    speaker: 'Чэн Сяоши',
    text: 'Да к чёрту это всё!..',
    nextStepId: 's8-2-10b',
  },
  's8-2-10b': {
    id: 's8-2-10b',
    sceneLabel: 'Сцена 8.2',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-spilled',
    watch: watch1859('00:05', '05:40', '1859.11.25'),
    sprites: [linXuan('scared', 'center', true)],
    text: 'Плевать на то, что скажет потом Лу Гуан. Плевать на изменения в прошлом. Стоять и смотреть, как чёрная волна заживо съедает чужую почту, он не мог. Просто не мог!',
    nextStepId: 's8-2-action',
  },
  's8-2-action': {
    id: 's8-2-action',
    sceneLabel: 'Сцена 8.2 · Действие',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-spilled',
    watch: watch1859('00:05', '05:40', '1859.11.25'),
    sprites: [],
    hideDialogue: true,
    interactive: 'action-snatch-papers',
    text: '',
  },
  's8-2-11': {
    id: 's8-2-11',
    sceneLabel: 'Сцена 8.2',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-spilled',
    watch: watch1859('00:05', '05:40', '1859.11.25'),
    sprites: [linXuan('scared', 'center', true)],
    text: 'Не слушая яростного вздоха за гранью канала, Чэн Сяоши резко метнул лапу прямо сквозь расползающийся край лужи и с силой сдёрнул вверх промокшую по уголкам стопку. Бумаги шелестнули, осыпая столешницу тёмными каплями — и из середины разлетевшейся пачки, крутясь в неровном янтарном свете лампы, выскользнул и шлёпнулся прямо в центр стола отдельный, заляпанный по краям бланк.',
    nextStepId: 's8-2-12',
  },
  's8-2-12': {
    id: 's8-2-12',
    sceneLabel: 'Сцена 8.2',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-spilled',
    watch: watch1859('00:10', '05:35', '1859.11.25'),
    sprites: [linXuan('scared', 'center', true)],
    text: 'Нераспечатанный. За 22 ноября.',
    nextStepId: 's9-01',
  },

  // =========================================================================
  // СЦЕНА 9 — Телеграмма от 22 ноября, срыв Сяоши (−15 мин → 05:20)
  // =========================================================================
  's9-01': {
    id: 's9-01',
    sceneLabel: 'Сцена 9',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-spilled',
    watch: watch1859('00:10', '05:35', '1859.11.25'),
    sprites: [linXuan('scared', 'center', true)],
    text: 'Подхватил Чэн Сяоши со столешницы выскользнувший из пачки бланк — прямо над залитым, мокрым разворотом дневника. Испачканные в свежих чернилах кошачьи пальцы спешно сорвали сухую почтовую сгибку и развернули сложенный вдвое лист. По самым краям плотной бумаги уже расползались свежие, блестящие в свете лампы чёрные брызги, но середина уцелела. Точно ждала она именно этого часа.',
    nextStepId: 's9-02',
  },
  's9-02': {
    id: 's9-02',
    sceneLabel: 'Сцена 9',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('00:10', '05:35', '1859.11.25'),
    sprites: [luGuang('worried', 'обеспокоенный', 'center', true)],
    text: 'Лу Гуан резко втянул сквозь зубы воздух. Глаза белого кота вспыхнули недовольным огнём — уже готов был он сорваться, отчитать упрямого напарника за самоуправство, за нарушенный приказ, за слепой риск посреди чужого прошлого и чужой жизни..',
    nextStepId: 's9-03',
  },
  's9-03': {
    id: 's9-03',
    sceneLabel: 'Сцена 9',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('00:10', '05:35', '1859.11.25'),
    sprites: [luGuang('worried', 'обеспокоенный', 'center', true)],
    speaker: 'Лу Гуан',
    text: 'Чэн Сяоши, я же тебе понятным языком сказа—',
    nextStepId: 's9-04',
  },
  's9-04': {
    id: 's9-04',
    sceneLabel: 'Сцена 9',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-spilled',
    watch: watch1859('00:10', '05:35', '1859.11.25'),
    sprites: [linXuan('scared', 'center', true)],
    text: 'Оборвался гневный голос на полуслове.',
    nextStepId: 's9-05',
  },
  's9-05': {
    id: 's9-05',
    sceneLabel: 'Сцена 9',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-spilled',
    watch: watch1859('00:10', '05:35', '1859.11.25'),
    sprites: [linXuan('scared', 'center', true)],
    text: 'В самом верху казённо чернела уцелевшая шапка: «ТЕЛЕГРАММА». Чуть ниже — аккуратная строка: “Кому: господину Лин Сюаню”. А под ней, наспех выведенные наклонным, торопливым почерком телеграфного клерка, бежали короткие, рваные слова, местами чуть тронутые сырым пятном у края, но до режущей боли разборчивые:',
    nextStepId: 's9-06',
  },
  's9-06': {
    id: 's9-06',
    sceneLabel: 'Сцена 9',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-spilled',
    watch: watch1859('00:10', '05:35', '1859.11.25'),
    sprites: [linXuan('scared', 'center', true)],
    italic: true,
    text: '“..малыш сегодня сделал свои первые шаги.. ..тянулся к окну.. ..очень ждём тебя..”',
    nextStepId: 's9-07',
  },
  's9-07': {
    id: 's9-07',
    sceneLabel: 'Сцена 9',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-spilled',
    watch: watch1859('00:10', '05:35', '1859.11.25'),
    sprites: [linXuan('scared', 'center', true)],
    text: 'Тишина.',
    nextStepId: 's9-08',
  },
  's9-08': {
    id: 's9-08',
    sceneLabel: 'Сцена 9',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-spilled',
    watch: watch1859('00:10', '05:35', '1859.11.25'),
    sprites: [linXuan('scared', 'center', true)],
    text: 'Стих за распахнутой створкой даже ветер — показалось на миг, будто вся проклятая мансарда разом провалилась в безвоздушную пустоту. Замерли над раскрытым дневником лапы, и на край бланка с кончика когтя тяжело, глухо капнула тёмная капля.',
    nextStepId: 's9-09',
  },
  's9-09': {
    id: 's9-09',
    sceneLabel: 'Сцена 9',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('00:10', '05:35', '1859.11.25'),
    sprites: [linXuan('upset', 'center', true)],
    text: 'В одно мгновение сложилось всё то, что весь вечер казалось пустой мелочью. Мёртвая, нежилая тишина в комнатах внизу. Ни шагов, ни голосов, ни звона посуды. Семья уехала к родным ещё полмесяца назад — ждала, пока он закончит, пока наконец спустится с этого чердака.',
    nextStepId: 's9-10',
  },
  's9-10': {
    id: 's9-10',
    sceneLabel: 'Сцена 9',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('00:10', '05:35', '1859.11.25'),
    sprites: [linXuan('upset', 'center', true)],
    text: 'А эта депеша два дня пролежала нераскрытой под самым локтем. Пока он ночами напролёт мёрз у окна, гоняясь за вчерашним, давным-давно остывшим светом далёких и мёртвых к людям звёзд. Пропустил первый шаг собственного ребёнка.',
    nextStepId: 's9-11',
  },
  's9-11': {
    id: 's9-11',
    sceneLabel: 'Сцена 9',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('00:10', '05:35', '1859.11.25'),
    sprites: [linXuan('upset', 'center', true)],
    text: 'Дрогнули пальцы, судорожно сжимая край заляпанного бланка. Голос Чэн Сяоши, ещё минуту назад звонкий и упрямый, вдруг сел, надорвался, точно по горлу полоснули острым лезвием. Злость смешалась с досадой.',
    nextStepId: 's9-12',
  },
  's9-12': {
    id: 's9-12',
    sceneLabel: 'Сцена 9',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('00:10', '05:35', '1859.11.25'),
    sprites: [linXuan('upset', 'center', true)],
    speaker: 'Чэн Сяоши',
    text: 'Два дня.. Она два дня лежала вот тут, прямо под носом..',
    nextStepId: 's9-13',
  },
  's9-13': {
    id: 's9-13',
    sceneLabel: 'Сцена 9',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('00:10', '05:35', '1859.11.25'),
    sprites: [linXuan('upset', 'center', true)],
    text: 'Слишком уж точно, слишком безжалостно ударили эти три строчки в самое незажившее, спрятанное глубоко под рёбрами место. Слишком хорошо знал сам Чэн Сяоши, каково это — стоять у холодного стекла, вглядываться в пустую улицу и ждать близких, которые всё никак не возвращаются.',
    nextStepId: 's9-14',
  },
  's9-14': {
    id: 's9-14',
    sceneLabel: 'Сцена 9',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('00:10', '05:35', '1859.11.25'),
    sprites: [linXuan('scared', 'center', true)],
    text: 'Обожгло грудь горячей, слепой волной, сметающей всякую осторожность. Чэн Сяоши резко дёрнулся от верстака, едва не опрокинув стул, и шагнул к узкой двери мансарды — глаза его метались лихорадочно, отчаянно, точно надеялся он успеть догнать упущенные двое суток.',
    nextStepId: 's9-15',
  },
  's9-15': {
    id: 's9-15',
    sceneLabel: 'Сцена 9',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('00:10', '05:35', '1859.11.25'),
    sprites: [linXuan('scared', 'center', true)],
    speaker: 'Чэн Сяоши',
    text: 'Нет.. Нет, так нельзя!',
    nextStepId: 's9-16',
  },
  's9-16': {
    id: 's9-16',
    sceneLabel: 'Сцена 9',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('00:10', '05:35', '1859.11.25'),
    sprites: [linXuan('scared', 'center', true)],
    speaker: 'Чэн Сяоши',
    text: 'Я сейчас.. я сбегаю на станцию, или хотя бы ответ отправлю!',
    nextStepId: 's9-17',
  },
  's9-17': {
    id: 's9-17',
    sceneLabel: 'Сцена 9',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('00:10', '05:35', '1859.11.25'),
    sprites: [linXuan('scared', 'center', true)],
    speaker: 'Чэн Сяоши',
    text: 'Пару слов всего — что он едет, что уже собирается! Нельзя, чтобы малыш просто стоял там у окна и ждал впустую!',
    nextStepId: 's9-18',
  },
  's9-18': {
    id: 's9-18',
    sceneLabel: 'Сцена 9',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('00:10', '05:35', '1859.11.25'),
    sprites: [
      luGuang('sighing', 'вздыхающий', 'left', true),
      linWei('upset', 'расстроенный', 'right', false),
    ],
    text: 'Лу Гуан медленно опустил ладонь с тусклой серебряной пластинкой на дерево. От прежней ледяной вспышки гнева не осталось и следа. Понял он с первой секунды, какую именно старую рану вскрыла эта чужая бумага. Светлые уши белого кота чуть дрогнули, а взгляд потемнел тяжёлой, безмолвной тревогой.',
    nextStepId: 's9-19',
  },
  's9-19': {
    id: 's9-19',
    sceneLabel: 'Сцена 9',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('00:10', '05:35', '1859.11.25'),
    sprites: [
      luGuang('sighing', 'вздыхающий', 'left', true),
      linWei('upset', 'расстроенный', 'right', false),
    ],
    speaker: 'Лу Гуан',
    text: 'Чэн Сяоши. Стой.',
    nextStepId: 's9-20',
  },
  's9-20': {
    id: 's9-20',
    sceneLabel: 'Сцена 9',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('00:10', '05:35', '1859.11.25'),
    sprites: [
      luGuang('sighing', 'вздыхающий', 'left', true),
      linWei('upset', 'расстроенный', 'right', false),
    ],
    speaker: 'Лу Гуан',
    text: 'Не смей уходить от стола. Это изменит прошлое.',
    nextStepId: 's9-21',
  },
  's9-21': {
    id: 's9-21',
    sceneLabel: 'Сцена 9',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('00:10', '05:35', '1859.11.25'),
    sprites: [
      luGuang('sighing', 'вздыхающий', 'left', false),
      linWei('upset', 'расстроенный', 'right', false),
    ],
    speaker: 'Чэн Сяоши',
    italic: true,
    text: 'Да послушай ты меня, Лу Гуан!',
    nextStepId: 's9-22',
  },
  's9-22': {
    id: 's9-22',
    sceneLabel: 'Сцена 9',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('00:10', '05:35', '1859.11.25'),
    sprites: [
      luGuang('sighing', 'вздыхающий', 'left', false),
      linWei('upset', 'расстроенный', 'right', false),
    ],
    text: 'Перекричал его Чэн Сяоши, сжимая зубы.',
    nextStepId: 's9-23',
  },
  's9-23': {
    id: 's9-23',
    sceneLabel: 'Сцена 9',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('00:10', '05:35', '1859.11.25'),
    sprites: [
      luGuang('sighing', 'вздыхающий', 'left', false),
      linWei('upset', 'расстроенный', 'right', false),
    ],
    speaker: 'Чэн Сяоши',
    italic: true,
    text: 'Что случится от одной короткой телеграммы?! Просто пара слов! Это не изменит ничего же!',
    nextStepId: 's9-24',
  },
  's9-24': {
    id: 's9-24',
    sceneLabel: 'Сцена 9',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('00:10', '05:35', '1859.11.25'),
    sprites: [luGuang('worried', 'обеспокоенный', 'center', true)],
    text: 'Прикрыл Лу Гуан глаза на долю мгновения, глухо, тяжело выдохнул и вновь упёрся взглядом в посеребрённую гладь, удерживая напарника от непоправимого.',
    nextStepId: 's9-25',
  },
  's9-25': {
    id: 's9-25',
    sceneLabel: 'Сцена 9',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('00:10', '05:35', '1859.11.25'),
    sprites: [luGuang('worried', 'обеспокоенный', 'center', true)],
    speaker: 'Лу Гуан',
    text: 'Знаю. Лучше, чем ты думаешь, знаю.',
    nextStepId: 's9-26',
  },
  's9-26': {
    id: 's9-26',
    sceneLabel: 'Сцена 9',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('00:10', '05:35', '1859.11.25'),
    sprites: [luGuang('worried', 'обеспокоенный', 'center', true)],
    text: 'Голос его дрогнул еле уловимо.',
    nextStepId: 's9-27',
  },
  's9-27': {
    id: 's9-27',
    sceneLabel: 'Сцена 9',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('00:10', '05:35', '1859.11.25'),
    sprites: [luGuang('worried', 'обеспокоенный', 'center', true)],
    speaker: 'Лу Гуан',
    text: 'Но ты не имеешь права вмешиваться. Никаких станций. Никаких ответных писем. Ты знаешь правила, Чэн Сяоши — прошлое нельзя менять, как бы сильно ни откликалось это тебе самому. Остановись. Пожалуйста.',
    nextStepId: 's9-28',
  },
  's9-28': {
    id: 's9-28',
    sceneLabel: 'Сцена 9',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('00:10', '05:35', '1859.11.25'),
    sprites: [linWei('upset', 'расстроенный', 'center', true)],
    text: 'В ночной тишине фотоателье повис тяжёлый, сдавленный вздох. Сидел Лин Вэй недвижно, сцепив онемевшие пальцы на краю потёртого переплёта, и глядел вниз — туда, где темнела буро-чёрная клякса и знакомый, пролежавший здесь полтора века мятый уголок телеграммы.',
    nextStepId: 's9-29',
  },
  's9-29': {
    id: 's9-29',
    sceneLabel: 'Сцена 9',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('00:10', '05:35', '1859.11.25'),
    sprites: [linWei('upset', 'расстроенный', 'center', true)],
    text: 'Ком, стоявший в горле с той самой секунды, как прозвучали строки клерка, вдруг медленно разжался, уступая место странной, горьковато-тихой ясности.',
    nextStepId: 's9-30',
  },
  's9-30': {
    id: 's9-30',
    sceneLabel: 'Сцена 9',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('00:10', '05:35', '1859.11.25'),
    sprites: [linWei('thoughtful', 'задумчивый', 'center', true)],
    speaker: 'Лин Вэй',
    text: 'Погодите..',
    nextStepId: 's9-31',
  },
  's9-31': {
    id: 's9-31',
    sceneLabel: 'Сцена 9',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('00:10', '05:35', '1859.11.25'),
    sprites: [linWei('thoughtful', 'задумчивый', 'center', true)],
    text: 'Произнёс кот негромко, почти шёпотом — так тихо, что оба напарника на миг замерли, прислушиваясь. Лин Вэй медленно выдохнул и легонько провёл кончиком пальца по выцветшим, наспех выведенным строкам на самой последней странице.',
    nextStepId: 's9-32',
  },
  's9-32': {
    id: 's9-32',
    sceneLabel: 'Сцена 9',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('00:10', '05:35', '1859.11.25'),
    sprites: [linWei('thoughtful', 'задумчивый', 'center', true)],
    speaker: 'Лин Вэй',
    text: 'Ничего не пошло не так..',
    nextStepId: 's9-33',
  },
  's9-33': {
    id: 's9-33',
    sceneLabel: 'Сцена 9',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('00:10', '05:35', '1859.11.25'),
    sprites: [linWei('thoughtful', 'задумчивый', 'center', true)],
    text: 'Поднял он глаза на Лу Гуана, и в тусклом вечернем свете в его взгляде вместо недавнего испуга проступила тихая, усталая уверенность.',
    nextStepId: 's9-34',
  },
  's9-34': {
    id: 's9-34',
    sceneLabel: 'Сцена 9',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('00:10', '05:35', '1859.11.25'),
    sprites: [linWei('thoughtful', 'задумчивый', 'center', true)],
    speaker: 'Лин Вэй',
    text: 'Этот бланк — именно то, что должно было случиться. Я же держу в лапах финал этой ночи..',
    nextStepId: 's9-35',
  },
  's9-35': {
    id: 's9-35',
    sceneLabel: 'Сцена 9',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('00:10', '05:35', '1859.11.25'),
    sprites: [linWei('thoughtful', 'задумчивый', 'center', true)],
    speaker: 'Лин Вэй',
    text: 'Он действительно сам закрыл проект сегодня. Не из-за поломки и не потому, что отчаялся. Он просто выбрал живую семью вместо мёртвой погони.',
    nextStepId: 's9-36',
  },
  's9-36': {
    id: 's9-36',
    sceneLabel: 'Сцена 9',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('00:10', '05:35', '1859.11.25'),
    sprites: [linXuan('upset', 'center', true)],
    text: 'Замер Чэн Сяоши на полпути к двери, опустив плечи. Дыхание его, ещё секунду назад рваное и горячее, медленно выравнивалось, выпуская в студёный воздух мансарды бледные облачка пара.',
    nextStepId: 's9-37',
  },
  's9-37': {
    id: 's9-37',
    sceneLabel: 'Сцена 9',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('00:10', '05:35', '1859.11.25'),
    sprites: [linXuan('upset', 'center', true)],
    text: 'Взгляд вновь опустился на смятый по краю, заляпанный чернилами бланк в дрожащих лапах.',
    nextStepId: 's9-38',
  },
  's9-38': {
    id: 's9-38',
    sceneLabel: 'Сцена 9',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('00:10', '05:35', '1859.11.25'),
    sprites: [linXuan('upset', 'center', true)],
    speaker: 'Чэн Сяоши',
    text: 'Выходит.. он правда сам всё бросил ради них?',
    nextStepId: 's9-38b',
  },
  's9-38b': {
    id: 's9-38b',
    sceneLabel: 'Сцена 9',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('00:10', '05:35', '1859.11.25'),
    sprites: [linXuan('upset', 'center', true)],
    text: 'Тихо, почти беззвучно спросил он у пустой комнаты — и, чуть помедлив, с тяжёлым, горьким выдохом развернулся обратно к залитому чернилами верстаку.',
    nextStepId: 's9-39',
  },
  's9-39': {
    id: 's9-39',
    sceneLabel: 'Сцена 9',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'attic-open',
    watch: watch1859('00:25', '05:20', '1859.11.25'),
    sprites: [linXuan('upset', 'center', true)],
    speaker: 'Чэн Сяоши',
    text: 'Тогда.. давайте доведём эту ночь до конца. Как положено.',
    nextStepId: 's10-01',
  },

  // =========================================================================
  // СЦЕНА 10 — Интерактив #5А «Чернильная черта» (−20 мин → 05:00)
  // =========================================================================
  's10-01': {
    id: 's10-01',
    sceneLabel: 'Сцена 10',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-spilled',
    watch: watch1859('00:25', '05:20', '1859.11.25'),
    sprites: [linXuan('upset', 'center', true)],
    text: 'Выдохнул Чэн Сяоши медленно, выгоняя из груди остатки обжигающей, слепой дрожи, и неторопливо вернулся к залитому верстаку. Бережно, точно хрупкую стеклянную пластинку, положил он скомканный по краям бланк на сухой угол стола — подальше от блестящей в свете лампы чёрной лужи.',
    nextStepId: 's10-03',
  },
  's10-03': {
    id: 's10-03',
    sceneLabel: 'Сцена 10',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-spilled',
    watch: watch1859('00:25', '05:20', '1859.11.25'),
    sprites: [linXuan('upset', 'center', true)],
    text: 'В самом центре столешницы, под тусклым янтарным кругом света, всё ещё лежала раскрытая тетрадь. Сырые чернила уже успели обглодать край страницы, но сквозь тёмную, глянцевую плёнку всё равно проглядывала та самая торопливая, полная мальчишеского восторга строка. Сейчас она казалась насмешкой.',
    nextStepId: 's10-04',
  },
  's10-04': {
    id: 's10-04',
    sceneLabel: 'Сцена 10',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-spilled',
    watch: watch1859('00:25', '05:20', '1859.11.25'),
    sprites: [linXuan('upset', 'center', true)],
    text: 'Смотрел на неё Чэн Сяоши — и на языке будто оседала горькая, железистая оскомина. Ещё полчаса назад казалось, что в этих нескольких словах уместилась вся жизнь. Теперь они выглядели до нелепости пустыми и чужими.',
    nextStepId: 's10-05',
  },
  's10-05': {
    id: 's10-05',
    sceneLabel: 'Сцена 10',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('00:25', '05:20', '1859.11.25'),
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', false),
      linWei('thoughtful', 'задумчивый', 'right', true),
    ],
    text: 'Лин Вэй опустил взгляд на пожелтевшую страницу под собственными пальцами, вглядываясь в широкую буро-чёрную кляксу уже совсем иными глазами. С пониманием.',
    nextStepId: 's10-06',
  },
  's10-06': {
    id: 's10-06',
    sceneLabel: 'Сцена 10',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('00:25', '05:20', '1859.11.25'),
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', false),
      linWei('thoughtful', 'задумчивый', 'right', true),
    ],
    speaker: 'Лин Вэй',
    text: 'Я раньше думал, он просто случайно опрокинул чернильницу и бросил всё сгоряча..',
    nextStepId: 's10-07',
  },
  's10-07': {
    id: 's10-07',
    sceneLabel: 'Сцена 10',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('00:25', '05:20', '1859.11.25'),
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', false),
      linWei('thoughtful', 'задумчивый', 'right', true),
    ],
    text: 'Коснулся кот кончиком когтя застывшего полтора века назад развода.',
    nextStepId: 's10-08',
  },
  's10-08': {
    id: 's10-08',
    sceneLabel: 'Сцена 10',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('00:25', '05:20', '1859.11.25'),
    sprites: [
      luGuang('thoughtful', 'задумчивый', 'left', false),
      linWei('thoughtful', 'задумчивый', 'right', true),
    ],
    speaker: 'Лин Вэй',
    text: 'Нет. Пятно не промакивали.. По сырой строке намеренно провели лапой.',
    nextStepId: 's10-09',
  },
  's10-09': {
    id: 's10-09',
    sceneLabel: 'Сцена 10',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-spilled',
    watch: watch1859('00:25', '05:20', '1859.11.25'),
    sprites: [linXuan('upset', 'center', true)],
    text: 'Услышав это, Чэн Сяоши лишь коротко, горько кивнул пустому полумраку. Понял он это чувство без единого лишнего слова. Слишком уж хотелось самому смахнуть прочь эту ослеплённую, не вовремя вспыхнувшую радость.',
    nextStepId: 's10-10',
  },
  's10-10': {
    id: 's10-10',
    sceneLabel: 'Сцена 10',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-spilled',
    watch: watch1859('00:25', '05:20', '1859.11.25'),
    sprites: [linXuan('upset', 'center', true)],
    text: 'Опустил он ладонь к самому краю мокрой строчки.',
    nextStepId: 's10-11',
  },
  's10-11': {
    id: 's10-11',
    sceneLabel: 'Сцена 10',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-spilled',
    watch: watch1859('00:25', '05:20', '1859.11.25'),
    sprites: [linXuan('upset', 'center', true)],
    speaker: 'Чэн Сяоши',
    text: 'Что ж.. так даже честнее будет.',
    nextStepId: 's10-smudge',
  },
  's10-smudge': {
    id: 's10-smudge',
    sceneLabel: 'Сцена 10 · Чернильная черта #5А',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-spilled',
    watch: watch1859('00:25', '05:20', '1859.11.25'),
    sprites: [],
    hideDialogue: true,
    interactive: 'minigame-ink-smudge',
    text: '',
  },
  's10-02': {
    id: 's10-02',
    sceneLabel: 'Сцена 10',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-smudged',
    watch: watch1859('00:25', '05:20', '1859.11.25'),
    sprites: [linXuan('upset', 'center', true)],
    text: 'Пошла лапа поперёк влажной бумаги вязко и нехотя. Холодная чернильная жижа обожгла подушечки пальцев, густо впиталась в шерсть и широкой, бесповоротной полосой накрыла недописанную фразу, разом стирая и восторг, и многомесячное упрямство.',
    nextStepId: 's10-12',
  },
  's10-12': {
    id: 's10-12',
    sceneLabel: 'Сцена 10',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('00:25', '05:20', '1859.11.25'),
    sprites: [linWei('thoughtful', 'задумчивый', 'center', true)],
    speaker: 'Лин Вэй',
    text: 'Ниже, в самом конце листа, есть приписка.',
    nextStepId: 's10-13',
  },
  's10-13': {
    id: 's10-13',
    sceneLabel: 'Сцена 10',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('00:25', '05:20', '1859.11.25'),
    sprites: [linWei('thoughtful', 'задумчивый', 'center', true)],
    text: 'Он тихо перевёл дыхание и зачитал те самые строчки, с которых когда-то начался его путь к этому фотоателье.',
    nextStepId: 's10-14',
  },
  's10-14': {
    id: 's10-14',
    sceneLabel: 'Сцена 10',
    mode: 'visual_novel',
    epoch: '2026',
    backdrop: 'studio-evening',
    watch: watch1859('00:25', '05:20', '1859.11.25'),
    sprites: [linWei('thoughtful', 'задумчивый', 'center', true)],
    speaker: 'Лин Вэй',
    italic: true,
    text: '“Это того не стоит.. Чертежи я спрятал..”',
    nextStepId: 's10-15',
  },
  's10-15': {
    id: 's10-15',
    sceneLabel: 'Сцена 10',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-smudged',
    watch: watch1859('00:25', '05:20', '1859.11.25'),
    sprites: [linXuan('neutral', 'center', true)],
    text: 'Выдернул Чэн Сяоши из лужи брошенное перо, стряхнул с металлического кончика лишнюю каплю и склонился над самым низом испачканного разворота.',
    nextStepId: 's10-16',
  },
  's10-16': {
    id: 's10-16',
    sceneLabel: 'Сцена 10',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-smudged',
    watch: watch1859('00:25', '05:20', '1859.11.25'),
    sprites: [linXuan('neutral', 'center', true)],
    text: 'Пальцы ощутимо подрагивали от пробравшей до самых костей стужи, которая лихорадочно вцепилась в тело с новой силой. Стальное пёрышко царапнуло по сыроватой бумаге неровно, сбивчиво, но с каждой буквой в этом скрипе оставалось всё меньше горечи и всё больше решимости.',
    nextStepId: 's10-17',
  },
  's10-17': {
    id: 's10-17',
    sceneLabel: 'Сцена 10',
    mode: 'visual_novel',
    epoch: '1859',
    backdrop: 'workbench-smudged',
    watch: watch1859('00:45', '05:00', '1859.11.25'),
    sprites: [linXuan('neutral', 'center', true)],
    text: 'Чэн Сяоши бережно отложил перо на край верстака, когда слова поставили не менее жирную точку, чем клякса, на секунду задержав взгляд на ещё поблёскивающих в свете лампы словах, и наконец выпрямился.',
    nextStepId: 's11-text',
  },

  // =========================================================================
  // СЦЕНА 11 — Текстовые блоки сбоку: уборка чертежей и тайник (−2ч 45м → 02:15)
  // =========================================================================
  's11-text': {
    id: 's11-text',
    sceneLabel: 'Сцена 11',
    mode: 'text_quest',
    epoch: '1859',
    backdrop: 'attic-closed',
    watch: watch1859('03:30', '02:15', '1859.11.25'),
    sprites: [],
    text: 'Размазанная чернильная черта стала будто финальной в любых возможных спорах, которые могли ещё возникнуть за оставшееся время. Всё шло так, как идёт хорошо отлаженный смазанный механизм. Тишина повисла между всеми участниками, относительно спокойная, почти нормальная. Почти такая, какая и должна сопровождать звёздные ночи, с дующим в окошко прохладным, словно любопытным ветерком, что заглянул так, из дружеского интереса, проверить обстановку и дёрнуть разок за ворот рубашки – абсолютно платонически.\n\nВсем будто было известно, что теперь нужно делать. По пробормотанной устало наводке Лу Гуана Чэн Сяоши аккуратно, с бережной неторопливостью припрятал папку с расчётами и чертежами оптического прибора в потайное двойное дно секретера у стены – старого, тёмного, пахнущего старым деревом и потёртым лаком, хранящего в своём жерле тайны, недоступные случайному проходимцу и открываемые лишь тому, кто знает, куда нос свой любопытный да настойчивый настырно пропихнуть.\n\nВсё так же неспешно и сосредоточенно сложил он заляпанную по краям и сырую от чернил телеграмму, на которой чернота абсолютно безжалостно поглотила выведенные когда-то аккуратною рукой строчки адреса, пощадив в порыве некоего неясного пренебрежения лишь шапку и имя. Чэн Сяоши вложил конверт меж последних страниц дневника и вместе с уже остывшей серебряной пластинкой автопортрета, глядевшей в душу абсолютно измотанными долгой и теперь бессмысленной работой запавшими глазами, завернул плотно-плотно в чистую льняную холстину с почти благоговейным трепетом, словно это его собственная работа ушла в стол после стольких усилий и бессонных ночей, словно его собственная жизнь поменяла направление на сто восемьдесят после одного почти упущенного письма.',
    nextStepId: 's11-text-2',
  },
  's11-text-2': {
    id: 's11-text-2',
    sceneLabel: 'Сцена 11',
    mode: 'text_quest',
    epoch: '1859',
    backdrop: 'attic-closed',
    watch: watch1859('03:30', '02:15', '1859.11.25'),
    sprites: [],
    text: 'Вперёд во времени, на полтора века позже, Лин Вэй вздохнул тихо и прикрыл глаза. На секунду что-то кликнуло – знакомые тёмные стропила узнались, хоть и более освещённые сейчас, чем тогда в луче одного фонарика. Мансарда предка оказалась тем самым верхним этажом, что расстилался над Линовской гостиной и так отчаянно плакал дождём ему на самый нос во время бури.\n\nПо тихой подсказке Лин Вэя, почти затерявшейся в ночной тишине, Чэн Сяоши прошёл дальше под скошенный скат крыши и приподнял слегка край третьей доски у стропильной балки. С едва уловимым скрипом древесины открылся ему тот самый потайной кармашек, поверх которого аж через полтора века встанет тяжёлый покатый сундук, и Чэн Сяоши бережно опустил холщовый свёрток в сухое пыльное подполье.',
    nextStepId: 's12-text',
  },

  // =========================================================================
  // СЦЕНА 12 — Катсцена 8 (рассвет у окна), таймер 00:05 → 00:00 → вспышка
  // =========================================================================
  's12-text': {
    id: 's12-text',
    sceneLabel: 'Сцена 12',
    mode: 'text_quest',
    textSide: 'left',
    epoch: '1859',
    backdrop: 'cutscene-8',
    watch: watch1859('05:40', '00:05', '1859.11.25', 'flash'),
    sprites: [],
    text: 'Дорожный саквояж, потрёпанный, видавший виды, с потемневшими от времени медными застёжками и чуть просевшей после многократного использования ручкой, уже примостился у входной двери, собранный к первому утреннему дилижансу, тому, что уходил с рассветом, пока все необременённые требовательным научным гением люди ещё нежились в объятьях тёплых одеял, а улицы были пустынны и тихи, как и подобает всем нормальным городам до начала ежедневной суматохи.\n\nЧэн Сяоши прикрутил фитиль масляной лампы, и тонкий, дрожащий язычок пламени съёжился и погас, лишь огарок свечи остался гореть в глубине комнаты, пуская по стенам зыбкие, неровные тени, напоминающие чем-то призраков прошлого. Чэн подошёл к распахнутому окну, впускавшему в комнату холод и слабый запах ноябрьской сырости, и опёрся сложенными предплечьями на деревянный подоконник, шершавый и испещрённый годами зазубрин и царапин. Небо на востоке уже начинало светлеть, медленно, неохотно, словно ночь не хотела сдавать позиции после поздних приключений, желая самолично поглядеть, чем же всё-таки всё закончится.',
    nextStepId: 's12-final',
  },
  's12-final': {
    id: 's12-final',
    sceneLabel: 'Сцена 12 · Финал',
    mode: 'text_quest',
    textSide: 'left',
    epoch: '1859',
    backdrop: 'cutscene-8',
    watch: watch1859('05:45', '00:00', '1859.11.25', 'flash'),
    sprites: [],
    text: 'Лин Вэй смотрел на смену небесных красок через призму чужой памяти, и странное чувство облегчения разливалось у него в груди. Его предок не сдался и не сломался, как думалось первоначально, он лишь выбрал живые звёзды вместо далёких космических, предпочёл свои яркие огоньки, которых не видел уже очень давно.\n\nВ голове эхом отдался голос Лу Гуана: «Пять минут». Чэн Сяоши едва заметно накренил голову навстречу восходящему солнцу. Его взгляд прикован к расцветающему нежными красками небу, когда он наконец озвучил чужим голосом вопрос, мучивший ещё с самой телеграммы. «Ему суждено встретиться с роднёй?»\n\nНа это Лу Гуан уже не ответил. Стрелка часов продолжала двигаться, безразличная к чужим вопросам и судьбам, лишь выполняющая свою работу. Она доползла до нуля, и мир окутало уже знакомой белой вспышкой, выбрасывая всех троих обратно.',
  },
};

/**
 * Преобразует необязательный URL-параметр `?scene=` в валидный стартовый шаг Акта III.
 * @param sceneParam Значение query-параметра scene.
 * @returns Идентификатор шага Акта III.
 */
export function resolveInitialActThreeStep(sceneParam: string | null): ActThreeStepId {
  if (!sceneParam) {
    return 's1-01';
  }
  if (Object.prototype.hasOwnProperty.call(ACT_THREE_STEPS, sceneParam)) {
    return sceneParam as ActThreeStepId;
  }
  const aliases: Record<string, ActThreeStepId> = {
    '1': 's1-01',
    '2': 's2-01',
    '3': 's3-01',
    '4': 's4-01',
    deduction: 's4-deduction',
    '5.1': 's5-1-01',
    '5.2': 's5-2-01',
    '5.3': 's5-3-01',
    vernier: 's5-3-minigame',
    '5.4': 's5-4-01',
    prism: 's5-4-minigame',
    '5.5': 's5-5-01',
    screw: 's5-5-minigame',
    '6': 's6-01',
    '7': 's7-01',
    '8.1': 's8-1-01',
    '8.2': 's8-2-01',
    '9': 's9-01',
    '10': 's10-01',
    smudge: 's10-smudge',
    '11': 's11-text',
    '12': 's12-text',
  };
  return aliases[sceneParam] ?? 's1-01';
}
