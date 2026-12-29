/**
 * Сценарные шаги прототипа Акта II для маршрута /act-2.
 * Вынесены в отдельный модуль по принципу SRP, чтобы страница ActTwoPage
 * отвечала только за состояние прохождения и рендер, а тексты, режимы подачи,
 * спрайты и структура переходов Акта II хранились изолированно.
 */
import type { GameSceneMode, GameSpriteItem } from '../types/game';
import {
  getLinWeiSpriteSrc,
  getLuGuangSpriteSrc,
  getXiaoShiSpriteSrc,
} from './gameCharacterSprites';

/** Готовая 16:9 катсцена пробуждения Лин Вэя в постели (используется в Сцене 1 Акта II) */
export const ACT_TWO_BEDROOM_BG = '/assets/aistudio/image_e5247d41.png';

/** Готовый 16:9 фон дневной гостиной дома Лин Вэя (используется в Сцене 2 Акта II) */
export const ACT_TWO_LIVING_ROOM_BG = '/assets/aistudio/______________84f5f930.png';

/** Готовая 16:9 катсцена утренней прогулки Лин Вэя к фотоателье «Время» (используется в Сцене 3 Акта II) */
export const ACT_TWO_STREET_BG = '/assets/aistudio/image_b7ea5cb8.png';

/** Готовый 16:9 утренний фон интерьера фотоателье «Время» (используется в Сцене 4 Акта II и начале Акта III) */
export const ACT_TWO_STUDIO_BG = '/assets/aistudio/703.1_41b37b04.png';

/** Идентификатор шага интерактивного прототипа Акта II */
export type ActTwoStepId =
  | 'intro'
  | 'block-1'
  | 'scene-1-action'
  | 'scene-2-01'
  | 'scene-2-02'
  | 'scene-2-03'
  | 'scene-2-04'
  | 'scene-2-05'
  | 'scene-2-06'
  | 'scene-2-07'
  | 'scene-2-08'
  | 'scene-2-action'
  | 'scene-3-01'
  | 'scene-3-02'
  | 'scene-4-01'
  | 'scene-4-02'
  | 'scene-4-03'
  | 'scene-4-04'
  | 'scene-4-05'
  | 'scene-4-06'
  | 'scene-4-07'
  | 'scene-4-08'
  | 'scene-4-09'
  | 'scene-4-10'
  | 'scene-4-11'
  | 'scene-4-12'
  | 'scene-4-13'
  | 'scene-4-14'
  | 'scene-4-15'
  | 'scene-4-16'
  | 'scene-4-17'
  | 'scene-4-18'
  | 'scene-4-19'
  | 'scene-4-20'
  | 'scene-4-21'
  | 'scene-4-22'
  | 'scene-4-23'
  | 'scene-4-24'
  | 'scene-4-25'
  | 'scene-4-26'
  | 'scene-4-27'
  | 'scene-4-28'
  | 'scene-4-29'
  | 'scene-4-30'
  | 'scene-4-31'
  | 'scene-4-32'
  | 'scene-4-33'
  | 'scene-4-34'
  | 'scene-4-35'
  | 'scene-4-36'
  | 'scene-4-37'
  | 'scene-4-38'
  | 'scene-4-39'
  | 'scene-4-40'
  | 'scene-4-41'
  | 'scene-4-42'
  | 'scene-4-43'
  | 'scene-4-44'
  | 'scene-4-45'
  | 'scene-4-46'
  | 'scene-4-47'
  | 'scene-4-48'
  | 'scene-4-49'
  | 'scene-4-50'
  | 'scene-4-51'
  | 'scene-4-52'
  | 'scene-4-53'
  | 'scene-4-action'
  | 'scene-5-01'
  | 'scene-5-02';

/** Описание одного последовательного шага прохождения Акта II */
export interface ActTwoStep {
  /** Уникальный идентификатор шага (служит также якорем автосохранения) */
  id: ActTwoStepId;
  /** Режим отображения текста: по центру экрана, сбоку или нижняя плашка новеллы */
  mode: GameSceneMode;
  /** Имя говорящего (для реплик и мыслей в режиме новеллы; для повествования не задаётся) */
  speaker?: string;
  /** Курсивное оформление текста (для внутренних мыслей персонажа) */
  italic?: boolean;
  /** Скрывать ли нижнюю диалоговую плашку (например, при выборе действия поверх сцены) */
  hideDialogue?: boolean;
  /** Текст абзацев или реплики текущего шага */
  text: string;
  /** Спрайты персонажей, отображаемые на данном шаге */
  sprites: GameSpriteItem[];
  /** Идентификатор следующего шага (если переход линейный) */
  nextStepId?: ActTwoStepId;
}

/** Отображаемые имена персонажей Акта II в заголовке диалогового окна новеллы */
const PROTAGONIST_TITLE = 'Лин Вэй';
const XIAOSHI_TITLE = 'Чэн Сяоши';
const LUGUANG_TITLE = 'Лу Гуан';

/** Поддерживаемые эмоции Лин Вэя в Акте II */
type LinWeiActTwoMood = 'upset' | 'neutral' | 'warm-smirk' | 'thoughtful';

/** Поддерживаемые эмоции Чэн Сяоши в Акте II */
type XiaoShiActTwoMood = 'neutral' | 'curious' | 'happy';

/** Поддерживаемые эмоции Лу Гуана в Акте II */
type LuGuangActTwoMood = 'neutral' | 'thoughtful' | 'sighing';

/** Человекочитаемые подписи эмоций Лин Вэя для плейсхолдера спрайта */
const LINWEI_MOOD_LABELS: Record<LinWeiActTwoMood, string> = {
  upset: 'расстроенный · слой спрайта',
  neutral: 'обычный · слой спрайта',
  'warm-smirk': 'с тёплой усмешкой · слой спрайта',
  thoughtful: 'задумчивый · слой спрайта',
};

/** Человекочитаемые подписи эмоций Чэн Сяоши для плейсхолдера спрайта */
const XIAOSHI_MOOD_LABELS: Record<XiaoShiActTwoMood, string> = {
  neutral: 'обычный · слой спрайта',
  curious: 'заинтересованный · слой спрайта',
  happy: 'радостный · слой спрайта',
};

/** Человекочитаемые подписи эмоций Лу Гуана для плейсхолдера спрайта */
const LUGUANG_MOOD_LABELS: Record<LuGuangActTwoMood, string> = {
  neutral: 'обычный · слой спрайта',
  thoughtful: 'задумчивый · слой спрайта',
  sighing: 'вздыхающий · слой спрайта',
};

/**
 * Создаёт спрайт Лин Вэя (Вязеля) для слоя z-index: 30.
 * Использует стабильный ID персонажа, чтобы смена эмоции не пересоздавала DOM-узел спрайта.
 * @param moodKey Код эмоции персонажа.
 * @param moodLabel Подпись эмоции на плейсхолдере до загрузки финального PNG-спрайта.
 * @param position Позиция спрайта в кадре.
 * @param active Выделен ли персонаж как активный говорящий/фокус кадра.
 * @returns Описание спрайта Лин Вэя.
 */
function linWeiSpriteItem(
  moodKey: LinWeiActTwoMood,
  moodLabel: string = LINWEI_MOOD_LABELS[moodKey],
  position: GameSpriteItem['position'] = 'center',
  active = true,
): GameSpriteItem {
  return {
    id: 'linwei-act2',
    name: PROTAGONIST_TITLE,
    src: getLinWeiSpriteSrc(moodKey),
    moodLabel,
    position,
    active,
  };
}

/**
 * Создаёт спрайт Чэн Сяоши для слоя z-index: 30.
 * @param moodKey Код эмоции персонажа.
 * @param position Позиция спрайта в кадре.
 * @param active Выделен ли персонаж как активный говорящий/фокус кадра.
 * @returns Описание спрайта Чэн Сяоши.
 */
function xiaoShiSpriteItem(
  moodKey: XiaoShiActTwoMood,
  position: GameSpriteItem['position'] = 'left-inner',
  active = true,
): GameSpriteItem {
  return {
    id: 'xiaoshi-act2',
    name: XIAOSHI_TITLE,
    // Пока загружен только обычный спрайт Чэн Сяоши, используем его для всех эмоций без плейсхолдера
    src: getXiaoShiSpriteSrc(moodKey) ?? getXiaoShiSpriteSrc('neutral'),
    moodLabel: XIAOSHI_MOOD_LABELS[moodKey],
    position,
    active,
  };
}

/**
 * Создаёт спрайт Лу Гуана для слоя z-index: 30 (отзеркален по горизонтали лицом к Лин Вэю).
 * @param moodKey Код эмоции персонажа.
 * @param position Позиция спрайта в кадре.
 * @param active Выделен ли персонаж как активный говорящий/фокус кадра.
 * @returns Описание спрайта Лу Гуана.
 */
function luGuangSpriteItem(
  moodKey: LuGuangActTwoMood,
  position: GameSpriteItem['position'] = 'left-outer',
  active = true,
): GameSpriteItem {
  return {
    id: 'luguang-act2',
    name: LUGUANG_TITLE,
    src: getLuGuangSpriteSrc(moodKey),
    moodLabel: LUGUANG_MOOD_LABELS[moodKey],
    position,
    active,
    flipX: true,
  };
}

/**
 * Формирует одиночный центральный спрайт Лин Вэя (для Сцены 2 в гостиной).
 * @param moodKey Код эмоции.
 * @param moodLabel Подпись эмоции.
 * @returns Массив из одного спрайта.
 */
function protagonistSprite(
  moodKey: LinWeiActTwoMood,
  moodLabel: string = LINWEI_MOOD_LABELS[moodKey],
): GameSpriteItem[] {
  return [linWeiSpriteItem(moodKey, moodLabel, 'center', true)];
}

/**
 * Формирует постоянную композицию из всех трёх персонажей в фотоателье (Сцена 4):
 * Лу Гуан и Чэн Сяоши стоят парой слева рядом друг с другом (с лёгким нахлёстом),
 * а Лин Вэй — напротив них справа.
 * @param luGuangMood Текущая эмоция Лу Гуана.
 * @param xiaoShiMood Текущая эмоция Чэн Сяоши.
 * @param linWeiMood Текущая эмоция Лин Вэя.
 * @param focus Кто сейчас в активном фокусе ('all' | 'luguang' | 'xiaoshi' | 'linwei' | 'duo').
 * @returns Массив из всех трёх спрайтов Сцены 4.
 */
function studioSceneSprites(
  luGuangMood: LuGuangActTwoMood,
  xiaoShiMood: XiaoShiActTwoMood,
  linWeiMood: LinWeiActTwoMood,
  focus: 'all' | 'luguang' | 'xiaoshi' | 'linwei' | 'duo',
): GameSpriteItem[] {
  return [
    luGuangSpriteItem(
      luGuangMood,
      'left-outer',
      focus === 'all' || focus === 'luguang' || focus === 'duo',
    ),
    xiaoShiSpriteItem(
      xiaoShiMood,
      'left-inner',
      focus === 'all' || focus === 'xiaoshi' || focus === 'duo',
    ),
    linWeiSpriteItem(
      linWeiMood,
      LINWEI_MOOD_LABELS[linWeiMood],
      'right',
      focus === 'all' || focus === 'linwei',
    ),
  ];
}

/**
 * Проверяет, относится ли шаг Акта II к утренней гостиной (Сцена 2 и её финальное действие).
 * @param stepId Идентификатор текущего шага Акта II.
 * @returns true, если шаг отображается на фоне утренней гостиной.
 */
export function isActTwoLivingRoomStep(stepId: ActTwoStepId): boolean {
  return stepId.startsWith('scene-2-');
}

/**
 * Проверяет, относится ли шаг Акта II к утренней прогулке по переулкам к фотоателье «Время» (Сцена 3).
 * @param stepId Идентификатор текущего шага Акта II.
 * @returns true, если шаг относится к Сцене 3.
 */
export function isActTwoStreetStep(stepId: ActTwoStepId): boolean {
  return stepId.startsWith('scene-3-');
}

/**
 * Проверяет, относится ли шаг Акта II к интерьеру фотоателье «Время» (Сцена 4 и её финальное действие).
 * @param stepId Идентификатор текущего шага Акта II.
 * @returns true, если шаг относится к Сцене 4.
 */
export function isActTwoStudioStep(stepId: ActTwoStepId): boolean {
  return stepId.startsWith('scene-4-');
}

/**
 * Проверяет, относится ли шаг Акта II к финальной катсцене хлопка и белой вспышки (Сцена 5).
 * @param stepId Идентификатор текущего шага Акта II.
 * @returns true, если шаг относится к Сцене 5.
 */
export function isActTwoClimaxStep(stepId: ActTwoStepId): boolean {
  return stepId.startsWith('scene-5-');
}

/** Последовательные шаги Акта II: Сцена 1 (+ действие) → Сцена 2 (+ действие) → Сцена 3 → Сцена 4 (+ действие) → Сцена 5 */
export const ACT_TWO_STEPS: Record<ActTwoStepId, ActTwoStep> = {
  intro: {
    id: 'intro',
    mode: 'text_fullscreen',
    text: [
      'Ярким контрастом минувшему шторму оказалось следующее ясное утро. По лазурному, успокоившемуся небу, словно ленивые, внезапно пришедшим теплом разморенные и просушенные овечки, тянулись кучерявые облака, совсем не похожие на вчерашние грозные, свинцовые тучи. Лужи, ещё вчера напоминавшие мрачные и бездонные воды бушующих океанов, теперь превратились в маленькие безобидные зеркала, в которых отражалось всё вокруг: и поднимающееся над крышами солнце, и нежный небосвод, и пролетающие мимо беспечные птицы. На карнизах ещё висели редкие капли, но они больше не тарабанили по земле с ритмичным грохотом, лишь поблёскивали в утренних лучах, переливаясь всеми цветами радуги, и было в этом зрелище что-то по-странному умиротворяющее после вчерашней кричащей непогоды.',
      'Сон упрямо отказывался посещать Лин Вэя добрую половину ночи, плотно закрыв врата в царство Морфея и повесив табличку с графиком работы явно неудовлетворительным. Студент ворочался и крутился с боку на бок, закутываясь в одеяло и снова сбрасывая, будто уж на сковороде – только эту сковороду закрыли крышкой неутомимых дум. Загадка чердачной находки не давала покоя измученному разуму, даже если усталость после курсовой – так и не оконченной всё ещё – требовала постельного режима примерно на ближайшую неделю. Лишь под самое утро смог Лин Вэй провалиться в краткий период какой-то смутной полудрёмы, но и так изображения тусклого, выцветшего снимка и смазанных записей в дневнике продолжали лихорадочно крутиться в мыслях, словно заевшая пластинка. Вместо отдыха сон чувствовался лишь как продолжение той же беспокойной работы, которую он вёл наяву, только теперь шёл в каком-то искажённом, причудливом измерении, где образы смазывались и склеивались в одно, чтобы потом разойтись на части совсем не в тех местах, путая извилины в тугой-тугой змеиный комок.',
    ].join('\n\n'),
    sprites: [],
    nextStepId: 'block-1',
  },
  'block-1': {
    id: 'block-1',
    mode: 'text_quest',
    text: 'Как только первый утренний луч тёплым, настырным языком скользнул по нахмуренной во сне морде, Лин Вэй тут же подскочил с кровати, едва не навернувшись об спутанное одеяло прямо носом в пол. Несмотря на неуклюжий старт и беспокойную ночь, одна мысль продолжала упорно вертеться в голове, засела ненасытной пиявкой глубоко в сознании: «Ну ошибся в расчётах, ну не сработало с первого раза — так пересмотри, внеси правки и попробуй снова!» Она крутилась в голове до неприличия настойчиво, заполняя собой всё пространство, заглушая все остальные мысли, которые могли бы соизволить посетить несколько размотанный по закуткам и лишённый сна мозг.',
    sprites: [],
    nextStepId: 'scene-1-action',
  },
  'scene-1-action': {
    id: 'scene-1-action',
    mode: 'visual_novel',
    hideDialogue: true,
    text: '',
    sprites: [],
  },

  /* ===================== СЦЕНА 2: УТРЕННЯЯ ГОСТИНАЯ И СБОРЫ ===================== */
  'scene-2-01': {
    id: 'scene-2-01',
    mode: 'visual_novel',
    text: 'Потёр Лин Вэй лапами заспанную, примятую подушкой морду да, шлёпая босыми пятками по стылым половицам, поплёлся в гостиную. Утреннее солнце уже вовсю там хозяйничало: выхватило из воздуха золотисто-пыльную взвесь, щедро расчертило пол медово-тёплыми косыми полосами, точно стараясь вымести всякий след ночной непогоды.',
    sprites: protagonistSprite('upset', 'расстроенный · слой спрайта'),
    nextStepId: 'scene-2-02',
  },
  'scene-2-02': {
    id: 'scene-2-02',
    mode: 'visual_novel',
    text: 'Да только в висках всё равно гудело тяжко — после бессонных метаний и въевшегося в уши перестука капель по эмалированному ведру на чердаке в голове будто кто-то по привычке гонял бесконечные таблицы звёздной эволюции, только складываться в этот раз во что-то вразумительное они не хотели.',
    sprites: protagonistSprite('upset', 'расстроенный · слой спрайта'),
    nextStepId: 'scene-2-03',
  },
  'scene-2-03': {
    id: 'scene-2-03',
    mode: 'visual_novel',
    speaker: PROTAGONIST_TITLE,
    italic: true,
    text: 'Ну вот, почти не выспался.. Веки аж слипаются. Надо наскоро перехватить крепкого кофе — без него точно не дойду до фотоателье и усну по дороге.',
    sprites: protagonistSprite('upset', 'расстроенный · слой спрайта'),
    nextStepId: 'scene-2-04',
  },
  'scene-2-04': {
    id: 'scene-2-04',
    mode: 'visual_novel',
    text: 'Бросил кот взгляд на стол, где поверх потемневшей холстины всё ещё дожидались своего часа и стылая пластинка, и кожаная тетрадь с застрявшим меж страниц бланком.',
    sprites: protagonistSprite('neutral', 'обычный · слой спрайта'),
    nextStepId: 'scene-2-05',
  },
  'scene-2-05': {
    id: 'scene-2-05',
    mode: 'visual_novel',
    speaker: PROTAGONIST_TITLE,
    italic: true,
    text: 'Захвачу и сам дневник с телеграммой — вдруг реставраторам пригодятся детали о том, когда именно был сделан снимок..',
    sprites: protagonistSprite('neutral', 'обычный · слой спрайта'),
    nextStepId: 'scene-2-06',
  },
  'scene-2-06': {
    id: 'scene-2-06',
    mode: 'visual_novel',
    text: 'Опрокинув пару обжигающе-горьких глотков дымящегося кофе прямо на ходу, остаток Лин Вэй плеснул в кружку-термос. Бережно уложил в сумку находки, стараясь ненароком не задеть хрупкое серебро, сунул напиток следом в боковой карман и, уже застёгивая молнию, покосился в простенок к клетке: за прутьями виднелся лишь круглый, мирно вздымающийся бок.',
    sprites: protagonistSprite('neutral', 'обычный · слой спрайта'),
    nextStepId: 'scene-2-07',
  },
  'scene-2-07': {
    id: 'scene-2-07',
    mode: 'visual_novel',
    speaker: PROTAGONIST_TITLE,
    text: 'Не скучай, соня, я скоро вернусь.',
    sprites: protagonistSprite('warm-smirk', 'с тёплой усмешкой · слой спрайта'),
    nextStepId: 'scene-2-08',
  },
  'scene-2-08': {
    id: 'scene-2-08',
    mode: 'visual_novel',
    text: 'Но сурку было глубоко всё равно на чужие утренние подвиги на бессонную голову. Он лишь сонно шевельнулся в гнезде своём тёплом и продолжил дрыхнуть, не удостоив хозяина даже мимолётным взглядом.',
    sprites: protagonistSprite('warm-smirk', 'с тёплой усмешкой · слой спрайта'),
    nextStepId: 'scene-2-action',
  },
  'scene-2-action': {
    id: 'scene-2-action',
    mode: 'visual_novel',
    hideDialogue: true,
    text: '',
    sprites: [],
  },

  /* ===================== СЦЕНА 3: ДОРОГА К ФОТОАТЕЛЬЕ «ВРЕМЯ» ===================== */
  'scene-3-01': {
    id: 'scene-3-01',
    mode: 'text_quest',
    text: [
      'После четырёхдневного заточения один на один с курсовой в арене из четырёх стен и протекающего потолка свежий утренний воздух ощущался благословением. Лин Вэй невольно заглядывался на бежавшие по небу мягкие облачка, обвязанные нитями чёрных проводов между крышами сидящих низко зданий. В такт каждому движению плавно колыхалась сумка, перекинутая через плечо. Несмотря на отвлечение наблюдением за высью, шаг студента оставался бодрым – может, сказывалась радость наконец выбраться из спёртого воздуха на свободу, на улицу. Даже недосып не мог сбить его сломавший академические оковы настрой.',
      'Дорога тянулась через старые, усеянные сверкающими лужами и смутно знакомые переулки, время от времени сворачивая то вправо, то влево среди голых деревьев во влажной земле и стареньких, слегка просевших домов, наблюдающих за Лин Вэем стёклами зашторенных окон и подгнивающими от излишней сырости геранями. Один раз потребовалось взять экстренную остановку, опуститься на корточки возле чьего-то крыльца и отдать дань запасённой ласки незнакомому дворовому коту. Тот поднял хвост трубой, выгнул спину навстречу прикосновению, без зазрения совести бодая костяшки своей по-рыжему пустой головой, и издал приветственную трель, уж слишком жизнерадостную для квадропедальной пародии на потрёпанный апельсин. Конечно, уж этому-то точно никакие курсовые и в страшных снах не снились, если сны вообще хоть когда-то посещали эту беззаботную черепушку.',
    ].join('\n\n'),
    sprites: [],
    nextStepId: 'scene-3-02',
  },
  'scene-3-02': {
    id: 'scene-3-02',
    mode: 'text_quest',
    text: 'Вскоре впереди показалась аккуратная вывеска, какая и была на картах вчера: фотоателье «Время». Она была небольшой, но заметной, с аккуратными буквами, будто выведенными с любовью, и было в этом что-то располагающее, что-то говорящее о том, что людям здесь не безразлично, как выглядит их дело. Лин Вэй толкнул дверь, немедленно отозвавшуюся бодрым звоном колокольчика, и переступил через порог.',
    sprites: [],
    nextStepId: 'scene-4-01',
  },

  /* ===================== СЦЕНА 4: ФОТОАТЕЛЬЕ «ВРЕМЯ» ===================== */
  'scene-4-01': {
    id: 'scene-4-01',
    mode: 'visual_novel',
    text: 'Затих под потолком звон колокольчика, уступая место уютной, пропахшей старым деревом тишине. В витрину лился утренний свет, золотисто-мягкий, выхватывая из пыльно-тёплой взвеси ряды рамок и выцветших снимков по стенам. Из-за прилавка тут же высунулся взъерошенный бурый сиба-ину. Острые уши его весело навострились на звон, а улыбка вспыхнула так тепло да бесхитростно, будто само солнце лучик потеряло.',
    sprites: studioSceneSprites('neutral', 'neutral', 'neutral', 'xiaoshi'),
    nextStepId: 'scene-4-02',
  },
  'scene-4-02': {
    id: 'scene-4-02',
    mode: 'visual_novel',
    speaker: XIAOSHI_TITLE,
    text: 'Доброе утро! Проходите, не стесняйтесь. Цяо Лин, хозяйка наша, с самого утра по делам умчала, так что сегодня на службе мы с Лу Гуаном вдвоём.',
    sprites: studioSceneSprites('neutral', 'neutral', 'neutral', 'xiaoshi'),
    nextStepId: 'scene-4-03',
  },
  'scene-4-03': {
    id: 'scene-4-03',
    mode: 'visual_novel',
    text: 'У стола молча кивнул и второй мастер — белый кот, с гладкой, изящной шерстью, спокойный да подобранный, в отличие от своего напарника, который уже вовсю дружелюбно хвостом размахивал, — окинув сумку гостя ровным, холодно-внимательным взглядом. Ни лишней суеты, ни дежурного радушия. Лишь вежливый, сдержанный кивок в знак приветствия.',
    sprites: studioSceneSprites('neutral', 'neutral', 'neutral', 'luguang'),
    nextStepId: 'scene-4-04',
  },
  'scene-4-04': {
    id: 'scene-4-04',
    mode: 'visual_novel',
    text: 'Подошёл Лин Вэй к стойке и бережно извлёк посеребрённую пластинку.',
    sprites: studioSceneSprites('neutral', 'neutral', 'neutral', 'linwei'),
    nextStepId: 'scene-4-05',
  },
  'scene-4-05': {
    id: 'scene-4-05',
    mode: 'visual_novel',
    speaker: PROTAGONIST_TITLE,
    text: 'Здравствуйте. Я увидел ваше фотоателье в интернете.. Вот, нашёл дома. Похоже, дагеротип середины позапрошлого века. Можно ли его как-то бережно почистить — вытянуть лицо, детали?',
    sprites: studioSceneSprites('neutral', 'neutral', 'neutral', 'linwei'),
    nextStepId: 'scene-4-06',
  },

  /* Осмотр дагеротипа Лу Гуаном под лампой и лупой (все трое остаются в кадре) */
  'scene-4-06': {
    id: 'scene-4-06',
    mode: 'visual_novel',
    text: 'Лу Гуан неторопливо подошёл к краю прилавка, осторожно перехватил пластинку и поднёс под ровный конус настольной лампы. Чуть наклонил он плафон, пуская по металлу скользящий, косой свет, подхватил со стола маленькую часовую лупу да склонился ближе, медленно покачивая дагеротип из стороны в сторону.',
    sprites: studioSceneSprites('thoughtful', 'neutral', 'neutral', 'luguang'),
    nextStepId: 'scene-4-07',
  },
  'scene-4-07': {
    id: 'scene-4-07',
    mode: 'visual_novel',
    text: 'В тишине ателье в этот момент было слышно лишь мерное тиканье часов на стене да приглушённый гул улицы за стеклом. Серебристая гладь под лампой то вспыхивала холодным светом, то проваливалась в мутную тень, открывая глазу мастера мельчайшую сетку царапин и радужно-маслянистые разводы вдоль краёв.',
    sprites: studioSceneSprites('thoughtful', 'neutral', 'neutral', 'luguang'),
    nextStepId: 'scene-4-08',
  },
  'scene-4-08': {
    id: 'scene-4-08',
    mode: 'visual_novel',
    text: 'Задержался взгляд белого кота на самом центре, там, где сырость за десятилетия легла плотной буро-сизой коркой. Несколько мгновений Лу Гуан молча всматривался сквозь линзу, затем так же спокойно и медленно опустил лупу обратно на дерево. А следом и головой отрицательно покачал, подтверждая безнадёжность.',
    sprites: studioSceneSprites('thoughtful', 'neutral', 'neutral', 'luguang'),
    nextStepId: 'scene-4-09',
  },
  'scene-4-09': {
    id: 'scene-4-09',
    mode: 'visual_novel',
    speaker: LUGUANG_TITLE,
    text: 'Окисление ушло слишком глубоко. Пластинка долго лежала в сырости без защитного стекла — по краям серебро уже пошло радужной плёнкой, а в центре тёмный налёт въелся почти до самой основы.',
    sprites: studioSceneSprites('thoughtful', 'neutral', 'neutral', 'luguang'),
    nextStepId: 'scene-4-10',
  },

  /* Вердикт Лу Гуана — реакция задумчивого и затем расстроенного Лин Вэя */
  'scene-4-10': {
    id: 'scene-4-10',
    mode: 'visual_novel',
    text: 'Он чуть развернул дагеротип к Лин Вэю, чтобы блеснул тот, подтверждая сказанное еще и визуально.',
    sprites: studioSceneSprites('thoughtful', 'neutral', 'thoughtful', 'luguang'),
    nextStepId: 'scene-4-11',
  },
  'scene-4-11': {
    id: 'scene-4-11',
    mode: 'visual_novel',
    speaker: LUGUANG_TITLE,
    text: 'Но главная проблема не в этом. На дагеротипах изображение держится на тончайшем слое ртутной амальгамы. А он хрупкий.',
    sprites: studioSceneSprites('thoughtful', 'neutral', 'thoughtful', 'luguang'),
    nextStepId: 'scene-4-12',
  },
  'scene-4-12': {
    id: 'scene-4-12',
    mode: 'visual_novel',
    speaker: LUGUANG_TITLE,
    text: 'Здесь, прямо на месте лица, этот слой уже истончился и местами разрушен коррозией. Если опустить пластинку в химический раствор или попытаться снять окисел вручную, слой сойдёт целиком.',
    sprites: studioSceneSprites('thoughtful', 'neutral', 'thoughtful', 'luguang'),
    nextStepId: 'scene-4-13',
  },
  'scene-4-13': {
    id: 'scene-4-13',
    mode: 'visual_novel',
    speaker: LUGUANG_TITLE,
    text: 'Серебро очистится, но.. снимок будет полностью утрачен.',
    sprites: studioSceneSprites('thoughtful', 'neutral', 'thoughtful', 'luguang'),
    nextStepId: 'scene-4-14',
  },
  'scene-4-14': {
    id: 'scene-4-14',
    mode: 'visual_novel',
    text: 'Бережно Лу Гуан опустил пластинку на стол перед её хозяином.',
    sprites: studioSceneSprites('thoughtful', 'neutral', 'thoughtful', 'luguang'),
    nextStepId: 'scene-4-15',
  },
  'scene-4-15': {
    id: 'scene-4-15',
    mode: 'visual_novel',
    text: 'Упали у Лин Вэя уши на миг, и под рёбрами неприятно кольнуло. Будто захлопнули створку прямо перед носом в самый зной, отсекли свежий ветер. Осела в груди короткая, горьковатая досада, да только долго киснуть кот не умел.',
    sprites: studioSceneSprites('thoughtful', 'neutral', 'upset', 'linwei'),
    nextStepId: 'scene-4-16',
  },
  'scene-4-16': {
    id: 'scene-4-16',
    mode: 'visual_novel',
    text: 'Нахмурился он, кончиками пальцев придвинул тусклую пластинку на сантиметр ближе, лихорадочно прикидывая запасные пути. Съёмка под косым углом. Фильтры разные, чтобы хотя бы образ вытянуть. Знакомых со студенческих кафедр припомнил даже..',
    sprites: studioSceneSprites('thoughtful', 'neutral', 'upset', 'linwei'),
    nextStepId: 'scene-4-17',
  },
  'scene-4-17': {
    id: 'scene-4-17',
    mode: 'visual_novel',
    speaker: PROTAGONIST_TITLE,
    italic: true,
    text: 'Не может же быть, чтобы совсем не было выхода из этой ситуации. Всегда же был! Надо только поискать хорошенечко!',
    sprites: studioSceneSprites('thoughtful', 'neutral', 'upset', 'linwei'),
    nextStepId: 'scene-4-18',
  },

  /* Вопрос заинтересованного Чэн Сяоши и рассказ о дневнике предка */
  'scene-4-18': {
    id: 'scene-4-18',
    mode: 'visual_novel',
    text: 'Приметил Чэн Сяоши упрямую складку меж бровей, чуть склонил голову набок — и тут же подался вперёд, опираясь локтями о дерево стойки. В голосе его прозвучало живое, нетерпеливое участие.',
    sprites: studioSceneSprites('neutral', 'curious', 'neutral', 'xiaoshi'),
    nextStepId: 'scene-4-19',
  },
  'scene-4-19': {
    id: 'scene-4-19',
    mode: 'visual_novel',
    speaker: XIAOSHI_TITLE,
    text: 'Эй, а тебе эта штука, видать, по-особенному важна, да? Обычно клиенты сразу машут лапой, как увидят, что снимок не спасти.. Что-то важное?',
    sprites: studioSceneSprites('neutral', 'curious', 'neutral', 'xiaoshi'),
    nextStepId: 'scene-4-20',
  },
  'scene-4-20': {
    id: 'scene-4-20',
    mode: 'visual_novel',
    text: 'Помедлил Лин Вэй секунду, взвешивая про себя уместность рассказа о снимке, — да потянулся к сумке и извлёк истёртую по краям кожаную тетрадь. Осторожно раскрыл её на последнем развороте прямо на стойке, являя мягкому утреннему свету широкую буро-чёрную кляксу да мятый уголок телеграммы меж страниц.',
    sprites: studioSceneSprites('neutral', 'curious', 'neutral', 'linwei'),
    nextStepId: 'scene-4-21',
  },
  'scene-4-21': {
    id: 'scene-4-21',
    mode: 'visual_novel',
    speaker: PROTAGONIST_TITLE,
    text: 'Это, вероятно, мой предок. Астроном. Годами собирал прибор, ночами выверял расчёты..',
    sprites: studioSceneSprites('neutral', 'curious', 'thoughtful', 'linwei'),
    nextStepId: 'scene-4-22',
  },
  'scene-4-22': {
    id: 'scene-4-22',
    mode: 'visual_novel',
    speaker: PROTAGONIST_TITLE,
    text: 'А в ночь новолуния, когда видимость была наиболее удачная, вдруг всё закрыл навсегда. Бросил дело всей жизни за шаг до цели. Вот и хочу хотя бы понять, кто он был.',
    sprites: studioSceneSprites('neutral', 'curious', 'thoughtful', 'linwei'),
    nextStepId: 'scene-4-23',
  },
  'scene-4-23': {
    id: 'scene-4-23',
    mode: 'visual_novel',
    text: 'Погасла на миг беззаботная улыбка Сяоши, уступив живому, обжигающе-тёплому участию; пальцы его невольно сжались о гладкий край стойки, а сам пёс так стремительно подался ближе к гостю, что Лин Вэй даже ощутил лёгкую неловкость от такого горячего, беззастенчивого внимания к своей персоне.',
    sprites: studioSceneSprites('neutral', 'curious', 'thoughtful', 'xiaoshi'),
    nextStepId: 'scene-4-24',
  },
  'scene-4-24': {
    id: 'scene-4-24',
    mode: 'visual_novel',
    text: 'Коротко скользнул взгляд сиба-ину по раскрытым пожелтевшим страницам, и уши его заметно дрогнули, чуть прижавшись назад, точно от чужой, но донельзя знакомой, саднящей горечи. Слишком уж близко к сердцу принимал он чужие обрывы да недосказанные прощания.',
    sprites: studioSceneSprites('neutral', 'curious', 'thoughtful', 'xiaoshi'),
    nextStepId: 'scene-4-25',
  },
  'scene-4-25': {
    id: 'scene-4-25',
    mode: 'visual_novel',
    speaker: XIAOSHI_TITLE,
    text: 'Бросить мечту, когда до цели рукой подать.. До чего же обидно! Эй, Лу Гуан!',
    sprites: studioSceneSprites('neutral', 'curious', 'thoughtful', 'xiaoshi'),
    nextStepId: 'scene-4-26',
  },

  /* Спор радостного Чэн Сяоши и вздыхающего Лу Гуана (Лин Вэй справа наблюдает за перепалкой) */
  'scene-4-26': {
    id: 'scene-4-26',
    mode: 'visual_novel',
    text: 'Никуда не отходя, Чэн Сяоши резво крутнулся к напарнику. Тот тут же дернул хвостом, явно узнавая этот донельзя веселый тон, который сулил что-то нехорошее. В золотистом утреннем свете морда Чэн Сяоши вдруг озарилась озорной, чуть лукавой хитринкой — полушутливой на первый взгляд, да с упрямым привкусом на самом дне.',
    sprites: studioSceneSprites('sighing', 'happy', 'thoughtful', 'xiaoshi'),
    nextStepId: 'scene-4-27',
  },
  'scene-4-27': {
    id: 'scene-4-27',
    mode: 'visual_novel',
    speaker: XIAOSHI_TITLE,
    text: 'А помнишь наш особый подход к совсем уж безнадёжным снимкам? Ну, когда обычная химия пасует, а выкидывать жалко.',
    sprites: studioSceneSprites('sighing', 'happy', 'thoughtful', 'xiaoshi'),
    nextStepId: 'scene-4-28',
  },
  'scene-4-28': {
    id: 'scene-4-28',
    mode: 'visual_novel',
    speaker: XIAOSHI_TITLE,
    text: 'Парень вон целую семейную историю по крупицам собирает. Неужто не сможем помочь?',
    sprites: studioSceneSprites('sighing', 'happy', 'thoughtful', 'xiaoshi'),
    nextStepId: 'scene-4-29',
  },
  'scene-4-29': {
    id: 'scene-4-29',
    mode: 'visual_novel',
    text: 'Для Лин Вэя прозвучал этот выпад как обычная перепалка коллег о каком-то хитром, трудоёмком способе реставрации, на который уставшему мастеру просто не хотелось тратить полдня. Но Лу Гуан, судя по всему, понял напарника с полуслова.',
    sprites: studioSceneSprites('sighing', 'happy', 'thoughtful', 'duo'),
    nextStepId: 'scene-4-30',
  },
  'scene-4-30': {
    id: 'scene-4-30',
    mode: 'visual_novel',
    text: 'Потемнел его спокойный взгляд, кончик белого уха едва заметно дёрнулся от сдержанного раздражения, а светлые брови сошлись к переносице. Лу Гуан неспешно, но ощутимо недовольно вздохнул, покосившись несколько опасливо в сторону Лин Вэя.',
    sprites: studioSceneSprites('sighing', 'happy', 'thoughtful', 'luguang'),
    nextStepId: 'scene-4-31',
  },
  'scene-4-31': {
    id: 'scene-4-31',
    mode: 'visual_novel',
    speaker: LUGUANG_TITLE,
    text: 'Чэн Сяоши. Не начинай.',
    sprites: studioSceneSprites('sighing', 'happy', 'thoughtful', 'luguang'),
    nextStepId: 'scene-4-32',
  },
  'scene-4-32': {
    id: 'scene-4-32',
    mode: 'visual_novel',
    speaker: LUGUANG_TITLE,
    text: 'Пластинка слишком старая и ветхая, ей больше полутора веков. Это тебе не свежая плёнка и не вчерашняя карточка из альбома. Сам знаешь, чем грозит лишний риск. Ошибёмся на шаг, и исправлять будет уже нечего.',
    sprites: studioSceneSprites('sighing', 'happy', 'thoughtful', 'luguang'),
    nextStepId: 'scene-4-33',
  },
  'scene-4-33': {
    id: 'scene-4-33',
    mode: 'visual_novel',
    text: 'Не отступил Сяоши ни на миллиметр — только упрямее подался к другу, почти в самую морду дыша, сложил ладони в шутовской, почти умоляющей мольбе и состроил ту самую донельзя невинную, просительную морду, против которой, впрочем, глаза его выдавали совершенно серьёзный, горячий напор.',
    sprites: studioSceneSprites('sighing', 'happy', 'thoughtful', 'xiaoshi'),
    nextStepId: 'scene-4-34',
  },
  'scene-4-34': {
    id: 'scene-4-34',
    mode: 'visual_novel',
    speaker: XIAOSHI_TITLE,
    text: 'Да ладно тебе, ну где наша не пропадала! Ты же всегда сначала говоришь, что нет, нельзя, а потом сам же всё равно соглашаешься..',
    sprites: studioSceneSprites('sighing', 'happy', 'thoughtful', 'xiaoshi'),
    nextStepId: 'scene-4-35',
  },
  'scene-4-35': {
    id: 'scene-4-35',
    mode: 'visual_novel',
    speaker: XIAOSHI_TITLE,
    text: 'Я обещаю — ни шагу в сторону, всё строго по правилам, ты сам за каждым движением проследишь, как всегда. Разве нам впервой вытаскивать то, на чём все остальные крест поставили?',
    sprites: studioSceneSprites('sighing', 'happy', 'thoughtful', 'xiaoshi'),
    nextStepId: 'scene-4-36',
  },
  'scene-4-36': {
    id: 'scene-4-36',
    mode: 'visual_novel',
    text: 'Над прилавком повисла короткая, звонкая тишина, в которой вновь проступило мерное тиканье настенных часов. Долго, устало глядел Лу Гуан в горящие глаза напарника, словно за секунду просчитывая все возможные неприятности, которые принесет согласие на эту на первый взгляд невинную просьбу, — и медленно, шумно выдохнул, признавая поражение в заранее проигранном споре.',
    sprites: studioSceneSprites('sighing', 'happy', 'thoughtful', 'luguang'),
    nextStepId: 'scene-4-37',
  },
  'scene-4-37': {
    id: 'scene-4-37',
    mode: 'visual_novel',
    speaker: LUGUANG_TITLE,
    text: '..Только без всякой самодеятельности. Если хоть что-то пойдёт не так — сразу сворачиваемся. Понял?',
    sprites: studioSceneSprites('sighing', 'happy', 'thoughtful', 'luguang'),
    nextStepId: 'scene-4-38',
  },
  'scene-4-38': {
    id: 'scene-4-38',
    mode: 'visual_novel',
    text: 'Вспыхнул Сяоши ярчайшей, по-мальчишески победной улыбкой. Острые уши его тут же вскинулись торчком, а пушистый, закрученный кольцом хвост за спиной благодарно да весело махнул пару раз вертолётом, едва не задев стопку картонных рамок на соседней полке.',
    sprites: studioSceneSprites('sighing', 'happy', 'thoughtful', 'xiaoshi'),
    nextStepId: 'scene-4-39',
  },
  'scene-4-39': {
    id: 'scene-4-39',
    mode: 'visual_novel',
    speaker: XIAOSHI_TITLE,
    text: 'Есть, капитан! Клянусь хвостом, буду тише воды, ниже травы!',
    sprites: studioSceneSprites('sighing', 'happy', 'thoughtful', 'xiaoshi'),
    nextStepId: 'scene-4-40',
  },
  'scene-4-40': {
    id: 'scene-4-40',
    mode: 'visual_novel',
    text: 'Лу Гуан только скосил на напарника короткий, недоверчивый взгляд — слишком уж хорошо знал цену этим горячим клятвам, которых обычно хватало ровно до первого неожиданного поворота, — да чуть слышно хмыкнул себе под нос.',
    sprites: studioSceneSprites('sighing', 'happy', 'thoughtful', 'luguang'),
    nextStepId: 'scene-4-41',
  },

  /* Лин Вэй собирается уходить — мастера предлагают оставить дагеротип */
  'scene-4-41': {
    id: 'scene-4-41',
    mode: 'visual_novel',
    text: 'Лин Вэй, приняв этот негромкий торг за обычную профессиональную перепалку уставших мастеров, смущённо дёрнул ухом и вежливо склонил голову. Неудобно как-то вышло — ввалился с утра пораньше, нагрузил чужих людей своими проблемами, а толку всё равно никакого. Так еще и разговор случайно подслушал, который явно не был создан для его ушей..',
    sprites: studioSceneSprites('sighing', 'happy', 'neutral', 'linwei'),
    nextStepId: 'scene-4-42',
  },
  'scene-4-42': {
    id: 'scene-4-42',
    mode: 'visual_novel',
    speaker: PROTAGONIST_TITLE,
    text: 'Что ж, спасибо хотя бы за попытку.. Извините, что отнял время.',
    sprites: studioSceneSprites('sighing', 'happy', 'neutral', 'linwei'),
    nextStepId: 'scene-4-43',
  },
  'scene-4-43': {
    id: 'scene-4-43',
    mode: 'visual_novel',
    text: 'Подался он к прилавку, уже протягивая лапу, чтобы бережно подцепить с дерева тусклую пластинку да захлопнуть лежащий рядом раскрытый дневник, — но не успел даже коснуться ветхих, пожелтевших страниц.',
    sprites: studioSceneSprites('sighing', 'happy', 'neutral', 'linwei'),
    nextStepId: 'scene-4-44',
  },
  'scene-4-44': {
    id: 'scene-4-44',
    mode: 'visual_novel',
    text: 'Сяоши тут же вскинул обе ладони, чуть ли не перегнувшись через стойку, чтобы перехватить чужое движение.',
    sprites: studioSceneSprites('sighing', 'happy', 'neutral', 'xiaoshi'),
    nextStepId: 'scene-4-45',
  },
  'scene-4-45': {
    id: 'scene-4-45',
    mode: 'visual_novel',
    speaker: XIAOSHI_TITLE,
    text: 'Эй, погоди-погоди! Мы же еще даже не попробовали ничего сделать!',
    sprites: studioSceneSprites('sighing', 'happy', 'neutral', 'xiaoshi'),
    nextStepId: 'scene-4-46',
  },

  /* Предложение Лу Гуана о косом макросвете и цифровой обработке */
  'scene-4-46': {
    id: 'scene-4-46',
    mode: 'visual_novel',
    text: 'Белый кот едва заметно качнул головой, сдержанно отводя взгляд от сияющей морды сиба-ину, и мгновенно вернулся к своему привычному, суховато-деловитому тону. Голос его звучал ровно, спокойно и удивительно убедительно.',
    sprites: studioSceneSprites('neutral', 'happy', 'neutral', 'luguang'),
    nextStepId: 'scene-4-47',
  },
  'scene-4-47': {
    id: 'scene-4-47',
    mode: 'visual_novel',
    speaker: LUGUANG_TITLE,
    text: 'Оставьте дагеротип у нас на денёк-другой. Вручную мы к нему прикасаться не станем, раз вещь вам так дорога.',
    sprites: studioSceneSprites('neutral', 'happy', 'neutral', 'luguang'),
    nextStepId: 'scene-4-48',
  },
  'scene-4-48': {
    id: 'scene-4-48',
    mode: 'visual_novel',
    speaker: LUGUANG_TITLE,
    text: 'Я закреплю пластинку в держателе, сниму серию макрофотографий под разными углами, а потом попробую свести кадры и вытянуть контуры цифровой обработкой.',
    sprites: studioSceneSprites('neutral', 'happy', 'neutral', 'luguang'),
    nextStepId: 'scene-4-49',
  },
  'scene-4-49': {
    id: 'scene-4-49',
    mode: 'visual_novel',
    speaker: LUGUANG_TITLE,
    text: 'Обещать чудес не буду. Но если под коркой окисла уцелел хоть слабый рельеф, мы сможем вытянуть образ того, кто на снимке изображен.',
    sprites: studioSceneSprites('neutral', 'happy', 'neutral', 'luguang'),
    nextStepId: 'scene-4-50',
  },
  'scene-4-50': {
    id: 'scene-4-50',
    mode: 'visual_novel',
    text: 'Замерла лапа Лин Вэя над краем деревянной стойки, так и не закрыв потёртой обложки. Уши его чуть приподнялись, а в голове тут же щёлкнула трезвая, почти студенческая прикидка.',
    sprites: studioSceneSprites('neutral', 'happy', 'neutral', 'linwei'),
    nextStepId: 'scene-4-51',
  },

  /* Согласие Лин Вэя и передача пластинки */
  'scene-4-51': {
    id: 'scene-4-51',
    mode: 'visual_novel',
    speaker: PROTAGONIST_TITLE,
    italic: true,
    text: 'А ведь толково.. Свет, направленный под разными углами, и правда выявит микрорельеф на металле, а цифрой можно дотянуть контраст там, где глаз впрямую уже не берёт. Для полуторавекового серебра — безопаснее не придумаешь.',
    sprites: studioSceneSprites('neutral', 'happy', 'thoughtful', 'linwei'),
    nextStepId: 'scene-4-52',
  },
  'scene-4-52': {
    id: 'scene-4-52',
    mode: 'visual_novel',
    text: 'Осевшая было в груди глухая досада отступила, сменившись тёплой, осторожной надеждой. Выдохнул Лин Вэй чуть свободнее и коротко кивнул.',
    sprites: studioSceneSprites('neutral', 'happy', 'thoughtful', 'linwei'),
    nextStepId: 'scene-4-53',
  },
  'scene-4-53': {
    id: 'scene-4-53',
    mode: 'visual_novel',
    speaker: PROTAGONIST_TITLE,
    text: 'Хорошо. Звучит разумно. Я согласен.',
    sprites: studioSceneSprites('neutral', 'neutral', 'neutral', 'linwei'),
    nextStepId: 'scene-4-action',
  },
  'scene-4-action': {
    id: 'scene-4-action',
    mode: 'visual_novel',
    hideDialogue: true,
    text: '',
    sprites: studioSceneSprites('neutral', 'neutral', 'neutral', 'all'),
  },

  /* ===================== СЦЕНА 5: ХЛОПОК ЛАДОНЕЙ И БЕЛАЯ ВСПЫШКА (ФИНАЛ АКТА II) ===================== */
  'scene-5-01': {
    id: 'scene-5-01',
    mode: 'text_quest',
    text: [
      'Кивнул Лин Вэй в знак согласия, и плечи чуть вниз опустились от облегчения — все же, не пришлось искать снова мастерскую, где помогут с этой старой фотографией. Одной лапой он всё ещё придерживал край дневника, не давая пожелтевшей странице случайно закрыться да заломиться от этого движения неосторожного. Другой же протянул вновь стылую металлическую пластинку, которую было уже убрать хотел в сумку, — прямо в раскрытую ладонь Лу Гуана. Едва лишь края пластинки коснулись пальцев мастера..',
      'И в ту же самую секунду Чэн Сяоши, всё ещё сияя широкой, по-мальчишески победной улыбкой оттого, что вечно хмурый напарник наконец-то уступил, не удержался на месте. На чистом, горячем порыве, пёс размашисто вскинул руку к свободной ладони Лу Гуана, и пушистый хвост его за спиной весело дёрнулся.',
      '— Во, знал же, что сработаемся! — выдохнул он задорно, сверкнув глазами. — Придумаем мы что-нибудь с этой старой фоткой!',
    ].join('\n\n'),
    sprites: [],
    nextStepId: 'scene-5-02',
  },
  'scene-5-02': {
    id: 'scene-5-02',
    mode: 'text_quest',
    text: 'Лу Гуан рефлекторно перехватил чужую ладонь на лету, чтобы неугомонный Сяоши в своём порыве ненароком не выбил хрупкое серебро из рук. Раздался короткий, неожиданно звонкий хлопок. На долю мгновения в уютном ателье оборвались все звуки: замерло мерное тиканье часов на стене, приглушился звук улицы за стеклом, утренний свет разом смыло со взора Лин Вэя. Пол под лапами его предательски качнулся и ушёл в сторону — а следом мир вспыхнул ослепительно-белым, безбрежным полотном, стремительно и безжалостно утягивающим сознание куда-то в бездонную глубь.',
    sprites: [],
  },
};

/**
 * Определяет стартовый шаг Акта II по значению query-параметра `?scene=`.
 * Поддерживает точные ID шагов, короткие номера сцен и прежние алиасы (`scene-1`, `scene-2`).
 * @param sceneParam Значение query-параметра `scene` из URL или null.
 * @returns Валидный идентификатор стартового шага Акта II.
 */
export function resolveInitialActTwoStep(sceneParam: string | null): ActTwoStepId {
  if (!sceneParam) {
    return 'intro';
  }
  const normalized = sceneParam.trim().toLowerCase();
  switch (normalized) {
    case '1':
    case 'intro':
    case 'scene-1':
      return 'intro';
    case 'block-1':
    case '1-side':
    case 'wakeup':
      return 'block-1';
    case '1-action':
    case 'scene-1-action':
      return 'scene-1-action';
    case '2':
    case 'scene-2':
    case 'scene-2-01':
      return 'scene-2-01';
    case '2-action':
    case 'scene-2-action':
      return 'scene-2-action';
    case '3':
    case 'scene-3':
    case 'scene-3-01':
    case 'scene-3-placeholder':
      return 'scene-3-01';
    case 'scene-3-02':
      return 'scene-3-02';
    case '4':
    case 'scene-4':
    case 'scene-4-01':
    case 'scene-4-placeholder':
      return 'scene-4-01';
    case '4-action':
    case 'scene-4-action':
      return 'scene-4-action';
    case '5':
    case 'scene-5':
    case 'scene-5-01':
    case 'scene-5-placeholder':
      return 'scene-5-01';
    case 'scene-5-02':
      return 'scene-5-02';
    default:
      return Object.prototype.hasOwnProperty.call(ACT_TWO_STEPS, normalized)
        ? (normalized as ActTwoStepId)
        : 'intro';
  }
}
