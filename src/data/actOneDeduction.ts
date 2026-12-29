/**
 * Данные и правила интерактивной сцены дедукции («чертоги разума») для Сцены 10 Акта I.
 * Содержит стартовые узлы фактов, порождаемые при осмыслении узлы-мысли,
 * реплики осмысления, матрицу сопоставления пар и итоговый узел-вывод.
 */

/** Идентификатор любого узла на экране дедукции Сцены 10 */
export type DeductionNodeId =
  | 'attic-find'
  | 'murky-daguerreotype'
  | 'common-surname'
  | 'interrupted-mystery'
  | 'chance-to-see-face'
  | 'restore-portrait';

/** Идентификатор стартового узла, доступного для осмысления */
export type DeductionSourceNodeId = 'attic-find' | 'murky-daguerreotype';

/** Идентификатор узла-мысли, участвующего в сопоставлении пар */
export type DeductionInsightNodeId =
  | 'common-surname'
  | 'interrupted-mystery'
  | 'chance-to-see-face';

/** Тип узла дедукции для визуальной и логической дифференциации */
export type DeductionNodeKind = 'source' | 'insight' | 'conclusion';

/** Эмоция спрайта Лин Вэя на затемнённом экране дедукции */
export type DeductionSpriteMood = 'thoughtful' | 'idea';

/** Описание одного облачка-узла на холсте 1280×720 */
export interface DeductionNodeDefinition {
  /** Уникальный идентификатор узла */
  id: DeductionNodeId;
  /** Тип узла: стартовый факт, выведенная мысль или финальный вывод */
  kind: DeductionNodeKind;
  /** Заголовок облачка-узла */
  title: string;
  /** Короткая подпись категории узла */
  kicker: string;
  /** Координата центра облачка по оси X (в пикселях 1280×720) */
  x: number;
  /** Координата центра облачка по оси Y (в пикселях 1280×720) */
  y: number;
  /** Родительские узлы, от которых рисуются соединительные нити */
  parentIds: DeductionNodeId[];
}

/** Один шаг монолога при осмыслении стартового узла */
export interface DeductionComprehensionStep {
  /** Уникальный ключ шага */
  id: string;
  /** Текст внутренней мысли Лин Вэя */
  text: string;
  /** Новый узел-мысль, который появляется на экране одновременно с этой репликой */
  unlocksNodeId: DeductionInsightNodeId;
}

/** Результат сопоставления двух узлов-мыслей */
export interface DeductionPairResolution {
  /** Признак верной логической связки */
  isCorrect: boolean;
  /** Текст реакции Лин Вэя в диалоговом окне */
  text: string;
  /** Эмоция спрайта Лин Вэя во время реакции */
  spriteMood: DeductionSpriteMood;
  /** Идентификатор открываемого узла-вывода (только при верной связке) */
  unlocksConclusionId?: 'restore-portrait';
}

/** Полный список узлов сцены дедукции Сцены 10 с координатами без перекрытия спрайта, HUD и диалога */
export const ACT_ONE_DEDUCTION_NODES: Record<DeductionNodeId, DeductionNodeDefinition> = {
  'attic-find': {
    id: 'attic-find',
    kind: 'source',
    title: 'Находка с чердака',
    kicker: 'Стартовый узел',
    x: 235,
    y: 175,
    parentIds: [],
  },
  'murky-daguerreotype': {
    id: 'murky-daguerreotype',
    kind: 'source',
    title: 'Мутный дагеротип',
    kicker: 'Стартовый узел',
    x: 1045,
    y: 185,
    parentIds: [],
  },
  'common-surname': {
    id: 'common-surname',
    kind: 'insight',
    title: 'Общая фамилия и дом',
    kicker: 'Мысль · сопоставить',
    x: 195,
    y: 335,
    parentIds: ['attic-find'],
  },
  'interrupted-mystery': {
    id: 'interrupted-mystery',
    kind: 'insight',
    title: 'Тайна оборванных записей',
    kicker: 'Мысль · сопоставить',
    x: 315,
    y: 468,
    parentIds: ['attic-find'],
  },
  'chance-to-see-face': {
    id: 'chance-to-see-face',
    kind: 'insight',
    title: 'Шанс увидеть лицо',
    kicker: 'Мысль · сопоставить',
    x: 1020,
    y: 375,
    parentIds: ['murky-daguerreotype'],
  },
  'restore-portrait': {
    id: 'restore-portrait',
    kind: 'conclusion',
    title: 'Отреставрировать портрет предка',
    kicker: 'Вывод',
    x: 640,
    y: 112,
    parentIds: ['common-surname', 'chance-to-see-face'],
  },
};

/** Стартовые узлы, отображаемые сразу при запуске интерактива дедукции */
export const DEDUCTION_INITIAL_NODE_IDS: DeductionNodeId[] = [
  'attic-find',
  'murky-daguerreotype',
];

/** Последовательности мыслей при осмыслении каждого стартового узла */
export const DEDUCTION_COMPREHENSION_STEPS: Record<
  DeductionSourceNodeId,
  DeductionComprehensionStep[]
> = {
  'attic-find': [
    {
      id: 'attic-find-1',
      unlocksNodeId: 'common-surname',
      text: 'Фамилия Лин на форзаце, наш старый дом, в котором семья живёт уже не первое поколение, да ещё и тайник прямо под чердачной половицей. Совпадение? Да ну, сказки.. Лин Сюань почти наверняка мой предок. Только вот почему ни бабушка, ни дедушка никогда не заикались, что у нас в роду был настоящий учёный?',
    },
    {
      id: 'attic-find-2',
      unlocksNodeId: 'interrupted-mystery',
      text: 'И горел он делом два года, выверял каждую угловую секунду — и вдруг всё перечеркнул. Тут явно зарыто что-то посерьёзнее простой усталости..',
    },
  ],
  'murky-daguerreotype': [
    {
      id: 'murky-daguerreotype-1',
      unlocksNodeId: 'chance-to-see-face',
      text: 'Самому к этой пластине лучше и близко не подходить — одно неловкое движение, и прощай, старое серебро. Но ведь сейчас не девятнадцатый век всё-таки! В толковой мастерской снимок могут бережно почистить, вытянуть контраст или отсканировать под нужным светом.. Шанс разглядеть и фон, и самого незнакомца всё-таки есть.',
    },
  ],
};

/**
 * Формирует каноничный ключ пары из двух узлов-мыслей независимо от порядка выбора.
 * @param firstId Первый узел-мысль.
 * @param secondId Второй узел-мысль.
 * @returns Отсортированный строковый ключ пары.
 */
export function getDeductionPairKey(
  firstId: DeductionInsightNodeId,
  secondId: DeductionInsightNodeId,
): string {
  return [firstId, secondId].sort().join('+');
}

/**
 * Проверяет логическую связку между двумя выбранными узлами-мыслями в Сцене 10.
 * @param firstId Первый выбранный узел-мысль.
 * @param secondId Второй выбранный узел-мысль.
 * @returns Результат проверки связки: верная ли она, текст реакции и эмоция спрайта.
 */
export function resolveDeductionPair(
  firstId: DeductionInsightNodeId,
  secondId: DeductionInsightNodeId,
): DeductionPairResolution {
  const pairKey = getDeductionPairKey(firstId, secondId);

  // Верная связка: Общая фамилия и дом + Шанс увидеть лицо → Отреставрировать портрет предка
  if (pairKey === 'chance-to-see-face+common-surname') {
    return {
      isCorrect: true,
      spriteMood: 'idea',
      unlocksConclusionId: 'restore-portrait',
      text: 'Вот оно! Если Лин Сюань и правда из наших, то первым делом нужно вернуть снимку чёткость. Увижу его морду — смогу и со старыми безымянными карточками из семейного альбома сверить, и понять наконец, с кем вообще имею дело.',
    };
  }

  // Ошибка 1: Тайна оборванных записей + Шанс увидеть лицо
  if (pairKey === 'chance-to-see-face+interrupted-mystery') {
    return {
      isCorrect: false,
      spriteMood: 'thoughtful',
      text: 'Не-а, мимо.. Сам дагеротип мне не расскажет, что там было нацарапано в той телеграмме. Сначала бы вообще убедиться, кто именно на пластине и действительно ли это мой предок.',
    };
  }

  // Ошибка 2: Общая фамилия и дом + Тайна оборванных записей
  return {
    isCorrect: false,
    spriteMood: 'thoughtful',
    text: 'То, что он, скорее всего, мой предок, никак не объясняет, почему он всё бросил..',
  };
}
