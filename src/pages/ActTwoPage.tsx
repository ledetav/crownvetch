/**
 * Стартовая страница Акта II по маршруту /act-2.
 * При переходе из Акта I запускает экран предзагрузки Акта II:
 * выгружает из памяти неиспользуемые далее материалы Акта I, дозагружает ресурсы Акта II
 * с песочными часами и реальным прогресс-баром 0%–100%, после чего открывает площадку Акта II.
 */
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GameActPreloader } from '../components/game/GameActPreloader';
import { GameStage } from '../components/game/GameStage';
import { saveCurrentActProgress } from '../services/gameProgressStore';
import '../styles/gameStage.css';

/**
 * Рендерит страницу перехода и стартовую площадку Акта II на маршруте /act-2.
 * @returns JSX-разметка страницы Акта II.
 */
export function ActTwoPage() {
  const navigate = useNavigate();
  const [actReady, setActReady] = useState(false);

  useEffect(() => {
    document.title = 'Акт II — ВЯЗЕЛЬ // ЛИН ВЭЙ';
    saveCurrentActProgress(2);
  }, []);

  /** Снимает экран предзагрузки после подготовки ресурсов Акта II */
  const handleActReady = useCallback(() => {
    setActReady(true);
  }, []);

  return (
    <GameStage
      mode="text_fullscreen"
      epoch="2026"
      text="Акт II — в разработке."
      advanceLabel="Вернуться в Акт I"
      onAdvance={() => navigate('/act-1')}
      preloaderOverlay={!actReady ? <GameActPreloader actId={2} onReady={handleActReady} /> : undefined}
    />
  );
}
