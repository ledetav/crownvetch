/**
 * Единый Canvas-рендерер вихря изогнутых непересекающихся полароид-карточек для шапки crownvetch.
 * Объединяет задний (z-index: 8, за спрайтами) и передний (z-index: 16, перед спрайтами) планы
 * в одной общей физической симуляции расталкивания, благодаря чему ни одна карточка
 * не накладывается на другую. Каждая карточка предзапекается один раз и рисуется с живым
 * искривлением фотобумаги без тяжёлых CSS blur-фильтров и 3D DOM-слоёв.
 */
import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { HEADER_POLAROID_CARDS } from '../../data/headerConfig';
import { resolveAssetUrl } from '../../utils/assetUrl';
import {
  bakePolaroidCardTexture,
  createPolaroidVortexState,
  drawCurvedPolaroid,
  stepPolaroidVortex,
  type PolaroidRuntimeState,
} from '../../utils/headerPolaroidPhysics';

/** Базовое логическое разрешение холста вихря (16:9) */
const VORTEX_W = 1280;
const VORTEX_H = 720;

/** Императивный интерфейс управления вихрем из единого цикла requestAnimationFrame шапки */
export interface HeaderPolaroidVortexHandle {
  /** Выполняет шаг физики анти-наложения и перерисовывает оба плана изогнутых полароидов */
  stepAndRender: (elapsedSec: number, dtSec: number) => void;
}

/**
 * Рендерит парные Canvas-слои (задний и передний) кружащихся изогнутых полароид-карточек.
 * Оба слоя разделяют единый солвер столкновений и управляются внешним кадровым циклом.
 */
export const HeaderPolaroidVortex = forwardRef<HeaderPolaroidVortexHandle>(
  function HeaderPolaroidVortex(_props, ref) {
    const backCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const frontCanvasRef = useRef<HTMLCanvasElement | null>(null);
    const statesRef = useRef<PolaroidRuntimeState[] | null>(null);
    const texturesRef = useRef<Array<HTMLCanvasElement | null>>([]);
    const dprRef = useRef<number>(1);

    /** Отрисовывает текущие состояния всех карточек на соответствующие планы глубины */
    const renderCanvases = () => {
      const states = statesRef.current;
      const backCanvas = backCanvasRef.current;
      const frontCanvas = frontCanvasRef.current;
      if (!states || !backCanvas || !frontCanvas) {
        return;
      }

      const backCtx = backCanvas.getContext('2d');
      const frontCtx = frontCanvas.getContext('2d');
      if (!backCtx || !frontCtx) {
        return;
      }

      const dpr = dprRef.current;

      backCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      backCtx.clearRect(0, 0, VORTEX_W, VORTEX_H);

      frontCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      frontCtx.clearRect(0, 0, VORTEX_W, VORTEX_H);

      for (let i = 0; i < states.length; i += 1) {
        const tex = texturesRef.current[i];
        if (!tex) {
          continue;
        }
        const st = states[i];
        const targetCtx = st.card.layer === 'back' ? backCtx : frontCtx;
        drawCurvedPolaroid(targetCtx, tex, st);
      }
    };

    useImperativeHandle(ref, () => ({
      stepAndRender: (elapsedSec: number, dtSec: number) => {
        if (!statesRef.current) {
          return;
        }
        stepPolaroidVortex(statesRef.current, elapsedSec, dtSec);
        renderCanvases();
      },
    }));

    useEffect(() => {
      // Ограничиваем DPR значением 1.5 для идеальной чёткости полароидов при минимальной нагрузке GPU
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      dprRef.current = dpr;

      for (const canvas of [backCanvasRef.current, frontCanvasRef.current]) {
        if (canvas) {
          canvas.width = Math.round(VORTEX_W * dpr);
          canvas.height = Math.round(VORTEX_H * dpr);
        }
      }

      // Инициализируем непересекающиеся стартовые позиции и базовые бумажные текстуры сразу без задержки
      statesRef.current = createPolaroidVortexState(HEADER_POLAROID_CARDS);
      texturesRef.current = HEADER_POLAROID_CARDS.map((card, idx) =>
        bakePolaroidCardTexture(card, null, idx),
      );
      renderCanvases();

      // Асинхронно загружаем 9 ультралёгких WebP-миниатюр (~6 КБ суммарно) и перепекаем текстуры карточек
      let cancelled = false;
      const uniqueSrcs = Array.from(new Set(HEADER_POLAROID_CARDS.map((c) => c.src)));
      const loadedImages = new Map<string, HTMLImageElement>();

      uniqueSrcs.forEach((src) => {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => {
          if (cancelled) {
            return;
          }
          loadedImages.set(src, img);
          HEADER_POLAROID_CARDS.forEach((card, idx) => {
            if (card.src === src) {
              texturesRef.current[idx] = bakePolaroidCardTexture(card, img, idx);
            }
          });
          renderCanvases();
        };
        img.src = resolveAssetUrl(src);
      });

      return () => {
        cancelled = true;
      };
    }, []);

    return (
      <>
        <canvas
          ref={backCanvasRef}
          className="blog-header-vortex-canvas blog-header-vortex-canvas--back"
          aria-hidden="true"
        />
        <canvas
          ref={frontCanvasRef}
          className="blog-header-vortex-canvas blog-header-vortex-canvas--front"
          aria-hidden="true"
        />
      </>
    );
  },
);
