/**
 * Конфигурация интерактивной фонтейнской дедукции (Интерактив #2) в Сцене 4 Акта III.
 * Объединяет наблюдения Сяоши из мансарды 1859 года, развороты дневника Лин Сюаня в 2026 году
 * и осмотр дагеротипа из Акта I, чтобы точно определить точку входа (17:45, 24 ноября 1859 года)
 * и запустить 12-часовой таймер до рассвета.
 */

/** Идентификатор стартового факта на доске дедукции Акта III */
export type ActThreeDeductionSourceId = 'attic-1859' | 'diary-2026';

/** Идентификатор сопоставляемого узла-мысли (включая стартовый дагеротип и промежуточные выводы) */
export type ActThreeDeductionInsightId =
  | 'daguerreotype'
  | 'pocket-watch'
  | 'camera-mercury'
  | 'unopened-letters'
  | 'nov-24-entry'
  | 'photo-at-sunset'
  | 'time-1745'
  | 'date-nov-24';

/** Идентификатор финального узла-вывода */
export type ActThreeDeductionConclusionId = 'start-1745-nov24';

/** Полный идентификатор любого узла на доске дедукции Сцены 4 Акта III */
export type ActThreeDeductionNodeId =
  | ActThreeDeductionSourceId
  | ActThreeDeductionInsightId
  | ActThreeDeductionConclusionId;

/** Описание одного облачка-узла на 16:9 экране дедукции Акта III */
export interface ActThreeDeductionNode {
  /** Уникальный идентификатор узла */
  id: ActThreeDeductionNodeId;
  /** Роль узла: стартовый источник, мысль для сопоставления или итоговый вывод */
  kind: 'source' | 'insight' | 'conclusion';
  /** Короткий заголовок внутри облачка */
  title: string;
  /** Краткое пояснение смысла факта */
  detail: string;
  /** Горизонтальная координата центра облачка на 1280×720 холсте */
  x: number;
  /** Вертикальная координата центра облачка на 1280×720 холсте */
  y: number;
}

/** Описание разворота дневника, доступного для выбора при осмыслении узла «Дневник Лин Сюаня (2026)» */
export interface ActThreeDiaryChoiceSpread {
  /** Номер разворота (1–4) */
  index: 1 | 2 | 3 | 4;
  /** Заголовок разворота */
  title: string;
  /** Датировка и ключевой фрагмент текста разворота */
  excerpt: string;
  /** Дополнительная пометка на полях (соответствует развороту дневника) */
  marginNote: string;
  /** Является ли этот разворот верной уликой для датировки входа */
  isCorrect: boolean;
  /** Отклик Лин Вэя при попытке выбрать данный разворот */
  feedback: string;
}

/** Результат верной связки двух узлов-мыслей на доске дедукции Акта III */
export interface ActThreeDeductionPairMatch {
  /** Первый узел пары */
  first: ActThreeDeductionInsightId;
  /** Второй узел пары */
  second: ActThreeDeductionInsightId;
  /** Новый узел, который открывается на доске после связки */
  unlocks: ActThreeDeductionInsightId | ActThreeDeductionConclusionId;
  /** Кто озвучивает догадку */
  speaker: string;
  /** Текст логической связки */
  thought: string;
}

/** Главный вопрос фонтейнской дедукции в Сцене 4 Акта III */
export const ACT_THREE_DEDUCTION_QUESTION =
  'Когда именно мы оказались и сколько времени у нас в запасе?';

/** Стартовые узлы, открытые в начале экрана дедукции (3 шт.) */
export const ACT_THREE_DEDUCTION_INITIAL_NODES: ActThreeDeductionNodeId[] = [
  'attic-1859',
  'diary-2026',
  'daguerreotype',
];

/** Все узлы графа дедукции Сцены 4 Акта III и их координаты на 1280×720 холсте */
export const ACT_THREE_DEDUCTION_NODES: Record<ActThreeDeductionNodeId, ActThreeDeductionNode> = {
  'attic-1859': {
    id: 'attic-1859',
    kind: 'source',
    title: 'Осмотр мансарды (1859)',
    detail: 'Детали, которые перечислил Сяоши на верстаке в 1859 году.',
    x: 248,
    y: 158,
  },
  'diary-2026': {
    id: 'diary-2026',
    kind: 'source',
    title: 'Дневник Лин Сюаня (2026)',
    detail: 'Записная книжка предка в лапах Вязеля на прилавке фотоателье.',
    x: 1032,
    y: 158,
  },
  daguerreotype: {
    id: 'daguerreotype',
    kind: 'insight',
    title: 'Дагеротип',
    detail: 'Из Сцены 9.1: старинный снимок на посеребрённой пластине, требующий дневного света.',
    x: 222,
    y: 312,
  },
  'pocket-watch': {
    id: 'pocket-watch',
    kind: 'insight',
    title: 'Карманные часы на столе',
    detail: 'Стрелки на циферблате показывают ровно 5:45, но не понятно, утра или вечера.',
    x: 238,
    y: 454,
  },
  'camera-mercury': {
    id: 'camera-mercury',
    kind: 'insight',
    title: 'Камера и тёплая ртутная баня',
    detail: 'Объектив только что закрыли крышкой, чугунная баня над спиртовкой ещё тёплая, прибор у окна не тронут.',
    x: 472,
    y: 258,
  },
  'unopened-letters': {
    id: 'unopened-letters',
    kind: 'insight',
    title: 'Стопка нераспечатанных писем',
    detail: 'На краю верстака пылится пачка нетронутых конвертов со штемпелями.',
    x: 1020,
    y: 312,
  },
  'nov-24-entry': {
    id: 'nov-24-entry',
    kind: 'insight',
    title: 'Запись от 24 ноября',
    detail: 'В записи от 24 ноября 1859 года Лин Сюань описывает безлунную ночь новолуния, выставленный у окна прибор и всё отложенное «на потом».',
    x: 1018,
    y: 454,
  },
  'photo-at-sunset': {
    id: 'photo-at-sunset',
    kind: 'insight',
    title: 'Снимок проявлен на закате',
    detail: 'Для дагеротипа нужен дневной свет, а ртутная баня ещё тёплая — автопортрет сняли на исходе заката.',
    x: 476,
    y: 388,
  },
  'time-1745': {
    id: 'time-1745',
    kind: 'insight',
    title: 'Время: 17:45 вечера',
    detail: 'Портрет снят на закате, ночные наблюдения не начались — 5:45 на часах означают 17:45.',
    x: 492,
    y: 508,
  },
  'date-nov-24': {
    id: 'date-nov-24',
    kind: 'insight',
    title: 'Дата: 24 ноября 1859 года',
    detail: 'Нетронутая с 18 ноября почта и план пуска в новолуние подтверждают сегодняшнее число.',
    x: 804,
    y: 508,
  },
  'start-1745-nov24': {
    id: 'start-1745-nov24',
    kind: 'conclusion',
    title: 'Старт: 17:45, 24 ноября 1859 (12 часов до рассвета)',
    detail: 'Впереди ровно двенадцать часов до рассвета в 05:45 25 ноября.',
    x: 640,
    y: 126,
  },
};

/** Четыре разворота дневника Лин Сюаня для выбора улики в Этапе 1 дедукции Акта III (синхронны с ACT_ONE_DIARY_SPREADS) */
export const ACT_THREE_DIARY_SPREAD_CHOICES: ActThreeDiaryChoiceSpread[] = [
  {
    index: 1,
    title: 'Разворот 1 · 12 ноября 1859',
    excerpt:
      '«Завел ныне тетрадь совершенно новую… Два года трудов, бессчётных переделок да бессонных ночей — часовой привод мой наконец-то обрёл плавность должную. До новолуния остаётся менее двух недель».',
    marginNote: 'Начало тетради и ожидание новолуния почти за две недели вперёд.',
    isCorrect: false,
    feedback:
      'Нет, это запись от 12 ноября — совсем ранние заметки, до новолуния остаётся почти две недели.',
  },
  {
    index: 2,
    title: 'Разворот 2 · 19 ноября 1859',
    excerpt:
      '«Расчёты почти сошлись, шестерни выверены… Но при всякой проверке выползает крошечная, издевательская погрешность — каких-то две угловые секунды!»',
    marginNote: 'Поиски погрешности в две угловые секунды за пять дней до новолуния.',
    isCorrect: false,
    feedback:
      'Не подходит — 19 ноября Лин Сюань ещё борется с погрешностью и не выставлял прибор на ночную съёмку.',
  },
  {
    index: 3,
    title: 'Разворот 3 · 23 ноября 1859',
    excerpt:
      '«Услышало Небо! Ветер переменился к полудню, разогнал тучи мокрые, вымел небо до звонкой чистоты… К завтрашнему вечеру обещает встать идеальная, прозрачная темень».',
    marginNote: 'Канун новолуния — ясная ночь только обещана «к завтрашнему вечеру».',
    isCorrect: false,
    feedback:
      'Близко, но это ещё 23 ноября — здесь он только ждёт ясного неба «к завтрашнему вечеру». Нужная запись на следующем развороте.',
  },
  {
    index: 4,
    title: 'Разворот 4 · 24–25 ноября 1859',
    excerpt:
      '«24 ноября 1859 года. Наступила наконец та самая ночь… Прибор выставлен у окна, линзы протёрты до хрустального блеска… столько всего отложенного на “потом” — и всё сие ныне обретает смысл».',
    marginNote: 'Левая страница — ночь 24 ноября 1859 года и выставленный у окна прибор.',
    isCorrect: true,
    feedback:
      'Вот оно! На левой странице — запись от 24 ноября 1859 года: ясная безлунная ночь новолуния, выставленный у окна прибор и всё отложенное «на потом». Именно в этот вечер мы и попали.',
  },
];

/** Все 4 верные связки Этапа 2 дедукции Акта III */
export const ACT_THREE_DEDUCTION_MATCHES: ActThreeDeductionPairMatch[] = [
  {
    first: 'daguerreotype',
    second: 'camera-mercury',
    unlocks: 'photo-at-sunset',
    speaker: 'Лин Вэй',
    thought:
      'Для дагеротипа необходим естественный дневной свет, а чугунная ртутная баня над спиртовкой всё ещё тёплая. Значит, автопортрет сняли и проявили на самом исходе заката, а не в предрассветной темноте.',
  },
  {
    first: 'pocket-watch',
    second: 'photo-at-sunset',
    unlocks: 'time-1745',
    speaker: 'Лин Вэй',
    thought:
      'Раз снимок сделали на закате, а ночные наблюдения ещё не начинались — 5:45 на карманных часах это точно 17:45 вечера.',
  },
  {
    first: 'unopened-letters',
    second: 'nov-24-entry',
    unlocks: 'date-nov-24',
    speaker: 'Лин Вэй',
    thought:
      'Стопка нераспечатанных писем за последнюю неделю на краю верстака и запись от 24 ноября про всё отложенное «на потом» и ночной пуск в новолуние полностью сходятся. Сегодня 24 ноября 1859 года.',
  },
  {
    first: 'date-nov-24',
    second: 'time-1745',
    unlocks: 'start-1745-nov24',
    speaker: 'Лин Вэй',
    thought:
      'Всё сходится! Старт погружения — 17:45 вечера 24 ноября 1859 года. В запасе ровно двенадцать часов до рассвета в 05:45.',
  },
];

/**
 * Формирует нормализованный ключ пары узлов (независимо от порядка выбора).
 * @param a Первый узел пары.
 * @param b Второй узел пары.
 * @returns Строковый ключ вида 'idA|idB'.
 */
export function getActThreeDeductionPairKey(
  a: ActThreeDeductionInsightId,
  b: ActThreeDeductionInsightId,
): string {
  return a < b ? `${a}|${b}` : `${b}|${a}`;
}

/**
 * Ищет верное сопоставление для пары выбранных узлов дедукции Акта III.
 * @param a Первый узел пары.
 * @param b Второй узел пары.
 * @returns Объект совпадения или null, если связка ошибочна.
 */
export function findActThreeDeductionMatch(
  a: ActThreeDeductionInsightId,
  b: ActThreeDeductionInsightId,
): ActThreeDeductionPairMatch | null {
  const key = getActThreeDeductionPairKey(a, b);
  return (
    ACT_THREE_DEDUCTION_MATCHES.find(
      (match) => getActThreeDeductionPairKey(match.first, match.second) === key,
    ) ?? null
  );
}

/**
 * Возвращает точную реакцию на ошибочную пару узлов в дедукции Акта III.
 * @param a Первый узел пары.
 * @param b Второй узел пары.
 * @returns Текст отклика для диалогового окна.
 */
export function getActThreeWrongPairFeedback(
  a: ActThreeDeductionInsightId,
  b: ActThreeDeductionInsightId,
): string {
  const key = getActThreeDeductionPairKey(a, b);
  if (key === getActThreeDeductionPairKey('pocket-watch', 'nov-24-entry')) {
    return 'По одной только записи не понять, утра сейчас 5:45 или вечера — сначала нужно выяснить, когда именно сделали снимок.';
  }
  if (key === getActThreeDeductionPairKey('daguerreotype', 'pocket-watch')) {
    return 'Сам по себе снимок и циферблат ещё не доказывают, закат сейчас или рассвет — нужно учесть состояние камеры и ртутной бани на верстаке.';
  }
  if (key === getActThreeDeductionPairKey('unopened-letters', 'pocket-watch')) {
    return 'Стопка писем поможет установить число месяца, но время суток по штемпелям не определить.';
  }
  return 'Эти две детали напрямую не складываются — попробуйте сопоставить факты про проявку снимка, часы или дату записи в дневнике.';
}
