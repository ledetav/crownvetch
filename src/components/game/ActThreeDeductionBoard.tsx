/**
 * Интерактив #2 Акта III (Сцена 4): фонтейнская дедукция для определения точки входа
 * в 1859 году («Когда именно мы оказались и сколько времени у нас в запасе?»).
 * Включает:
 * - осмысление стартового узла «Осмотр мансарды (1859)» с распадом на 3 облачка;
 * - осмысление узла «Дневник Лин Сюаня (2026)» через отдельную полноэкранную сцену
 *   раскрытого PNG-дневника с теми же 4 разворотами и кнопкой «Выбрать разворот»;
 * - сопоставление пар узлов-мыслей с проверкой всех 4 связок и особой реакцией на ошибочные пары;
 * - подачу финального вывода «Старт: 17:45, 24 ноября 1859 (12 часов до рассвета)».
 */
import { useState } from 'react';
import { ACT_ONE_DESK_BG, ACT_ONE_DESK_LAYERS } from '../../data/actOneScript';
import {
  ACT_THREE_DEDUCTION_INITIAL_NODES,
  ACT_THREE_DEDUCTION_NODES,
  ACT_THREE_DEDUCTION_QUESTION,
  ACT_THREE_DIARY_SPREAD_CHOICES,
  findActThreeDeductionMatch,
  getActThreeDeductionPairKey,
  getActThreeWrongPairFeedback,
  type ActThreeDeductionInsightId,
  type ActThreeDeductionNodeId,
  type ActThreeDeductionSourceId,
} from '../../data/actThreeDeduction';
import { LINWEI_SPRITE_ASSETS } from '../../data/gameCharacterSprites';
import { getPreloadedAssetUrl } from '../../services/gameAssetPreloader';
import { ActOneDiaryReader } from './ActOneDiaryReader';

/** Свойства доски фонтейнской дедукции Акта III */
export interface ActThreeDeductionBoardProps {
  /** Колбэк завершения дедукции после подачи финального вывода */
  onComplete: () => void;
}

/**
 * Рендерит интерактивный экран фонтейнской дедукции Сцены 4 Акта III
 * с переходом в отдельную сцену раскрытого дневника при осмотре узла «Дневник Лин Сюаня (2026)».
 * @param props Колбэк завершения дедукции.
 * @returns JSX-разметка экрана дедукции Акта III.
 */
export function ActThreeDeductionBoard({ onComplete }: ActThreeDeductionBoardProps) {
  const [unlockedNodes, setUnlockedNodes] = useState<ActThreeDeductionNodeId[]>(
    ACT_THREE_DEDUCTION_INITIAL_NODES,
  );
  const [comprehendedSources, setComprehendedSources] = useState<ActThreeDeductionSourceId[]>([]);
  const [selectedInsight, setSelectedInsight] = useState<ActThreeDeductionInsightId | null>(null);
  const [consumedInsights, setConsumedInsights] = useState<ActThreeDeductionInsightId[]>([]);
  const [testedWrongPairs, setTestedWrongPairs] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{ speaker: string; text: string; tone: 'info' | 'error' | 'success' }>({
    speaker: 'Лин Вэй',
    text: 'Нужно сопоставить наблюдения Сяоши из 1859-го, мой дневник и дагеротип. С чего начнём?',
    tone: 'info',
  });
  const [diarySceneOpen, setDiarySceneOpen] = useState(false);
  const [diaryFeedback, setDiaryFeedback] = useState<string | null>(null);

  const conclusionUnlocked = unlockedNodes.includes('start-1745-nov24');

  /** Добавляет узлы в список открытых без дубликатов */
  const unlockNodes = (ids: ActThreeDeductionNodeId[]) => {
    setUnlockedNodes((prev) => {
      const next = [...prev];
      ids.forEach((id) => {
        if (!next.includes(id)) {
          next.push(id);
        }
      });
      return next;
    });
  };

  /** Обрабатывает клик по стартовому узлу-источнику (осмотр мансарды или дневник) */
  const handleComprehendSource = (sourceId: ActThreeDeductionSourceId) => {
    if (comprehendedSources.includes(sourceId)) {
      return;
    }
    setSelectedInsight(null);

    if (sourceId === 'attic-1859') {
      setComprehendedSources((prev) => [...prev, 'attic-1859']);
      unlockNodes(['pocket-watch', 'camera-mercury', 'unopened-letters']);
      setFeedback({
        speaker: 'Чэн Сяоши (1859)',
        text: 'Разложил по полочкам то, что вижу на верстаке: карманные часы на 5:45, закрытая камера рядом с тёплой ртутной баней и стопка нераспечатанных конвертов со штемпелями.',
        tone: 'success',
      });
      return;
    }

    // Для узла «Дневник Лин Сюаня (2026)» открываем отдельную полноэкранную сцену с разворотами дневника
    setDiaryFeedback(null);
    setDiarySceneOpen(true);
  };

  /** Проверяет выбранный игроком разворот дневника на отдельной сцене-читалке */
  const handleSelectDiarySpread = (spreadIndex: number) => {
    const spread = ACT_THREE_DIARY_SPREAD_CHOICES[spreadIndex];
    if (!spread) {
      return;
    }
    if (!spread.isCorrect) {
      setDiaryFeedback(spread.feedback);
      return;
    }
    setDiarySceneOpen(false);
    setDiaryFeedback(null);
    setComprehendedSources((prev) => (prev.includes('diary-2026') ? prev : [...prev, 'diary-2026']));
    unlockNodes(['nov-24-entry']);
    setFeedback({
      speaker: 'Лин Вэй',
      text: spread.feedback,
      tone: 'success',
    });
  };

  /** Обрабатывает выбор и сопоставление пары узлов-мыслей */
  const handleSelectInsight = (insightId: ActThreeDeductionInsightId) => {
    if (conclusionUnlocked || consumedInsights.includes(insightId)) {
      return;
    }

    if (selectedInsight === null) {
      setSelectedInsight(insightId);
      setFeedback({
        speaker: 'Лин Вэй',
        text: `Выбран узел «${ACT_THREE_DEDUCTION_NODES[insightId].title}». ${ACT_THREE_DEDUCTION_NODES[insightId].detail}`,
        tone: 'info',
      });
      return;
    }

    if (selectedInsight === insightId) {
      setSelectedInsight(null);
      return;
    }

    const match = findActThreeDeductionMatch(selectedInsight, insightId);
    if (match) {
      setConsumedInsights((prev) => [...prev, selectedInsight, insightId]);
      unlockNodes([match.unlocks]);
      setSelectedInsight(null);
      setFeedback({
        speaker: match.speaker,
        text: match.thought,
        tone: 'success',
      });
      return;
    }

    const pairKey = getActThreeDeductionPairKey(selectedInsight, insightId);
    setTestedWrongPairs((prev) => (prev.includes(pairKey) ? prev : [...prev, pairKey]));
    setFeedback({
      speaker: 'Лин Вэй',
      text: getActThreeWrongPairFeedback(selectedInsight, insightId),
      tone: 'error',
    });
    setSelectedInsight(null);
  };

  return (
    <section className="act-deduction-board act3-deduction-board" aria-label="Фонтейнская дедукция Акта III">
      {/* Центральное атмосферное свечение */}
      <svg className="act-deduction-board__svg" viewBox="0 0 1280 720" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <radialGradient id="act3DeductionGlow" cx="50%" cy="46%" r="54%">
            <stop offset="0%" stopColor={conclusionUnlocked ? '#e8be67' : '#3bc7d6'} stopOpacity="0.2" />
            <stop offset="56%" stopColor="#0b151c" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#04080b" stopOpacity="0" />
          </radialGradient>
        </defs>
        <rect width="1280" height="720" fill="url(#act3DeductionGlow)" />
      </svg>

      {/* Верхний вопрос дедукции */}
      <div className="act3-deduction-question" role="heading" aria-level={2}>
        <span className="act3-deduction-question__tag">Дедукция · 1859 ↔ 2026</span>
        <span className="act3-deduction-question__text">{ACT_THREE_DEDUCTION_QUESTION}</span>
      </div>

      {/* Спрайт Лин Вэя в центре */}
      <div className={`act-deduction-sprite ${conclusionUnlocked ? 'act-deduction-sprite--idea' : ''}`}>
        <img
          src={getPreloadedAssetUrl(
            LINWEI_SPRITE_ASSETS[conclusionUnlocked ? 'idea' : 'thoughtful'],
          )}
          alt="Лин Вэй размышляет над точкой входа"
          className="act-deduction-sprite__image"
          draggable={false}
        />
      </div>

      {/* Облачка-узлы дедукции */}
      <div className="act-deduction-nodes" role="group" aria-label="Узлы фонтейнской дедукции">
        {unlockedNodes.map((nodeId) => {
          const node = ACT_THREE_DEDUCTION_NODES[nodeId];
          const isSource = node.kind === 'source';
          const isInsight = node.kind === 'insight';
          const isConclusion = node.kind === 'conclusion';
          const isComprehended =
            isSource && comprehendedSources.includes(node.id as ActThreeDeductionSourceId);
          const isConsumed =
            isInsight && consumedInsights.includes(node.id as ActThreeDeductionInsightId);
          const isSelected = isInsight && selectedInsight === node.id;
          const isPairTestedWrong =
            isInsight &&
            selectedInsight !== null &&
            selectedInsight !== node.id &&
            testedWrongPairs.includes(
              getActThreeDeductionPairKey(selectedInsight, node.id as ActThreeDeductionInsightId),
            );
          const isDisabled = isComprehended || isConsumed || isPairTestedWrong || diarySceneOpen;

          return (
            <button
              key={node.id}
              type="button"
              disabled={isDisabled}
              className={`act-deduction-cloud act-deduction-cloud--${node.kind} act3-deduction-cloud ${
                isComprehended || isConsumed || isPairTestedWrong ? 'act-deduction-cloud--dimmed' : ''
              } ${isSelected ? 'act-deduction-cloud--selected' : ''} ${
                isConclusion ? 'act-deduction-cloud--conclusion' : ''
              }`}
              style={{ left: `${node.x}px`, top: `${node.y}px` }}
              onClick={() => {
                if (isSource) {
                  handleComprehendSource(node.id as ActThreeDeductionSourceId);
                } else if (isInsight) {
                  handleSelectInsight(node.id as ActThreeDeductionInsightId);
                } else if (isConclusion) {
                  onComplete();
                }
              }}
            >
              <span className="act-deduction-cloud__title act3-deduction-cloud__title">
                {node.title}
              </span>
            </button>
          );
        })}
      </div>

      {/* Нижняя строка комментариев и подсказок дедукции */}
      <div className={`act3-deduction-feedback act3-deduction-feedback--${feedback.tone}`} role="status" aria-live="polite">
        <span className="act3-deduction-feedback__speaker">{feedback.speaker}</span>
        <p className="act3-deduction-feedback__text">{feedback.text}</p>
        {conclusionUnlocked && (
          <button
            type="button"
            className="act3-deduction-submit"
            onClick={onComplete}
          >
            Подать вывод →
          </button>
        )}
      </div>

      {/* Отдельная полноэкранная сцена раскрытого PNG-дневника с 4 разворотами и кнопкой выбора */}
      {diarySceneOpen && (
        <div
          className="act3-diary-scene"
          role="dialog"
          aria-modal="true"
          aria-label="Дневник Лин Сюаня — выбор разворота для дедукции"
        >
          {/* Фон деревянного стола и раскрытого PNG-дневника */}
          <div className="act-desk-backdrop act3-diary-scene__backdrop" aria-hidden="true">
            <img
              src={getPreloadedAssetUrl(ACT_ONE_DESK_BG)}
              alt=""
              className="act-desk-layer act-desk-layer--base"
              decoding="sync"
              loading="eager"
              draggable={false}
            />
            <img
              src={getPreloadedAssetUrl(ACT_ONE_DESK_LAYERS.diaryOpen)}
              alt=""
              className="act-desk-layer act-diary-spread-layer"
              decoding="sync"
              loading="eager"
              draggable={false}
            />
          </div>

          {/* Общая читалка дневника в режиме выбора нужного разворота */}
          <ActOneDiaryReader
            mode="select"
            showFontOnboarding={false}
            onSelectSpread={handleSelectDiarySpread}
            onSpreadChange={() => setDiaryFeedback(null)}
            onClose={() => {
              setDiaryFeedback(null);
              setDiarySceneOpen(false);
            }}
            selectionFeedback={diaryFeedback}
          />
        </div>
      )}
    </section>
  );
}
