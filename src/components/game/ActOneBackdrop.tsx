/**
 * Атмосферный процедурный 16:9 фон-заготовка (слой z-index: 10) для прототипа Акта I.
 * Используется на этапе сборки игровой рамки до подключения финальных 16:9 иллюстраций:
 * передаёт ноябрьский ливень за окном, полумрак гостиной, холодный отсвет ноутбука
 * и мягкий тёплый акцент комнаты, позволяя сразу оценить контраст диалогов и часов.
 */
import type { GameSceneMode } from '../../types/game';

/** Свойства процедурного фона-заготовки 16:9 */
export interface ActOneBackdropProps {
  /** Режим сцены: крупный план катсцены (text_quest) или общий план гостиной (visual_novel) */
  mode: GameSceneMode;
  /** Показана ли лужа на полу (в режиме гостиной) */
  showPuddle?: boolean;
}

/**
 * Рендерит атмосферный 16:9 SVG-фон ноябрьской гостиной для прототипа Акта I.
 * @param props Режим сцены и признак наличия лужи на полу.
 * @returns JSX-разметка фонового слоя z-index: 10.
 */
export function ActOneBackdrop({ mode, showPuddle = true }: ActOneBackdropProps) {
  const isLivingRoom = mode === 'visual_novel';

  return (
    <div
      className={`act-stage-backdrop ${isLivingRoom ? 'act-stage-backdrop--living-room' : ''}`}
      aria-hidden="true"
    >
      <svg
        className="act-stage-backdrop__svg"
        viewBox="0 0 1280 720"
        preserveAspectRatio="xMidYMid slice"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <radialGradient id="act1-laptop-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#4ad2e2" stopOpacity="0.28" />
            <stop offset="55%" stopColor="#1e687a" stopOpacity="0.1" />
            <stop offset="100%" stopColor="#091116" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="act1-lamp-glow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#e8be67" stopOpacity="0.22" />
            <stop offset="60%" stopColor="#8f6528" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#091116" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="act1-window-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0c1c28" />
            <stop offset="55%" stopColor="#122b3a" />
            <stop offset="100%" stopColor="#0a161f" />
          </linearGradient>
          <linearGradient id="act1-floor" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#10181d" />
            <stop offset="100%" stopColor="#070c0f" />
          </linearGradient>
        </defs>

        {/* Силуэт деревянных стен и пола гостиной */}
        <rect x="0" y="0" width="1280" height="472" fill="#0d151a" />
        <rect x="0" y="472" width="1280" height="248" fill="url(#act1-floor)" />
        <line x1="0" y1="472" x2="1280" y2="472" stroke="#223038" strokeWidth="1.5" />

        {/* Окно с ноябрьским ливнем слева */}
        <g>
          <rect x="108" y="84" width="236" height="280" fill="url(#act1-window-sky)" stroke="#243540" strokeWidth="4" />
          <line x1="226" y1="84" x2="226" y2="364" stroke="#1e2d36" strokeWidth="4" />
          <line x1="108" y1="214" x2="344" y2="214" stroke="#1e2d36" strokeWidth="4" />
          {/* Косые струи осеннего дождя за стеклом */}
          <g stroke="#5eb7c9" strokeOpacity="0.24" strokeWidth="1.2" strokeLinecap="round">
            <line x1="142" y1="98" x2="126" y2="146" />
            <line x1="184" y1="114" x2="164" y2="174" />
            <line x1="214" y1="158" x2="196" y2="206" />
            <line x1="258" y1="102" x2="240" y2="156" />
            <line x1="306" y1="126" x2="284" y2="194" />
            <line x1="162" y1="236" x2="140" y2="304" />
            <line x1="208" y1="250" x2="188" y2="320" />
            <line x1="274" y1="230" x2="252" y2="300" />
            <line x1="322" y1="264" x2="300" y2="338" />
          </g>
        </g>

        {/* Силуэт книжного стеллажа в центре/справа */}
        <g opacity={isLivingRoom ? '0.88' : '0.62'}>
          <rect x="854" y="92" width="248" height="380" fill="#111a20" stroke="#1e2b33" strokeWidth="2" />
          <line x1="854" y1="184" x2="1102" y2="184" stroke="#223039" strokeWidth="3" />
          <line x1="854" y1="278" x2="1102" y2="278" stroke="#223039" strokeWidth="3" />
          <line x1="854" y1="372" x2="1102" y2="372" stroke="#223039" strokeWidth="3" />
          {/* Корешки книг и папок */}
          <rect x="872" y="122" width="16" height="60" fill="#1e2d35" />
          <rect x="892" y="132" width="14" height="50" fill="#2a363c" />
          <rect x="910" y="116" width="18" height="66" fill="#233138" />
          <rect x="954" y="210" width="16" height="66" fill="#29353c" />
          <rect x="974" y="220" width="14" height="56" fill="#1d2b32" />
          <rect x="992" y="206" width="20" height="70" fill="#2e3b42" />
          <rect x="880" y="304" width="18" height="66" fill="#243138" />
          <rect x="902" y="318" width="14" height="52" fill="#1b2830" />
        </g>

        {/* Силуэт низкой тумбы и деревянного домика сурка у окна */}
        <g>
          <rect x="96" y="388" width="268" height="84" fill="#151f25" stroke="#26343d" strokeWidth="1.5" />
          <rect x="122" y="324" width="168" height="64" rx="2" fill="#1b2429" stroke="#313f47" strokeWidth="1.5" />
          <path d="M180 388 C180 364, 212 364, 212 388 Z" fill="#0b1115" />
        </g>

        {/* Силуэт дивана и журнального столика с ноутбуком */}
        <g opacity={isLivingRoom ? '0.92' : '0.78'}>
          <rect x="448" y="346" width="356" height="126" rx="4" fill="#162128" stroke="#24343e" strokeWidth="1.5" />
          <rect x="524" y="446" width="204" height="44" fill="#1a242b" stroke="#2a3942" strokeWidth="1.5" />
          {/* Открытый экран ноутбука */}
          <polygon points="588,444 656,444 648,402 596,402" fill="#2b7e91" fillOpacity="0.45" stroke="#5ad4e6" strokeOpacity="0.55" strokeWidth="1.2" />
        </g>

        {/* Лужица воды на полу перед диваном в режиме гостиной */}
        {isLivingRoom && showPuddle && (
          <g>
            <ellipse cx="626" cy="534" rx="116" ry="22" fill="#34b9c8" fillOpacity="0.16" stroke="#64d6e6" strokeOpacity="0.42" strokeWidth="1.4" />
            <ellipse cx="614" cy="531" rx="56" ry="8" fill="#8ce5f2" fillOpacity="0.14" />
          </g>
        )}

        {/* Световые пятна: холодный экран ноутбука и тёплый отблеск комнаты */}
        <circle cx="624" cy="408" r="240" fill="url(#act1-laptop-glow)" />
        <circle cx="964" cy="248" r="260" fill="url(#act1-lamp-glow)" />
      </svg>
    </div>
  );
}
