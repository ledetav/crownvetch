/**
 * Визуальный оверлей пошагового обучения для экрана дедукции («чертоги разума») в Сцене 10 Акта I.
 * Затемняет второстепенные облака и выводит карточку подсказки со стрелкой к целевому узлу,
 * шкалой прогресса из 4 шагов и кнопкой «Пропустить».
 */
import type { DeductionTutorialStep } from '../../utils/actOneDeductionTutorial';

/** Свойства визуального слоя пошагового обучения дедукции */
export interface ActOneDeductionTutorialProps {
  /** Текущий активный шаг обучения */
  step: DeductionTutorialStep;
  /** Обработчик досрочного скрытия обучения (для тех, кто хочет решать сам) */
  onSkip: () => void;
}

/**
 * Рендерит мягкое затемнение экрана дедукции и карточку пошаговой подсказки
 * со стрелкой-указателем на целевое облако и кнопкой пропуска обучения.
 * @param props Активный шаг обучения и обработчик пропуска.
 * @returns JSX-разметка оверлея обучения дедукции.
 */
export function ActOneDeductionTutorial({ step, onSkip }: ActOneDeductionTutorialProps) {
  return (
    <>
      {/* Мягкая вуаль затемнения поверх неактивных узлов (пропускает клик только к подсвеченному облаку) */}
      <div className="act-deduction-tutorial-scrim" aria-hidden="true" />

      {/* Карточка пошаговой подсказки рядом с целевым облаком */}
      <aside
        className={`act-deduction-tutorial-tip act-deduction-tutorial-tip--arrow-${step.arrow}`}
        style={{
          left: `${step.tipLeftPx}px`,
          top: `${step.tipTopPx}px`,
        }}
        role="dialog"
        aria-live="polite"
        aria-label={`Обучение дедукции, шаг ${step.stepNumber} из ${step.totalSteps}: ${step.title}`}
      >
        <div className="act-deduction-tutorial-tip__header">
          <span className="act-deduction-tutorial-tip__badge">
            Обучение · Шаг {step.stepNumber} из {step.totalSteps}
          </span>
          <button
            type="button"
            className="act-deduction-tutorial-tip__skip"
            onClick={onSkip}
          >
            Пропустить
          </button>
        </div>

        <p className="act-deduction-tutorial-tip__title">{step.title}</p>
        <p className="act-deduction-tutorial-tip__text">{step.description}</p>

        {/* Индикатор прогресса по числу шагов обучения */}
        <div className="act-deduction-tutorial-tip__progress" aria-hidden="true">
          {Array.from({ length: step.totalSteps }, (_, index) => (
            <span
              key={index}
              className={`act-deduction-tutorial-tip__dot ${
                index + 1 < step.stepNumber
                  ? 'act-deduction-tutorial-tip__dot--done'
                  : index + 1 === step.stepNumber
                    ? 'act-deduction-tutorial-tip__dot--active'
                    : ''
              }`}
            />
          ))}
        </div>
      </aside>
    </>
  );
}
