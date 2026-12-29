/**
 * Корневой компонент маршрутизации SPA-приложения crownvetch.
 * Настраивает обычные URL-маршруты без якорных ссылок:
 * /tz/character, /tz/owner, отдельный раздел /tz/blog/* и /game.
 */
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { BlogActsSection } from './components/tz/BlogActsSection';
import { BlogCharactersSection } from './components/tz/BlogCharactersSection';
import { BlogHeaderSection } from './components/tz/BlogHeaderSection';
import { BlogInterfaceSection } from './components/tz/BlogInterfaceSection';
import { BlogOverviewSection } from './components/tz/BlogOverviewSection';
import { BlogPaletteSection } from './components/tz/BlogPaletteSection';
import { BlogReadinessSection } from './components/tz/BlogReadinessSection';
import { CharacterSection } from './components/tz/CharacterSection';
import { OwnerSection } from './components/tz/OwnerSection';
import { ActFourPage } from './pages/ActFourPage';
import { ActOnePage } from './pages/ActOnePage';
import { ActThreePage } from './pages/ActThreePage';
import { ActTwoPage } from './pages/ActTwoPage';
import { BlogPage } from './pages/BlogPage';
import { ComingSoonPage } from './pages/ComingSoonPage';
import { CreditsPage } from './pages/CreditsPage';
import { GamePlaceholderPage } from './pages/GamePlaceholderPage';
import { HeaderPreviewPage } from './pages/HeaderPreviewPage';
import { LandingHeaderPage } from './pages/LandingHeaderPage';
import { TzPage } from './pages/TzPage';
import { WishesPage } from './pages/WishesPage';
import { getTzHeroDataset } from './services/projectDataStore';

/**
 * Определяет корневой роутер приложения crownvetch.
 * Подставляет Vite BASE_URL в качестве basename, чтобы маршруты и ссылки
 * сохраняли базовый префикс на GitHub Pages ('/crownvetch') и работали в корне ('/').
 * @returns Корневое дерево маршрутизации React.
 */
export function App() {
  const heroData = getTzHeroDataset();
  // Нормализуем BASE_URL: для корня оставляем '/', для подпапки убираем завершающий слэш ('/crownvetch')
  const routerBasename =
    import.meta.env.BASE_URL === '/'
      ? '/'
      : import.meta.env.BASE_URL.replace(/\/+$/, '');

  return (
    <BrowserRouter basename={routerBasename}>
      <div className="app-shell">
        <main className="app-content">
          <Routes>
            {/* Корневой адрес открывает предзагрузку с часами -> «Нажмите любую кнопку» -> шапку с музыкой */}
            <Route path="/" element={<LandingHeaderPage />} />
            <Route path="/soon" element={<ComingSoonPage />} />
            <Route path="/tz" element={<TzPage />}>
              <Route index element={<Navigate to="/tz/character" replace />} />
              <Route path="character" element={<CharacterSection heroData={heroData} />} />
              <Route path="owner" element={<OwnerSection />} />
            </Route>
            <Route path="/tz/blog" element={<BlogPage />}>
              <Route index element={<Navigate to="/tz/blog/overview" replace />} />
              <Route path="overview" element={<BlogOverviewSection />} />
              <Route path="readiness" element={<BlogReadinessSection />} />
              <Route path="characters" element={<BlogCharactersSection />} />
              <Route path="palette" element={<BlogPaletteSection />} />
              <Route path="header" element={<BlogHeaderSection />} />
              <Route path="interface" element={<BlogInterfaceSection />} />
              <Route path="acts" element={<BlogActsSection />} />
            </Route>
            <Route path="/act-1" element={<ActOnePage />} />
            <Route path="/act-2" element={<ActTwoPage />} />
            <Route path="/act-3" element={<ActThreePage />} />
            <Route path="/act-4" element={<ActFourPage />} />
            <Route path="/wishes" element={<WishesPage />} />
            <Route path="/congratulations" element={<Navigate to="/wishes" replace />} />
            <Route path="/credits" element={<CreditsPage />} />
            <Route path="/header" element={<HeaderPreviewPage />} />
            <Route path="/game" element={<GamePlaceholderPage />} />
            {/* Любые неизвестные маршруты ведут на стартовую страницу */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
