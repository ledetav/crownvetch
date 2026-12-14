/**
 * Сценарная схема-цепочка для выбранного акта в разделе «О блоге → Акты».
 * Отрисовывает сцены сверху вниз в виде соединённой схемы из свёрнутых по умолчанию
 * блоков-разворотов (аккордеонов), выносит действия в нераскрывающиеся блоки-мостики
 * между сценами, поддерживает сходящиеся ветки (8.1 / 8.2 → 9) и автофокус
 * с автоматическим раскрытием сцены при переходе по якорной ссылке из таблицы готовности.
 */
import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import type { BlogActFlowNode, BlogActId } from '../../types/project';
import { formatActFlowForClipboard } from '../../utils/blogActClipboard';
import { copyTextToClipboard } from '../../utils/clipboard';
import { BlogActActionBridge } from './BlogActActionBridge';
import { BlogActSceneCard } from './BlogActSceneCard';

/** Входные свойства компонента сценарной схемы акта */
interface BlogActFlowchartProps {
  /** Идентификатор активного акта для сброса состояния раскрытия при переключении */
  actId: BlogActId;
  /** Упорядоченный список узлов схемы (сцены, мостики-действия и ветвления) */
  flow: BlogActFlowNode[];
  /** Идентификатор целевой сцены из якоря URL для автофокуса и раскрытия */
  focusedSceneId?: string | null;
}

/**
 * Собирает плоский список всех идентификаторов сцен из линейных узлов и веток.
 * @param flow Узлы сценарной цепочки акта.
 * @returns Массив идентификаторов всех сцен акта.
 */
function collectAllSceneIds(flow: BlogActFlowNode[]): string[] {
  const ids: string[] = [];
  for (const node of flow) {
    if (node.kind === 'scene') {
      ids.push(node.scene.id);
    } else if (node.kind === 'branch') {
      for (const column of node.columns) {
        if (column.scene) {
          ids.push(column.scene.id);
        }
        // Учитываем последовательные дополнительные сцены внутри колонки ветки
        if (column.followUpSteps) {
          for (const step of column.followUpSteps) {
            ids.push(step.scene.id);
          }
        }
      }
    }
  }
  return ids;
}

/**
 * Отрисовывает вертикальную схему-цепочку сцен выбранного акта с мостиками-действиями,
 * сходящимися ветками и автоматическим раскрытием/фокусировкой сцены по якорной ссылке.
 * @param props Идентификатор акта, узлы схемы и необязательный ID целевой сцены.
 * @returns JSX-разметка сценарной цепочки.
 */
export function BlogActFlowchart({ actId, flow, focusedSceneId = null }: BlogActFlowchartProps) {
  const allSceneIds = useMemo(() => collectAllSceneIds(flow), [flow]);

  const [expandedIds, setExpandedIds] = useState<Set<string>>(() =>
    focusedSceneId && allSceneIds.includes(focusedSceneId)
      ? new Set([focusedSceneId])
      : new Set(),
  );
  const [isScenarioCopied, setIsScenarioCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  // Сбрасываем статус копирования сценария при переключении акта и очищаем таймер при размонтировании
  useEffect(() => {
    setIsScenarioCopied(false);
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, [actId, flow]);

  // При переключении акта сбрасываем открытые сцены, но сразу раскрываем целевую сцену из якоря
  useEffect(() => {
    if (focusedSceneId && allSceneIds.includes(focusedSceneId)) {
      setExpandedIds(new Set([focusedSceneId]));
      return;
    }
    setExpandedIds(new Set());
  }, [actId, focusedSceneId, allSceneIds]);

  // После раскрытия целевой сцены плавно прокручиваем страницу к ней и переводим клавиатурный фокус
  useEffect(() => {
    if (!focusedSceneId || !allSceneIds.includes(focusedSceneId)) {
      return;
    }

    const frameId = window.requestAnimationFrame(() => {
      const cardEl = document.getElementById(focusedSceneId);
      const triggerEl = document.getElementById(`${focusedSceneId}-trigger`);
      if (cardEl) {
        cardEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
      if (triggerEl instanceof HTMLElement) {
        triggerEl.focus({ preventScroll: true });
      }
    });

    return () => window.cancelAnimationFrame(frameId);
  }, [focusedSceneId, allSceneIds]);

  /** Переключает развёрнутое состояние отдельной сцены */
  const handleToggleScene = (sceneId: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(sceneId)) {
        next.delete(sceneId);
      } else {
        next.add(sceneId);
      }
      return next;
    });
  };

  /** Разворачивает все сцены текущего акта одновременно */
  const handleExpandAll = () => {
    setExpandedIds(new Set(allSceneIds));
  };

  /** Сворачивает все сцены текущего акта */
  const handleCollapseAll = () => {
    setExpandedIds(new Set());
  };

  /** Копирует сценарий всех сцен акта в структурированном текстовом формате в буфер обмена */
  const handleCopyScenario = async () => {
    const formattedScenario = formatActFlowForClipboard(flow);
    await copyTextToClipboard(formattedScenario);
    setIsScenarioCopied(true);
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    copyTimerRef.current = window.setTimeout(() => {
      setIsScenarioCopied(false);
    }, 2000);
  };

  const expandedCount = expandedIds.size;
  const totalCount = allSceneIds.length;
  const allExpanded = totalCount > 0 && expandedCount === totalCount;

  return (
    <div className="act-flowchart">
      <div className="act-flowchart__toolbar">
        <span className="act-flowchart__counter">
          Сцен в цепочке: <strong>{totalCount}</strong>
          {expandedCount > 0 ? ` · открыто ${expandedCount}` : ''}
        </span>

        <div className="act-flowchart__controls">
          <button
            type="button"
            className={`act-flowchart__ctrl-btn act-flowchart__ctrl-btn--copy ${
              isScenarioCopied ? 'act-flowchart__ctrl-btn--copied' : ''
            }`}
            onClick={() => void handleCopyScenario()}
          >
            {isScenarioCopied ? 'Скопировано ✓' : 'Скопировать сценарий'}
          </button>
          <button
            type="button"
            className="act-flowchart__ctrl-btn"
            disabled={allExpanded}
            onClick={handleExpandAll}
          >
            Развернуть все
          </button>
          <button
            type="button"
            className="act-flowchart__ctrl-btn"
            disabled={expandedCount === 0}
            onClick={handleCollapseAll}
          >
            Свернуть все
          </button>
        </div>
      </div>

      <ol className="act-flowchart__chain" aria-label="Сценарная цепочка акта">
        {flow.map((node, index) => {
          const isLast = index === flow.length - 1;
          const nextNode = flow[index + 1];
          // Перед ветвлением стрелка рисуется самим узлом ветвления (вилка вниз в две колонки)
          const showConnectorAfter = !isLast && nextNode?.kind !== 'branch';

          return (
            <li key={node.id} className="act-flowchart__step">
              {node.kind === 'scene' && (
                <BlogActSceneCard
                  scene={node.scene}
                  isExpanded={expandedIds.has(node.scene.id)}
                  isFocused={focusedSceneId === node.scene.id}
                  onToggle={handleToggleScene}
                />
              )}

              {node.kind === 'action' && <BlogActActionBridge action={node.action} />}

              {node.kind === 'branch' && (() => {
                const leftColumn = node.columns[0];
                const rightColumn = node.columns[1];
                const leftLoopsWithArrow = Boolean(leftColumn?.loopsBack && !leftColumn.afterAction);
                const leftExitsDown = !leftColumn?.loopsBack;
                const rightExitsDown = !rightColumn?.loopsBack;
                const mergeModifier =
                  leftExitsDown && rightExitsDown
                    ? 'act-flow-branch__rails--bottom'
                    : rightExitsDown
                      ? 'act-flow-branch__rails--bottom-right'
                      : 'act-flow-branch__rails--bottom-left';

                return (
                  <div
                    className={`act-flow-branch ${
                      leftLoopsWithArrow ? 'act-flow-branch--loop-left' : ''
                    }`}
                  >
                    {/* Возвратная стрелка-петля по левому краю ветки обратно к предыдущей сцене */}
                    {leftLoopsWithArrow && (
                      <div className="act-flow-branch__return-track" aria-hidden="true">
                        {leftColumn?.returnLabel && (
                          <span className="act-flow-branch__return-caption">
                            {leftColumn.returnLabel}
                          </span>
                        )}
                        <span className="act-flow-branch__return-arrow" />
                      </div>
                    )}

                    {/* Разветвление сверху вниз в две параллельные ветки */}
                    <div className="act-flow-branch__fork" aria-hidden="true">
                      <span className="act-flow-branch__stem" />
                      <div className="act-flow-branch__rails act-flow-branch__rails--top">
                        <span className="act-flow-branch__rail-left">
                          <span className="act-flow-branch__down-arrow" />
                        </span>
                        <span className="act-flow-branch__rail-right">
                          <span className="act-flow-branch__down-arrow" />
                        </span>
                      </div>
                    </div>

                    {/* Параллельные колонки ветвления: входное действие, сцена и закрывающее действие/возврат */}
                    <div className="act-flow-branch__grid">
                      {node.columns.map((column, colIdx) => {
                        const columnKey =
                          column.id ??
                          column.scene?.id ??
                          column.beforeAction?.id ??
                          `${node.id}-col-${colIdx}`;

                        const isPassThrough = !column.scene && !column.loopsBack;
                        const hasReturnLoopArrow = Boolean(column.loopsBack && !column.afterAction);

                        return (
                          <div
                            key={columnKey}
                            className={`act-flow-branch__col ${
                              isPassThrough ? 'act-flow-branch__col--pass-through' : ''
                            }`}
                          >
                            {column.beforeAction && (
                              <>
                                <BlogActActionBridge action={column.beforeAction} compact />
                                {column.scene && (
                                  <div
                                    className="act-flow-connector act-flow-connector--compact act-flow-connector--amber"
                                    aria-hidden="true"
                                  >
                                    <span className="act-flow-connector__line" />
                                    <span className="act-flow-connector__arrow" />
                                  </div>
                                )}
                              </>
                            )}

                            {column.scene && (
                              <BlogActSceneCard
                                scene={column.scene}
                                isExpanded={expandedIds.has(column.scene.id)}
                                isFocused={focusedSceneId === column.scene.id}
                                onToggle={handleToggleScene}
                              />
                            )}

                            {/* Дополнительные последовательные шаги (действие + сцена) внутри ветки */}
                            {column.followUpSteps?.map((step) => (
                              <Fragment key={step.scene.id}>
                                <div
                                  className="act-flow-connector act-flow-connector--compact"
                                  aria-hidden="true"
                                >
                                  <span className="act-flow-connector__line" />
                                  <span className="act-flow-connector__arrow" />
                                </div>
                                {step.beforeAction && (
                                  <>
                                    <BlogActActionBridge action={step.beforeAction} compact />
                                    <div
                                      className="act-flow-connector act-flow-connector--compact act-flow-connector--amber"
                                      aria-hidden="true"
                                    >
                                      <span className="act-flow-connector__line" />
                                      <span className="act-flow-connector__arrow" />
                                    </div>
                                  </>
                                )}
                                <BlogActSceneCard
                                  scene={step.scene}
                                  isExpanded={expandedIds.has(step.scene.id)}
                                  isFocused={focusedSceneId === step.scene.id}
                                  onToggle={handleToggleScene}
                                />
                              </Fragment>
                            ))}

                            {column.afterAction && (
                              <>
                                <div
                                  className="act-flow-connector act-flow-connector--compact"
                                  aria-hidden="true"
                                >
                                  <span className="act-flow-connector__line" />
                                  <span className="act-flow-connector__arrow" />
                                </div>
                                <BlogActActionBridge action={column.afterAction} compact />
                              </>
                            )}

                            {hasReturnLoopArrow && (
                              <div className="act-flow-branch__return-exit">
                                <span className="act-flow-branch__return-exit-mobile">
                                  ↩ {column.returnLabel ?? 'Возврат к предыдущей сцене'}
                                </span>
                              </div>
                            )}

                            {/* Гибкая вертикальная линия вытягивает короткую колонку до общей планки слияния */}
                            {!column.loopsBack && (
                              <div
                                className={`act-flow-branch__exit-line ${
                                  isPassThrough ? 'act-flow-branch__exit-line--passthrough' : ''
                                }`}
                                aria-hidden="true"
                              />
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Схождение выходных веток к центральной стрелке следующей сцены */}
                    {(leftExitsDown || rightExitsDown) && (
                      <div className="act-flow-branch__merge" aria-hidden="true">
                        <div className={`act-flow-branch__rails ${mergeModifier}`}>
                          <span
                            className={
                              leftExitsDown
                                ? 'act-flow-branch__rail-left'
                                : 'act-flow-branch__rail-empty'
                            }
                          />
                          <span
                            className={
                              rightExitsDown
                                ? 'act-flow-branch__rail-right'
                                : 'act-flow-branch__rail-empty'
                            }
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}

              {showConnectorAfter && (
                <div
                  className={`act-flow-connector ${
                    node.kind === 'action' ? 'act-flow-connector--amber' : ''
                  } ${node.kind === 'branch' ? 'act-flow-connector--from-branch' : ''}`}
                  aria-hidden="true"
                >
                  <span className="act-flow-connector__line" />
                  <span className="act-flow-connector__arrow" />
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
