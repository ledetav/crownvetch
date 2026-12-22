/**
 * Стартовая страница Акта III по маршруту /act-3.
 * При переходе из финала Акта II (ослепительно-белой вспышки) запускает экран предзагрузки Акта III:
 * выгружает из памяти неиспользуемые далее материалы Акта II, подгружает ресурсы Акта III
 * с песочными часами и прогресс-баром 0%–100%, после чего открывает стартовую точку Акта III.
 */
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GameActPreloader } from '../components/game/GameActPreloader';
import { GameStage } from '../components/game/GameStage';
import { saveCurrentActProgress } from '../services/gameProgressStore';
import '../styles/gameStage.css';

/**
 * Рендерит стартовую площадку Акта III на маршруте /act-3.
 * @returns JSX-разметка страницы Акта III.
 */
export function ActThreePage() {
  const navigate = useNavigate();
  const [actReady, setActReady] = useState(false);

  useEffect(() => {
    document.title = 'Акт III — ВЯЗЕЛЬ // ЛИН ВЭЙ';
    saveCurrentActProgress(3);
  }, []);

  /** Снимает экран предзагрузки после подготовки ресурсов Акта III */
  const handleActReady = useCallback(() => {
    setActReady(true);
  }, []);

  return (
    <GameStage
      mode="text_fullscreen"
      epoch="1859"
      text="Акт III — в разработке."
      advanceLabel="Вернуться в Акт II"
      onAdvance={() => navigate('/act-2')}
      preloaderOverlay={!actReady ? <GameActPreloader actId={3} onReady={handleActReady} /> : undefined}
    />
  );
}
