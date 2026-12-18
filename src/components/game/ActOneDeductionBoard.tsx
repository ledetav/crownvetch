/**
 * Интерактивный экран дедукции («чертоги разума») для Сцены 10 Акта I.
 * Затемняет фон гостиной, переносит в центр спрайт Лин Вэя (задумчивый → поймавший идею)
 * и отображает облачка узлов фактов, мыслей и итогового вывода с SVG-нитями связей.
 */
import { useEffect } from 'react';
import {
  ACT_ONE_DEDUCTION_NODES,
  type DeductionInsightNodeId,
  type DeductionNodeId,
  type DeductionSourceNodeId,
  type DeductionSpriteMood,
} from '../../data/actOneDeduction';

/** Временная подсветка проверяемой пары узлов (при ошибке или верной связке) */
export interface DeductionHighlightedPair {
  /** Первый узел пары */
  firstId: DeductionInsightNodeId;
  /** Второй узел пары */
  secondId: DeductionInsightNodeId;
  /** Статус связки: ошибочная или подтверждённая */
  status: 'error' | 'matched';
}

/** Свойства интерактивного поля дедукции Сцены 10 */
export interface ActOneDeductionBoardProps {
  /** Идентификаторы всех открытых на данный момент узлов */
  unlockedNodeIds: DeductionNodeId[];
  /** Стартовые узлы, которые игрок уже осмыслил */
  comprehendedIds: DeductionSourceNodeId[];
  /** Текущий первый выбранный узел-мысль для сопоставления */
  selectedInsightId: DeductionInsightNodeId | null;
  /** Пара узлов с временной или закреплённой подсветкой связки */
  highlightedPair: DeductionHighlightedPair | null;
  /** Сформирован ли итоговый вывод и готова ли кнопка его подачи */
  conclusionUnlocked: boolean;
  /** Текущая эмоция спрайта Лин Вэя на затемнённом экране */
  spriteMood: DeductionSpriteMood;
  /** Открыто ли сейчас нижнее диалоговое окно с мыслью (блокирует клики по облачкам до прочтения) */
  dialogueActive: boolean;
  /** Обработчик клика по стартовому узлу для его осмысления */
  onComprehendSource: (nodeId: DeductionSourceNodeId) => void;
  /** Обработчик клика по узлу-мысли для выбора или сопоставления пары */
  onSelectInsight: (nodeId: DeductionInsightNodeId) => void;
  /** Обработчик подачи финального вывода «Отреставрировать портрет предка» */
  onSubmitConclusion: () => void;
}

/**
 * Вычисляет плавную квадратичную кривую Безье между двумя узлами на холсте 1280×720.
 * @param fromId Исходный узел.
 * @param toId Целевой узел.
 * @param lift Вертикальный прогиб дуги (отрицательное значение выгибает вверх).
 * @returns Строка атрибута d для SVG-пути.
 */
function buildCurvedLinkPath(
  fromId: DeductionNodeId,
  toId: DeductionNodeId,
  lift = -26,
): string {
  const from = ACT_ONE_DEDUCTION_NODES[fromId];
  const to = ACT_ONE_DEDUCTION_NODES[toId];
  const midX = (from.x + to.x) / 2;
  const midY = (from.y + to.y) / 2 + lift;
  return `M ${from.x} ${from.y} Q ${midX} ${midY} ${to.x} ${to.y}`;
}

/**
 * Рендерит затемнённый экран дедукции со спрайтом Лин Вэя, облачками узлов и линиями связей.
 * @param props Текущее состояние графа дедукции и обработчики взаимодействия.
 * @returns JSX-разметка интерактива Сцены 10.
 */
export function ActOneDeductionBoard({
  unlockedNodeIds,
  comprehendedIds,
  selectedInsightId,
  highlightedPair,
  conclusionUnlocked,
  spriteMood,
  dialogueActive,
  onComprehendSource,
  onSelectInsight,
  onSubmitConclusion,
}: ActOneDeductionBoardProps) {
  const unlockedSet = new Set<DeductionNodeId>(unlockedNodeIds);
  const comprehendedSet = new Set<DeductionSourceNodeId>(comprehendedIds);
  const unlockedInsightCount = unlockedNodeIds.filter(
    (id) => ACT_ONE_DEDUCTION_NODES[id].kind === 'insight',
  ).length;

  // Разрешаем подать готовый вывод клавишей Enter / Space, когда реплика озарения уже прочитана
  useEffect(() => {
    if (!conclusionUnlocked || dialogueActive) {
      return undefined;
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.repeat || event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }
      if (event.code !== 'Enter' && event.code !== 'Space') {
        return;
      }
      event.preventDefault();
      onSubmitConclusion();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [conclusionUnlocked, dialogueActive, onSubmitConclusion]);

  // Контекстная подсказка в правом верхнем углу экрана дедукции
  const hintText = conclusionUnlocked
    ? 'Вывод готов — нажмите на облачко вывода, чтобы продолжить'
    : selectedInsightId
      ? 'Выберите второй узел-мысль для сопоставления (или нажмите снова для отмены)'
      : unlockedInsightCount >= 2
        ? 'Сопоставьте два узла-мысли или осмыслите оставшийся факт'
        : 'Нажмите на стартовый узел, чтобы осмыслить находку';

  const spriteMoodLabel =
    spriteMood === 'idea' ? 'поймавший идею · слой спрайта' : 'задумчивый · слой спрайта';

  return (
    <section
      className={`act-deduction-board ${dialogueActive ? 'act-deduction-board--dialogue-open' : ''}`}
      aria-label="Экран дедукции Лин Вэя"
    >
      {/* Атмосферная астрономическая сетка и SVG-нити связей между облачками */}
      <svg
        className="act-deduction-board__svg"
        viewBox="0 0 1280 720"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="deductionCenterGlow" cx="50%" cy="46%" r="52%">
            <stop offset="0%" stopColor={spriteMood === 'idea' ? '#e8be67' : '#3bc7d6'} stopOpacity="0.18" />
            <stop offset="56%" stopColor="#0b151c" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#04080b" stopOpacity="0" />
          </radialGradient>
        </defs>

        <rect width="1280" height="720" fill="url(#deductionCenterGlow)" />

        {/* Тонкие астрономические орбиты вокруг силуэта Лин Вэя */}
        <g className="act-deduction-board__astrolabe">
          <circle cx="640" cy="370" r="196" fill="none" stroke="rgba(234, 226, 208, 0.08)" strokeDasharray="4 8" />
          <circle cx="640" cy="370" r="326" fill="none" stroke="rgba(59, 199, 214, 0.07)" strokeDasharray="2 10" />
          <line x1="210" y1="370" x2="1070" y2="370" stroke="rgba(234, 226, 208, 0.045)" />
          <line x1="640" y1="60" x2="640" y2="540" stroke="rgba(234, 226, 208, 0.045)" />
        </g>

        {/* Нити происхождения: стартовый факт → выведенная мысль */}
        {unlockedNodeIds.map((nodeId) => {
          const node = ACT_ONE_DEDUCTION_NODES[nodeId];
          if (node.kind !== 'insight') {
            return null;
          }
          return node.parentIds.map((parentId) => (
            <path
              key={`${parentId}-${nodeId}`}
              d={buildCurvedLinkPath(parentId, nodeId, -18)}
              className="act-deduction-link act-deduction-link--derived"
            />
          ));
        })}

        {/* Нить проверяемой или ошибочной пары между двумя узлами-мыслями */}
        {highlightedPair && (
          <path
            d={buildCurvedLinkPath(
              highlightedPair.firstId,
              highlightedPair.secondId,
              highlightedPair.status === 'matched' ? -72 : 34,
            )}
            className={`act-deduction-link ${
              highlightedPair.status === 'matched'
                ? 'act-deduction-link--matched'
                : 'act-deduction-link--error'
            }`}
          />
        )}

        {/* Золотые лучи, сводящие верную пару к облачку итогового вывода */}
        {conclusionUnlocked && (
          <>
            <path
              d={buildCurvedLinkPath('common-surname', 'restore-portrait', -48)}
              className="act-deduction-link act-deduction-link--conclusion"
            />
            <path
              d={buildCurvedLinkPath('chance-to-see-face', 'restore-portrait', -48)}
              className="act-deduction-link act-deduction-link--conclusion"
            />
          </>
        )}
      </svg>

      {/* Компактная подсказка текущего шага в правом верхнем углу */}
      <div className="act-deduction-hint" role="status" aria-live="polite">
        <span className="act-deduction-hint__dot" aria-hidden="true" />
        <span>{hintText}</span>
      </div>

      {/* Спрайт Лин Вэя, перенесённый на затемнённый экран дедукции */}
      <div
        className={`act-deduction-sprite ${
          spriteMood === 'idea' ? 'act-deduction-sprite--idea' : ''
        }`}
        aria-label={`Лин Вэй (${spriteMoodLabel})`}
      >
        <div className="act-deduction-sprite__placeholder">
          <span className="game-sprite__placeholder-role">Спрайт · дедукция</span>
          <span className="game-sprite__placeholder-name">Лин Вэй</span>
          <span className="game-sprite__placeholder-mood">{spriteMoodLabel}</span>
        </div>
      </div>

      {/* Облачка узлов фактов, мыслей и итогового вывода */}
      <div className="act-deduction-nodes" role="group" aria-label="Узлы размышлений">
        {unlockedNodeIds.map((nodeId) => {
          const node = ACT_ONE_DEDUCTION_NODES[nodeId];
          const isSource = node.kind === 'source';
          const isInsight = node.kind === 'insight';
          const isConclusion = node.kind === 'conclusion';
          const isComprehended = isSource && comprehendedSet.has(node.id as DeductionSourceNodeId);
          const isSelected = isInsight && selectedInsightId === node.id;
          const isInHighlightedPair =
            isInsight &&
            highlightedPair !== null &&
            (highlightedPair.firstId === node.id || highlightedPair.secondId === node.id);
          const isMatchedNode =
            isInsight &&
            (conclusionUnlocked ||
              (isInHighlightedPair && highlightedPair?.status === 'matched')) &&
            (node.id === 'common-surname' || node.id === 'chance-to-see-face');
          const isErrorNode =
            isInsight && isInHighlightedPair && highlightedPair?.status === 'error';

          // После открытия вывода узлы-мысли фиксируются, а кликабельным остаётся только вывод
          const isDisabled =
            dialogueActive ||
            isComprehended ||
            (isInsight && conclusionUnlocked);

          const statusTag = isConclusion
            ? 'Подать вывод →'
            : isComprehended
              ? 'Осмыслено'
              : isSelected
                ? 'Выбрано · 1/2'
                : isMatchedNode
                  ? 'Связано'
                  : isSource
                    ? 'Осмыслить'
                    : node.kicker;

          const handleClick = () => {
            if (isDisabled) {
              return;
            }
            if (isSource) {
              onComprehendSource(node.id as DeductionSourceNodeId);
            } else if (isInsight) {
              onSelectInsight(node.id as DeductionInsightNodeId);
            } else if (isConclusion && unlockedSet.has('restore-portrait')) {
              onSubmitConclusion();
            }
          };

          return (
            <button
              key={node.id}
              type="button"
              disabled={isDisabled}
              className={`act-deduction-cloud act-deduction-cloud--${node.kind} ${
                isComprehended ? 'act-deduction-cloud--comprehended' : ''
              } ${isSelected ? 'act-deduction-cloud--selected' : ''} ${
                isMatchedNode ? 'act-deduction-cloud--matched' : ''
              } ${isErrorNode ? 'act-deduction-cloud--error' : ''}`}
              style={{
                left: `${node.x}px`,
                top: `${node.y}px`,
              }}
              aria-pressed={isInsight ? isSelected : undefined}
              onClick={handleClick}
            >
              <span className="act-deduction-cloud__pin" aria-hidden="true" />
              <span className="act-deduction-cloud__kicker">{statusTag}</span>
              <span className="act-deduction-cloud__title">{node.title}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
