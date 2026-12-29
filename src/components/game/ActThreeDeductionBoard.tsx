/**
 * Интерактив #2 Акта III (Сцена 4): фонтейнская дедукция для определения точки входа
 * в 1859 году («Когда именно мы оказались и сколько времени у нас в запасе?»).
 * Включает:
 * - осмысление стартового узла «Осмотр мансарды (1859)» с распадом на 3 облачка;
 * - осмысление узла «Дневник Лин Сюаня (2026)» через выбор нужного из 4 разворотов;
 * - сопоставление пар узлов-мыслей с проверкой всех 4 связок и особой реакцией на ошибочные пары;
 * - подачу финального вывода «Старт: 17:45, 24 ноября 1859 (12 часов до рассвета)».
 */
import { useState } from 'react';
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

/** Свойства доски фонтейнской дедукции Акта III */
export interface ActThreeDeductionBoardProps {
  /** Колбэк завершения дедукции после подачи финального вывода */
  onComplete: () => void;
}

/**
 * Рендерит интерактивный экран фонтейнской дедукции Сцены 4 Акта III с выбором разворота дневника.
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
  const [diaryModalOpen, setDiaryModalOpen] = useState(false);
  const [diarySpreadIdx, setDiarySpreadIdx] = useState(0);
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

    // Для узла «Дневник Лин Сюаня (2026)» открываем окно выбора разворота (1–4)
    setDiaryFeedback(null);
    setDiaryModalOpen(true);
  };

  /** Проверяет выбранный игроком разворот дневника в модалке выбора */
  const handleSelectDiarySpread = () => {
    const spread = ACT_THREE_DIARY_SPREAD_CHOICES[diarySpreadIdx];
    if (!spread.isCorrect) {
      setDiaryFeedback(spread.feedback);
      return;
    }
    setDiaryModalOpen(false);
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

  const activeDiarySpread = ACT_THREE_DIARY_SPREAD_CHOICES[diarySpreadIdx];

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
          const isDisabled = isComprehended || isConsumed || isPairTestedWrong || diaryModalOpen;

          return (
            <button
              key={node.id}
              type="button"
              disabled={isDisabled}
              className={`act-deduction-cloud act-deduction-cloud--${node.kind} act3-deduction-cloud ${
                isComprehended || isConsumed || isPairTestedWrong ? 'act-deduction-cloud--dimmed' : ''
              } ${isSelected ? 'act-deduction-cloud--selected' : ''} ${
                isConclusion ? 'act3-deduction-cloud--conclusion' : ''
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

      {/* Модальное окно выбора нужного разворота дневника Лин Сюаня (1–4) */}
      {diaryModalOpen && (
        <div className="act3-diary-picker-scrim" role="dialog" aria-modal="true" aria-label="Выбор разворота дневника Лин Сюаня">
          <div className="act3-diary-picker">
            <header className="act3-diary-picker__header">
              <h3 className="act3-diary-picker__title">Дневник Лин Сюаня · выберите нужный разворот</h3>
              <button
                type="button"
                className="game-system-modal__close"
                onClick={() => setDiaryModalOpen(false)}
              >
                Закрыть
              </button>
            </header>

            <div className="act3-diary-picker__tabs" role="tablist" aria-label="Развороты дневника">
              {ACT_THREE_DIARY_SPREAD_CHOICES.map((spread, idx) => (
                <button
                  key={spread.index}
                  type="button"
                  role="tab"
                  aria-selected={idx === diarySpreadIdx}
                  className={`act3-diary-picker__tab ${
                    idx === diarySpreadIdx ? 'act3-diary-picker__tab--active' : ''
                  }`}
                  onClick={() => {
                    setDiarySpreadIdx(idx);
                    setDiaryFeedback(null);
                  }}
                >
                  Разворот {spread.index}
                </button>
              ))}
            </div>

            <div className="act3-diary-picker__page">
              <p className="act3-diary-picker__page-title">{activeDiarySpread.title}</p>
              <p className="act3-diary-picker__excerpt">{activeDiarySpread.excerpt}</p>
              <p className="act3-diary-picker__margin">На полях: {activeDiarySpread.marginNote}</p>
            </div>

            {diaryFeedback && (
              <p className="act3-diary-picker__feedback" role="alert">
                {diaryFeedback}
              </p>
            )}

            <footer className="act3-diary-picker__footer">
              <button
                type="button"
                className="act-diary-nav-btn"
                disabled={diarySpreadIdx === 0}
                onClick={() => {
                  setDiarySpreadIdx((prev) => Math.max(0, prev - 1));
                  setDiaryFeedback(null);
                }}
              >
                ← Назад
              </button>

              <button
                type="button"
                className="act-diary-nav-btn act-diary-nav-btn--finish"
                onClick={handleSelectDiarySpread}
              >
                Выбрать разворот
              </button>

              <button
                type="button"
                className="act-diary-nav-btn"
                disabled={diarySpreadIdx === ACT_THREE_DIARY_SPREAD_CHOICES.length - 1}
                onClick={() => {
                  setDiarySpreadIdx((prev) =>
                    Math.min(ACT_THREE_DIARY_SPREAD_CHOICES.length - 1, prev + 1),
                  );
                  setDiaryFeedback(null);
                }}
              >
                Далее →
              </button>
            </footer>
          </div>
        </div>
      )}
    </section>
  );
}
