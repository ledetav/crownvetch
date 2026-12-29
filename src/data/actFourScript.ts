/**
 * Сценарные шаги и структура всех 4 сцен Акта IV (финал и эпилог-постскриптум).
 * - Сцена 1: возвращение в ночное фотоателье «Время» (~22:00), тёплый разговор с Сяоши и Лу Гуаном,
 *   решение оставить дагеротип на реставрацию → действие «Забрать дневник и отправиться домой»;
 * - Сцена 2: ночная гостиная дома Вязеля (~22:30, без лужи), осознание ошибки Лин Сюаня →
 *   действие «Сохранить и закрыть ноутбук»;
 * - Сцена 3: Катсцена 9 (ночной пригорок в парке, метеорный поток Ноябрьские Ориониды, какао и плед);
 * - Сцена 4: Эпилог-постскриптум спустя пару дней — восстановленный дагеротип Лин Сюаня в паспарту
 *   и записка от Чэн Сяоши с припиской P.S. от Лу Гуана.
 */
import type { GameSceneMode, GameSpriteItem, GameSpritePosition } from '../types/game';
import {
  getLinWeiSpriteSrc,
  getLuGuangSpriteSrc,
  getXiaoShiSpriteSrc,
} from './gameCharacterSprites';

/** Тип фоновой декорации для шагов Акта IV */
export type ActFourBackdropKind =
  | 'studio-night'
  | 'living-room-night'
  | 'cutscene-9-orionids'
  | 'epilogue-postscript';

/** Идентификатор шага сценария Акта IV */
export type ActFourStepId =
  // Сцена 1 — Ночное фотоателье «Время» (~22:00)
  | 's1-01'
  | 's1-02'
  | 's1-03'
  | 's1-04'
  | 's1-05'
  | 's1-06'
  | 's1-action'
  // Сцена 2 — Ночная гостиная Вязеля (~22:30, без лужи)
  | 's2-01'
  | 's2-02'
  | 's2-03'
  | 's2-04'
  | 's2-action'
  // Сцена 3 — Катсцена 9 (Ноябрьские Ориониды в парке)
  | 's3-01'
  | 's3-02'
  // Сцена 4 — Эпилог-постскриптум (восстановленный портрет и записка)
  | 's4-postscript';

/** Описание одного шага сценария Акта IV */
export interface ActFourStep {
  /** Идентификатор шага */
  id: ActFourStepId;
  /** Короткое название сцены */
  sceneLabel: string;
  /** Режим отображения игровой сцены */
  mode: GameSceneMode;
  /** Тип фоновой декорации */
  backdrop: ActFourBackdropKind;
  /** Спрайты персонажей на слое z-30 */
  sprites: GameSpriteItem[];
  /** Имя говорящего */
  speaker?: string;
  /** Курсив для мыслей персонажа */
  italic?: boolean;
  /** Скрывать ли нижнее диалоговое окно */
  hideDialogue?: boolean;
  /** Текст реплики или повествования */
  text: string;
  /** Следующий линейный шаг */
  nextStepId?: ActFourStepId;
}

/**
 * Создаёт спрайт Лин Вэя для Акта IV.
 * @param moodKey Код эмоции.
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
    id: 'linwei-act4',
    name: 'Лин Вэй',
    src: getLinWeiSpriteSrc(moodKey),
    moodLabel,
    position,
    active,
    flipX: position === 'left' || position === 'left-outer' || position === 'left-inner',
  };
}

/**
 * Создаёт спрайт Лу Гуана для Акта IV.
 * @param moodKey Код эмоции.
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
    id: 'luguang-act4',
    name: 'Лу Гуан',
    src: getLuGuangSpriteSrc(moodKey),
    moodLabel,
    position,
    active,
    flipX: position === 'left' || position === 'left-outer' || position === 'left-inner',
  };
}

/**
 * Создаёт спрайт Чэн Сяоши для Акта IV (подставляет готовый арт для нейтральной эмоции).
 * @param moodLabel Подпись эмоции.
 * @param position Позиция на сцене.
 * @param active Подсветка активного говорящего.
 * @returns Объект спрайта GameSpriteItem.
 */
function xiaoShi(
  moodLabel: string,
  position: GameSpritePosition,
  active: boolean,
): GameSpriteItem {
  return {
    id: 'xiaoshi-act4',
    name: 'Чэн Сяоши',
    src: moodLabel === 'обычный' ? getXiaoShiSpriteSrc('neutral') : undefined,
    moodLabel,
    position,
    active,
    flipX: position === 'left' || position === 'left-outer' || position === 'left-inner',
  };
}

/** Карта всех шагов сценария Акта IV */
export const ACT_FOUR_STEPS: Record<ActFourStepId, ActFourStep> = {
  // =========================================================================
  // СЦЕНА 1 — Возвращение в ночное фотоателье «Время» (~22:00)
  // =========================================================================
  's1-01': {
    id: 's1-01',
    sceneLabel: 'Сцена 1',
    mode: 'visual_novel',
    backdrop: 'studio-night',
    sprites: [
      xiaoShi('обычный', 'left-outer', false),
      luGuang('sighing', 'вздыхающий', 'left-inner', false),
      linWei('thoughtful', 'задумчивый', 'right', false),
    ],
    text: 'Белое полотно вспышки рассеивается. В зале фотоателье «Время» тихо и темно — за витринным окном уже глубокий ноябрьский вечер около десяти, за стойкой прошёл целый день.',
    nextStepId: 's1-02',
  },
  's1-02': {
    id: 's1-02',
    sceneLabel: 'Сцена 1',
    mode: 'visual_novel',
    backdrop: 'studio-night',
    sprites: [
      xiaoShi('обычный', 'left-outer', false),
      luGuang('sighing', 'вздыхающий', 'left-inner', true),
      linWei('thoughtful', 'задумчивый', 'right', false),
    ],
    speaker: 'Лу Гуан',
    text: 'Сяоши тяжело переводит дух, привалившись к стойке. Лу Гуан тут же проверяет, что с напарником всё в порядке, и устало выдыхает. Я медленно разжимаю затёкшие лапы, ещё не до конца вернувшись из чужого 1859 года, и молча смотрю на раскрытый дневник предка.',
    nextStepId: 's1-03',
  },
  's1-03': {
    id: 's1-03',
    sceneLabel: 'Сцена 1',
    mode: 'visual_novel',
    backdrop: 'studio-night',
    sprites: [
      xiaoShi('радостный', 'left-outer', true),
      luGuang('neutral', 'обычный', 'left-inner', false),
      linWei('thoughtful', 'задумчивый', 'right', false),
    ],
    speaker: 'Чэн Сяоши',
    text: '— Слушай, а ты ведь сейчас на этот дневник смотришь точь-в-точь с тем же взглядом, какой я у твоего предка на свежеснятой фотке в зеркале видел.',
    nextStepId: 's1-04',
  },
  's1-04': {
    id: 's1-04',
    sceneLabel: 'Сцена 1',
    mode: 'visual_novel',
    backdrop: 'studio-night',
    sprites: [
      xiaoShi('радостный', 'left-outer', false),
      luGuang('neutral', 'обычный', 'left-inner', false),
      linWei('thoughtful', 'задумчивый', 'right', true),
    ],
    speaker: 'Лин Вэй',
    italic: true,
    text: 'Я невольно вздрагиваю и задерживаю взгляд на пожелтевших строчках. Тот же самый взгляд…',
    nextStepId: 's1-05',
  },
  's1-05': {
    id: 's1-05',
    sceneLabel: 'Сцена 1',
    mode: 'visual_novel',
    backdrop: 'studio-night',
    sprites: [
      xiaoShi('обычный', 'left-outer', false),
      luGuang('neutral', 'обычный', 'left-inner', true),
      linWei('thoughtful', 'задумчивый', 'right', false),
    ],
    speaker: 'Лу Гуан',
    text: 'Лу Гуан бережно берёт со стойки пластинку дагеротипа — после того, что мы только что пережили вместе в той мансарде, он смотрит на неё уже совсем иначе.\n— Оставь всё-таки снимок у нас на пару дней. Мы обязательно найдём способ аккуратно восстановить его и вытянуть лицо Лин Сюаня.',
    nextStepId: 's1-06',
  },
  's1-06': {
    id: 's1-06',
    sceneLabel: 'Сцена 1',
    mode: 'visual_novel',
    backdrop: 'studio-night',
    sprites: [
      xiaoShi('радостный', 'left-outer', false),
      luGuang('neutral', 'обычный', 'left-inner', false),
      linWei('neutral', 'обычный', 'right', true),
    ],
    speaker: 'Лин Вэй',
    text: '— Спасибо вам обоим. Правда… спасибо. — Я с благодарностью киваю, аккуратно закрываю дневник предка и прощаюсь до встречи.',
    nextStepId: 's1-action',
  },
  's1-action': {
    id: 's1-action',
    sceneLabel: 'Сцена 1 · Действие',
    mode: 'visual_novel',
    backdrop: 'studio-night',
    sprites: [
      xiaoShi('радостный', 'left-outer', false),
      luGuang('neutral', 'обычный', 'left-inner', false),
      linWei('neutral', 'обычный', 'right', false),
    ],
    hideDialogue: true,
    text: '',
  },

  // =========================================================================
  // СЦЕНА 2 — Ночная гостиная Вязеля (~22:30, без лужи)
  // =========================================================================
  's2-01': {
    id: 's2-01',
    sceneLabel: 'Сцена 2',
    mode: 'visual_novel',
    backdrop: 'living-room-night',
    sprites: [linWei('sighing', 'вздыхающий', 'right', true)],
    speaker: 'Лин Вэй',
    italic: true,
    text: 'Я возвращаюсь домой около половины одиннадцатого вечера. Целый день, проведённый без движения на жёстком деревянном стуле в ателье, отзывается тяжёлой ноющей ломотой в спине и плечах — но по въевшейся привычке я всё равно опускаюсь на диван и открываю ноутбук.',
    nextStepId: 's2-02',
  },
  's2-02': {
    id: 's2-02',
    sceneLabel: 'Сцена 2',
    mode: 'visual_novel',
    backdrop: 'living-room-night',
    sprites: [linWei('thoughtful', 'задумчивый', 'right', true)],
    speaker: 'Лин Вэй',
    italic: true,
    text: 'Несколько минут я бесцельно смотрю на светящиеся в полумраке ряды цифр и графики курсовой — и вдруг ловлю себя на мысли, что буквально совершаю ту же ошибку, что и Лин Сюань.',
    nextStepId: 's2-03',
  },
  's2-03': {
    id: 's2-03',
    sceneLabel: 'Сцена 2',
    mode: 'visual_novel',
    backdrop: 'living-room-night',
    sprites: [linWei('thoughtful', 'задумчивый', 'right', true)],
    speaker: 'Лин Вэй',
    italic: true,
    text: 'Сколько раз за эти месяцы я отказывался от встреч с друзьями, сколько раз запрещал себе выйти хотя бы на короткую прогулку ради скорейшего завершения работы. Сколько раз уговаривал себя «завтра» обустроить место для сурка на прохладной веранде. И сегодня ночью собирался пропустить пик метеорного потока Ноябрьские Ориониды в редкое чистое небо после ливня — и всё ради гонки сдать работу раньше срока.',
    nextStepId: 's2-04',
  },
  's2-04': {
    id: 's2-04',
    sceneLabel: 'Сцена 2',
    mode: 'visual_novel',
    backdrop: 'living-room-night',
    sprites: [linWei('warm-smirk', 'с тёплой усмешкой', 'right', true)],
    speaker: 'Лин Вэй',
    italic: true,
    text: '«Стоило ли оно того? Нет».',
    nextStepId: 's2-action',
  },
  's2-action': {
    id: 's2-action',
    sceneLabel: 'Сцена 2 · Действие',
    mode: 'visual_novel',
    backdrop: 'living-room-night',
    sprites: [linWei('warm-smirk', 'с тёплой усмешкой', 'right', false)],
    hideDialogue: true,
    text: '',
  },

  // =========================================================================
  // СЦЕНА 3 — Катсцена 9: Ночной пригорок в парке, Ноябрьские Ориониды
  // =========================================================================
  's3-01': {
    id: 's3-01',
    sceneLabel: 'Сцена 3',
    mode: 'text_quest',
    backdrop: 'cutscene-9-orionids',
    sprites: [],
    text: 'Вязель спокойно закрыл лишние вкладки, сохранил расчёты и захлопнул крышку ноутбука, отложив его на край стола. Спустя двадцать минут он уже сидел на тихом пригорке в парке неподалёку от дома, укутавшись в куртку на расстеленном тёплом пледе. Рядом дымился термос с горячим какао.',
    nextStepId: 's3-02',
  },
  's3-02': {
    id: 's3-02',
    sceneLabel: 'Сцена 3',
    mode: 'text_quest',
    backdrop: 'cutscene-9-orionids',
    sprites: [],
    text: 'После ночного ливня ноябрьский воздух был звонким и кристально чистым. Вязель запрокинул морду вверх — и прямо над тёмными верхушками деревьев по бархатному небу прочертили тонкие серебристые иглы Ноябрьских Орионид. Никаких таблиц рефракции, никаких угловых секунд и гонки за идеалом — только живой свет далёких звёзд, отражающийся в глазах, и спокойное тепло в груди.',
    nextStepId: 's4-postscript',
  },

  // =========================================================================
  // СЦЕНА 4 — Постскриптум: восстановленный портрет Лин Сюаня и записка
  // =========================================================================
  's4-postscript': {
    id: 's4-postscript',
    sceneLabel: 'Сцена 4 · Постскриптум',
    mode: 'visual_novel',
    backdrop: 'epilogue-postscript',
    sprites: [],
    hideDialogue: true,
    text: 'Спустя пару дней из фотоателье «Время» пришёл небольшой свёрток: восстановленный портрет Лин Сюаня в аккуратном паспарту и сложенная вдвое записка от Чэн Сяоши с припиской Лу Гуана.',
  },
};

/**
 * Преобразует необязательный URL-параметр `?scene=` в валидный стартовый шаг Акта IV.
 * @param sceneParam Значение query-параметра scene.
 * @returns Идентификатор шага Акта IV.
 */
export function resolveInitialActFourStep(sceneParam: string | null): ActFourStepId {
  if (!sceneParam) {
    return 's1-01';
  }
  if (Object.prototype.hasOwnProperty.call(ACT_FOUR_STEPS, sceneParam)) {
    return sceneParam as ActFourStepId;
  }
  const aliases: Record<string, ActFourStepId> = {
    '1': 's1-01',
    '2': 's2-01',
    '3': 's3-01',
    '4': 's4-postscript',
    postscript: 's4-postscript',
  };
  return aliases[sceneParam] ?? 's1-01';
}
