/**
 * Чистая логика вычисления активного шага пошагового обучения для экрана дедукции Сцены 10 Акта I.
 * Проводит игрока через 4 последовательных клика (две стартовые находки + верная пара мыслей),
 * гарантируя безопасное позиционирование карточки подсказки внутри 1280×720 кадра без обрезки краёв.
 */
import type {
  DeductionInsightNodeId,
  DeductionNodeId,
  DeductionSourceNodeId,
} from '../data/actOneDeduction';

/** Направление стрелки-указателя карточки подсказки к целевому облаку */
export type DeductionTutorialArrow = 'up';

/** Описание активного шага пошагового обучения дедукции */
export interface DeductionTutorialStep {
  /** Номер текущего шага (1..4) */
  stepNumber: number;
  /** Общее число шагов обучения */
  totalSteps: number;
  /** Идентификатор целевого облака, на которое нужно нажать прямо сейчас */
  targetNodeId: DeductionNodeId;
  /** Короткий заголовок шага обучения */
  title: string;
  /** Понятная подсказка, куда нажать и что произойдёт */
  description: string;
  /** Позиция центра карточки подсказки по горизонтали на 1280×720 холсте */
  tipLeftPx: number;
  /** Позиция верхнего края карточки подсказки на 1280×720 холсте */
  tipTopPx: number;
  /** Направление стрелки карточки в сторону целевого узла */
  arrow: DeductionTutorialArrow;
}

/**
 * Вычисляет текущий шаг пошагового обучения дедукции на основе реального состояния графа Сцены 10.
 * Возвращает null, если итоговый вывод уже сформирован (он подаётся автоматически после реплики).
 * @param params Осмысленные стартовые узлы, выбранная мысль и флаг готовности итогового вывода.
 * @returns Конфигурация активного шага обучения или null.
 */
export function resolveActOneDeductionTutorialStep(params: {
  comprehendedIds: DeductionSourceNodeId[];
  selectedInsightId: DeductionInsightNodeId | null;
  conclusionUnlocked: boolean;
}): DeductionTutorialStep | null {
  const { comprehendedIds, selectedInsightId, conclusionUnlocked } = params;

  // После верной связки вывод подаётся автоматически — обучение завершено
  if (conclusionUnlocked) {
    return null;
  }

  const comprehendedSet = new Set<DeductionSourceNodeId>(comprehendedIds);

  // Шаг 1: ещё не осмыслено ни одной находки — начинаем с «Находки с чердака»
  if (comprehendedSet.size === 0) {
    return {
      stepNumber: 1,
      totalSteps: 4,
      targetNodeId: 'attic-find',
      title: 'Осмысли первую находку',
      description:
        'Нажми на янтарное облако «Находка с чердака» — Лин Вэй разберёт улику и выведет новые мысли.',
      tipLeftPx: 235,
      tipTopPx: 244,
      arrow: 'up',
    };
  }

  // Шаг 2: осталась вторая стартовая находка (обычно «Мутный дагеротип»)
  if (comprehendedSet.size === 1) {
    const remainingSource: DeductionSourceNodeId = comprehendedSet.has('attic-find')
      ? 'murky-daguerreotype'
      : 'attic-find';
    const isPhoto = remainingSource === 'murky-daguerreotype';

    return {
      stepNumber: 2,
      totalSteps: 4,
      targetNodeId: remainingSource,
      title: 'Разбери вторую находку',
      description: isPhoto
        ? 'Отлично! Разобранный факт потускнел. Теперь нажми на «Мутный дагеротип», чтобы открыть оставшуюся мысль.'
        : 'Отлично! Разобранный факт потускнел. Теперь нажми на «Находка с чердака», чтобы открыть оставшиеся мысли.',
      tipLeftPx: isPhoto ? 1045 : 235,
      tipTopPx: isPhoto ? 254 : 244,
      arrow: 'up',
    };
  }

  // Шаг 3: обе находки осмыслены, пора выбрать первую мысль для связки
  if (!selectedInsightId) {
    return {
      stepNumber: 3,
      totalSteps: 4,
      targetNodeId: 'common-surname',
      title: 'Выбери первую мысль',
      description:
        'Чтобы прийти к выводу, свяжи два подходящих синих облака. Сначала нажми на «Общая фамилия и дом».',
      tipLeftPx: 210,
      tipTopPx: 404,
      arrow: 'up',
    };
  }

  // Шаг 4: первая мысль выбрана — ведём к парной мысли для верной связки
  if (selectedInsightId === 'chance-to-see-face') {
    return {
      stepNumber: 4,
      totalSteps: 4,
      targetNodeId: 'common-surname',
      title: 'Замкни логическую связку',
      description:
        'Первый узел выбран! Теперь нажми на «Общая фамилия и дом» — две мысли сложатся в готовый вывод.',
      tipLeftPx: 210,
      tipTopPx: 404,
      arrow: 'up',
    };
  }

  return {
    stepNumber: 4,
    totalSteps: 4,
    targetNodeId: 'chance-to-see-face',
    title: 'Замкни логическую связку',
    description:
      'Первый узел подсвечен! Теперь нажми на «Шанс увидеть лицо» — вместе эти две мысли сложатся в идею.',
    tipLeftPx: 1020,
    tipTopPx: 444,
    arrow: 'up',
  };
}
