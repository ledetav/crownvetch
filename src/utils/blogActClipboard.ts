/**
 * Чистые утилиты форматирования текстового описания акта и сценарной схемы-цепочки
 * для копирования в буфер обмена.
 * Используются компонентами BlogActDescription и BlogActFlowchart.
 */
import type {
  BlogActActionBridge,
  BlogActDescriptionPart,
  BlogActFlowNode,
  BlogActScene,
  BlogActSceneMode,
} from '../types/project';

/**
 * Извлекает порядковый номер сцены из её заголовка (например, «Сцена 6.1» -> «6.1»).
 * @param title Заголовок сцены из JSON-хранилища.
 * @returns Короткий номер сцены без префикса «Сцена».
 */
function extractSceneNumber(title: string): string {
  const cleaned = title.replace(/^сцена\s+/i, '').trim();
  return cleaned || title.trim();
}

/**
 * Возвращает строковую метку формата сцены в квадратных скобках для текстового экспорта.
 * @param mode Системный код формата сцены.
 * @param interactiveTag Необязательная дополнительная пометка интерактива (например, «Обучение дедукции»).
 * @returns Строка вида «[текстовый блок]», «[визуальная новелла]» или «[визуальная новелла + обучение дедукции]».
 */
function formatSceneModeTag(mode: BlogActSceneMode, interactiveTag?: string): string {
  const baseLabel = mode === 'text_quest' ? 'текстовый блок' : 'визуальная новелла';
  const cleanedTag = interactiveTag?.trim();
  return cleanedTag ? `[${baseLabel} + ${cleanedTag.toLowerCase()}]` : `[${baseLabel}]`;
}

/**
 * Находит номер следующей сцены (или пары веток) после указанного индекса в цепочке.
 * @param flow Полный список узлов сценарной схемы акта.
 * @param startIndex Индекс, начиная с которого выполняется поиск следующей сцены.
 * @returns Номер следующей сцены (например, «4» или «8.1 / 8.2») либо null в конце акта.
 */
function findNextSceneTarget(flow: BlogActFlowNode[], startIndex: number): string | null {
  for (let i = startIndex; i < flow.length; i += 1) {
    const candidate = flow[i];
    if (candidate.kind === 'scene') {
      return extractSceneNumber(candidate.scene.title);
    }
    if (candidate.kind === 'branch' && candidate.columns.length > 0) {
      const sceneNumbers = candidate.columns
        .map((column) => (column.scene ? extractSceneNumber(column.scene.title) : null))
        .filter((num): num is string => Boolean(num));

      if (sceneNumbers.length > 0) {
        return sceneNumbers.join(' / ');
      }
    }
  }
  return null;
}

/**
 * Приводит первую букву строки к нижнему регистру для естественного склеивания через запятую.
 * @param value Исходный фрагмент текста.
 * @returns Строка со строчной первой буквой (при сохранении аббревиатур).
 */
function lowercaseFirstLetter(value: string): string {
  if (!value) {
    return value;
  }
  // Не трогаем строки, начинающиеся с заглавной аббревиатуры (например, «ВН»)
  if (value.length > 1 && value[0] === value[0].toUpperCase() && value[1] === value[1].toUpperCase()) {
    return value;
  }
  return value[0].toLowerCase() + value.slice(1);
}

/**
 * Форматирует один мостик-действие в строку вида:
 * «Действие: <название>, <что происходит> (переход на <номер>).»
 * @param action Данные мостика-действия из схемы акта.
 * @param nextTarget Номер следующей сцены или ветки (либо null, если действие завершает акт).
 * @returns Отформатированная текстовая строка действия.
 */
function formatActionLine(action: BlogActActionBridge, nextTarget: string | null): string {
  const isPlural = /^действия\s*:/i.test(action.label);
  const prefix = isPlural ? 'Действия' : 'Действие';
  const cleanLabel = action.label
    .replace(/^действи[ея]\s*:\s*/i, '')
    .trim()
    .replace(/\.+$/, '');

  const rawDescription = action.description?.trim().replace(/\.+$/, '') ?? '';
  const bodyParts = [cleanLabel];

  if (rawDescription) {
    bodyParts.push(lowercaseFirstLetter(rawDescription));
  }

  // Возвратный переход оформляем напрямую без приписки «Действие:» и без автохвоста
  if (action.isReturn) {
    const returnText = rawDescription
      ? `${action.label.replace(/\.+$/, '')}, ${lowercaseFirstLetter(rawDescription)}`
      : action.label.replace(/\.+$/, '');
    return `${returnText}.`;
  }

  // Добавляем пометку перехода, если впереди есть сцена и в тексте переход/возврат ещё не указан
  const alreadyMentionsTransition = /переход|возврат/i.test(`${cleanLabel} ${rawDescription}`);
  const transitionSuffix =
    nextTarget && !alreadyMentionsTransition ? ` (переход на ${nextTarget})` : '';

  return `${prefix}: ${bodyParts.join(', ')}${transitionSuffix}.`;
}

/**
 * Форматирует одну сцену (и привязанные к ней действия) в текстовый блок для буфера обмена.
 * @param scene Данные сцены.
 * @param actionLines Готовые строки действий, относящихся к этой сцене.
 * @returns Многострочный текст сцены с номером, типом, абзацами описания и действиями.
 */
function formatSceneEntry(scene: BlogActScene, actionLines: string[]): string {
  const sceneNumber = extractSceneNumber(scene.title);
  const headerLine = `${sceneNumber}. ${formatSceneModeTag(scene.mode, scene.interactiveTag)}`;

  // Для текстовых блоков поле спрайтов не включаем (согласовано с BlogActSceneCard)
  const visibleBlocks =
    scene.mode === 'visual_novel'
      ? scene.blocks
      : scene.blocks.filter((block) => block.kind !== 'sprites');

  const paragraphs = visibleBlocks
    .map((block) => `${block.label}: ${block.text.trim()}`)
    .filter((entry) => entry.length > 0);

  return [headerLine, ...paragraphs, ...actionLines].join('\n\n');
}

/**
 * Собирает пронумерованное текстовое описание акта для копирования в буфер обмена.
 * @param parts Пронумерованные смысловые части описания акта.
 * @returns Готовый текст описания с сохранением авторской разбивки на абзацы.
 */
export function formatActDescriptionForClipboard(parts: BlogActDescriptionPart[]): string {
  return parts
    .map((part) => {
      const cleaned = part.paragraphs.map((paragraph) => paragraph.trim()).filter(Boolean);
      if (cleaned.length === 0) {
        return '';
      }
      const [first, ...rest] = cleaned;
      return [`${part.index}. ${first}`, ...rest].join('\n\n');
    })
    .filter(Boolean)
    .join('\n\n');
}

/**
 * Сериализует всю сценарную схему-цепочку акта в читаемый текст для копирования в буфер.
 * Порядок для каждой сцены: номер, тип ([текстовый блок] / [визуальная новелла]),
 * абзацы описания и строки действий с указанием переходов.
 * @param flow Упорядоченный список узлов сценарной схемы акта.
 * @returns Готовый многострочный текст сценария всего акта.
 */
export function formatActFlowForClipboard(flow: BlogActFlowNode[]): string {
  const entries: string[] = [];
  let index = 0;

  while (index < flow.length) {
    const node = flow[index];

    if (node.kind === 'scene') {
      // Собираем все идущие сразу следом мостики-действия и привязываем их к текущей сцене
      const actionLines: string[] = [];
      let cursor = index + 1;
      while (cursor < flow.length && flow[cursor].kind === 'action') {
        const actionNode = flow[cursor];
        if (actionNode.kind === 'action') {
          const nextTarget = findNextSceneTarget(flow, cursor + 1);
          actionLines.push(formatActionLine(actionNode.action, nextTarget));
        }
        cursor += 1;
      }

      entries.push(formatSceneEntry(node.scene, actionLines));
      index = cursor;
      continue;
    }

    if (node.kind === 'branch') {
      // Форматируем каждую колонку ветвления: входное действие, сцену, доп. шаги и выход/возврат
      const mergeTarget = findNextSceneTarget(flow, index + 1);
      for (const column of node.columns) {
        const followUpSteps = column.followUpSteps ?? [];

        if (column.beforeAction) {
          const beforeTarget = column.scene
            ? extractSceneNumber(column.scene.title)
            : followUpSteps[0]
              ? extractSceneNumber(followUpSteps[0].scene.title)
              : column.loopsBack
                ? null
                : mergeTarget;
          entries.push(formatActionLine(column.beforeAction, beforeTarget));
        }

        const afterTarget = column.loopsBack ? null : mergeTarget;
        const closingActions = column.afterAction
          ? [formatActionLine(column.afterAction, afterTarget)]
          : column.loopsBack && column.returnLabel
            ? [`Переход обратно ${lowercaseFirstLetter(column.returnLabel)}.`]
            : [];

        if (column.scene) {
          if (followUpSteps.length === 0) {
            entries.push(formatSceneEntry(column.scene, closingActions));
          } else {
            // Если внутри колонки есть дополнительные шаги, действие перехода привязываем к предыдущей сцене
            const firstFollowUp = followUpSteps[0];
            const primaryActions = firstFollowUp.beforeAction
              ? [
                  formatActionLine(
                    firstFollowUp.beforeAction,
                    extractSceneNumber(firstFollowUp.scene.title),
                  ),
                ]
              : [];
            entries.push(formatSceneEntry(column.scene, primaryActions));

            followUpSteps.forEach((step, stepIdx) => {
              const nextStep = followUpSteps[stepIdx + 1];
              const stepActions = nextStep
                ? nextStep.beforeAction
                  ? [
                      formatActionLine(
                        nextStep.beforeAction,
                        extractSceneNumber(nextStep.scene.title),
                      ),
                    ]
                  : []
                : closingActions;
              entries.push(formatSceneEntry(step.scene, stepActions));
            });
          }
        } else if (followUpSteps.length > 0) {
          followUpSteps.forEach((step, stepIdx) => {
            if (stepIdx === 0 && step.beforeAction) {
              entries.push(
                formatActionLine(step.beforeAction, extractSceneNumber(step.scene.title)),
              );
            }
            const nextStep = followUpSteps[stepIdx + 1];
            const stepActions = nextStep
              ? nextStep.beforeAction
                ? [
                    formatActionLine(
                      nextStep.beforeAction,
                      extractSceneNumber(nextStep.scene.title),
                    ),
                  ]
                : []
              : closingActions;
            entries.push(formatSceneEntry(step.scene, stepActions));
          });
        } else if (column.afterAction) {
          entries.push(formatActionLine(column.afterAction, afterTarget));
        }
      }
      index += 1;
      continue;
    }

    // Резервная ветка на случай одиночного действия без предшествующей сцены
    const nextTarget = findNextSceneTarget(flow, index + 1);
    entries.push(formatActionLine(node.action, nextTarget));
    index += 1;
  }

  return entries.join('\n\n');
}
