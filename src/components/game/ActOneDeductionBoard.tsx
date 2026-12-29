/**
 * Интерактивный экран дедукции («чертоги разума») для Сцены 10 Акта I.
 * Затемняет фон гостиной, переносит в центр спрайт Лин Вэя (задумчивый → поймавший идею),
 * отображает мягкие размытые облачка-узлы под текстом без соединительных линий и включает
 * пошаговое интерактивное обучение с подсветкой целевого облака на каждом шаге.
 * Осмысленные и неподходящие узлы, с которыми больше нельзя составить новую связку,
 * становятся некликабельными и теряют прозрачность.
 */
import { useEffect, useState } from 'react';
import {
  ACT_ONE_DEDUCTION_NODES,
  getDeductionPairKey,
  type DeductionInsightNodeId,
  type DeductionNodeId,
  type DeductionSourceNodeId,
  type DeductionSpriteMood,
} from '../../data/actOneDeduction';
import { LINWEI_SPRITE_ASSETS } from '../../data/gameCharacterSprites';
import { getPreloadedAssetUrl } from '../../services/gameAssetPreloader';
import { resolveActOneDeductionTutorialStep } from '../../utils/actOneDeductionTutorial';
import { ActOneDeductionTutorial } from './ActOneDeductionTutorial';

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
  /** Ключи уже проверенных ошибочных пар, чтобы исключать повторный выбор тупиковых связок */
  testedWrongPairs: string[];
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
 * Рендерит затемнённый экран дедукции со спрайтом Лин Вэя, размытыми облачками узлов
 * и пошаговым обучением с подсветкой нужного облака на каждом шаге.
 * @param props Текущее состояние графа дедукции и обработчики взаимодействия.
 * @returns JSX-разметка интерактива Сцены 10.
 */
export function ActOneDeductionBoard({
  unlockedNodeIds,
  comprehendedIds,
  testedWrongPairs,
  selectedInsightId,
  highlightedPair,
  conclusionUnlocked,
  spriteMood,
  dialogueActive,
  onComprehendSource,
  onSelectInsight,
  onSubmitConclusion,
}: ActOneDeductionBoardProps) {
  /** Флаг активности пошагового обучения (по умолчанию включён; игрок может пропустить) */
  const [tutorialEnabled, setTutorialEnabled] = useState(true);

  const unlockedSet = new Set<DeductionNodeId>(unlockedNodeIds);
  const comprehendedSet = new Set<DeductionSourceNodeId>(comprehendedIds);
  const testedWrongSet = new Set<string>(testedWrongPairs);

  const unlockedInsightIds = unlockedNodeIds.filter(
    (id): id is DeductionInsightNodeId => ACT_ONE_DEDUCTION_NODES[id].kind === 'insight',
  );

  // Определяем активный шаг пошагового обучения (скрываем, пока открыто нижнее окно реплики)
  const activeTutorialStep =
    tutorialEnabled && !dialogueActive
      ? resolveActOneDeductionTutorialStep({
          comprehendedIds,
          selectedInsightId,
          conclusionUnlocked,
        })
      : null;

  /**
   * Проверяет, остались ли у узла-мысли доступные непроверенные партнёры среди открытых узлов.
   * Если все пары с этим узлом уже оказались ошибочными (или пара с выбранным узлом уже не подошла),
   * узел считается неподходящим и делается некликабельным с пониженной прозрачностью.
   */
  const isInsightUnavailable = (nodeId: DeductionInsightNodeId): boolean => {
    if (conclusionUnlocked) {
      return true;
    }

    // Если уже выбран другой узел, проверяем, не проваливалась ли их пара ранее
    if (selectedInsightId && selectedInsightId !== nodeId) {
      return testedWrongSet.has(getDeductionPairKey(selectedInsightId, nodeId));
    }

    // Если ни один узел не выбран (или выбран сам nodeId), проверяем, есть ли хотя бы один непроверенный открытый партнёр
    const otherUnlocked = unlockedInsightIds.filter((otherId) => otherId !== nodeId);
    if (otherUnlocked.length === 0) {
      return false;
    }

    const hasUntestedPartner = otherUnlocked.some(
      (otherId) => !testedWrongSet.has(getDeductionPairKey(nodeId, otherId)),
    );
    return !hasUntestedPartner;
  };

  // Разрешаем подать готовый вывод клавишей Enter / Space, если он остался открыт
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

  const spriteMoodLabel =
    spriteMood === 'idea' ? 'поймавший идею · слой спрайта' : 'задумчивый · слой спрайта';

  return (
    <section
      className={`act-deduction-board ${dialogueActive ? 'act-deduction-board--dialogue-open' : ''} ${
        activeTutorialStep ? 'act-deduction-board--tutorial-active' : ''
      }`}
      aria-label="Экран дедукции Лин Вэя"
    >
      {/* Атмосферное мягкое свечение по центру за спрайтом Лин Вэя */}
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
      </svg>

      {/* Спрайт Лин Вэя, перенесённый на затемнённый экран дедукции */}
      <div
        className={`act-deduction-sprite ${
          spriteMood === 'idea' ? 'act-deduction-sprite--idea' : ''
        }`}
      >
        <img
          src={getPreloadedAssetUrl(LINWEI_SPRITE_ASSETS[spriteMood])}
          alt={`Лин Вэй (${spriteMoodLabel})`}
          className="act-deduction-sprite__image"
          decoding="sync"
          loading="eager"
          draggable={false}
        />
      </div>

      {/* Слой пошагового обучения: затемняет второстепенные узлы и показывает карточку подсказки */}
      {activeTutorialStep && (
        <ActOneDeductionTutorial
          step={activeTutorialStep}
          onSkip={() => setTutorialEnabled(false)}
        />
      )}

      {/* Размытые облачка узлов фактов, мыслей и итогового вывода */}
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
          const isErrorNode =
            isInsight && isInHighlightedPair && highlightedPair?.status === 'error';
          const isMatchedNode =
            isInsight &&
            (conclusionUnlocked ||
              (isInHighlightedPair && highlightedPair?.status === 'matched')) &&
            (node.id === 'common-surname' || node.id === 'chance-to-see-face');

          // Является ли этот узел текущей целью пошагового обучения
          const isTutorialTarget = activeTutorialStep?.targetNodeId === node.id;
          // Во время активного обучения блокируем клики по посторонним узлам, чтобы уверенно провести по шагам
          const isTutorialLocked = activeTutorialStep !== null && !isTutorialTarget;

          // Неподходящий или исчерпанный узел-мысль (исключая момент показа самой ошибочной реакции)
          const isUnavailableInsight =
            isInsight && !isErrorNode && isInsightUnavailable(node.id as DeductionInsightNodeId);

          // Осмысленные узлы и неподходящие узлы становятся некликабельными и полупрозрачными
          const isDimmed = isComprehended || (isUnavailableInsight && !isMatchedNode);
          const isDisabled =
            dialogueActive || isComprehended || isUnavailableInsight || isTutorialLocked;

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
                isDimmed ? 'act-deduction-cloud--dimmed' : ''
              } ${isSelected ? 'act-deduction-cloud--selected' : ''} ${
                isMatchedNode ? 'act-deduction-cloud--matched' : ''
              } ${isErrorNode ? 'act-deduction-cloud--error' : ''} ${
                isTutorialTarget ? 'act-deduction-cloud--tutorial-target' : ''
              }`}
              style={{
                left: `${node.x}px`,
                top: `${node.y}px`,
              }}
              aria-pressed={isInsight ? isSelected : undefined}
              onClick={handleClick}
            >
              <span className="act-deduction-cloud__title">{node.title}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
