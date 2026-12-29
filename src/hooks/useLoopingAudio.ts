/**
 * Универсальный хук управления зацикленной фоновой музыкой для шапки (/) и страницы поздравлений (/wishes).
 * Обеспечивает синхронный запуск из пользовательского жеста (для обхода политики автовоспроизведения),
 * мягкое переключение звука без обрывов и гарантированную остановку трека при уходе со страницы.
 */
import { useCallback, useEffect, useRef, useState } from 'react';

/** Параметры хука зацикленного аудиосопровождения */
export interface UseLoopingAudioOptions {
  /** Источник аудиофайла (обычный URL или предзагруженный Blob Object URL) */
  src: string | null;
  /** Должна ли музыка играть в текущий момент */
  active: boolean;
  /** Целевая громкость воспроизведения (0..1, по умолчанию 0.78) */
  volume?: number;
}

/** Возвращаемый интерфейс управления зацикленным треком */
export interface UseLoopingAudioResult {
  /** Отключён ли звук пользователем */
  isMuted: boolean;
  /** Идёт ли фактическое воспроизведение аудио */
  isPlaying: boolean;
  /** Заблокировал ли браузер автозапуск до первого взаимодействия пользователя */
  autoplayBlocked: boolean;
  /** Синхронный запуск воспроизведения (вызывать напрямую из клика или нажатия клавиши) */
  startFromGesture: () => void;
  /** Переключение состояния звука (вкл/выкл) с автоматическим дозапуском при снятии паузы */
  toggleMute: () => void;
}

/**
 * Управляет зацикленным HTMLAudioElement с поддержкой запуска по пользовательскому жесту и очистки при размонтировании.
 * @param options Путь к аудио, флаг активности и громкость.
 * @returns Состояние воспроизведения и методы управления звуком.
 */
export function useLoopingAudio({
  src,
  active,
  volume = 0.78,
}: UseLoopingAudioOptions): UseLoopingAudioResult {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);

  // Создаём и пересоздаём экземпляр HTMLAudioElement только при смене источника трека
  useEffect(() => {
    if (!src) {
      return undefined;
    }

    const audio = new window.Audio(src);
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = volume;
    audio.muted = isMuted;
    audioRef.current = audio;

    const handlePlay = () => {
      setIsPlaying(true);
      setAutoplayBlocked(false);
    };
    const handlePause = () => {
      setIsPlaying(false);
    };

    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);

    return () => {
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.pause();
      audio.currentTime = 0;
      audio.src = '';
      if (audioRef.current === audio) {
        audioRef.current = null;
      }
      setIsPlaying(false);
    };
    // Намеренно не включаем isMuted в зависимости, чтобы переключение звука не сбрасывало трек в начало
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src, volume]);

  // Синхронизируем громкость и флаг приглушения без перезапуска трека
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }
    audio.volume = volume;
    audio.muted = isMuted;
  }, [isMuted, volume]);

  // Запускаем или останавливаем трек при изменении активности страницы
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }

    if (!active) {
      audio.pause();
      return;
    }

    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        setAutoplayBlocked(true);
      });
    }
  }, [active, src]);

  /** Запускает воспроизведение непосредственно в обработчике пользовательского клика или клавиши */
  const startFromGesture = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) {
      return;
    }
    audio.muted = isMuted;
    const playPromise = audio.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        setAutoplayBlocked(true);
      });
    }
  }, [isMuted]);

  /** Переключает режим «Звук вкл / выкл» и разблокирует воспроизведение при необходимости */
  const toggleMute = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) {
      setIsMuted((prev) => !prev);
      return;
    }

    // Если браузер ранее заблокировал автовоспроизведение, первое нажатие включает звук и запускает трек
    if (autoplayBlocked) {
      setIsMuted(false);
      audio.muted = false;
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          setAutoplayBlocked(true);
        });
      }
      return;
    }

    setIsMuted((prev) => {
      const nextMuted = !prev;
      audio.muted = nextMuted;
      if (!nextMuted && audio.paused && active) {
        void audio.play().catch(() => {
          setAutoplayBlocked(true);
        });
      }
      return nextMuted;
    });
  }, [active, autoplayBlocked]);

  return {
    isMuted,
    isPlaying,
    autoplayBlocked,
    startFromGesture,
    toggleMute,
  };
}
