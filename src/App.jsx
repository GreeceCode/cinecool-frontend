import { useState, useEffect } from 'react';
import LoginForm from './pages/LoginForm';
import RegisterForm from './pages/RegisterForm';
import SeatSelectionPage from './pages/SeatSelectionPage';
import MoviesPage from './pages/MoviesPage';
import UserHistoryPage from './pages/UserHistoryPage';
import AuditPage from './pages/AuditPage';
import ReportsPage from './pages/ReportsPage';
import './App.css';

function App() {
  const [currentView, setCurrentView] = useState('auth');
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [user, setUser] = useState(null);

  const esAdmin = user?.rol?.toLowerCase() === 'admin';

  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setUser(parsedUser);
      setCurrentView('movies');
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('user');
    setUser(null);
    setCurrentView('auth');
  };

  return (
    <div className="cinecool-shell">
      <header className={`cinecool-banner ${!user ? 'cinecool-banner--auth' : ''}`}>
        <div className={`cinecool-banner-top ${!user ? 'cinecool-banner-top--auth' : ''}`}>
          <div className={`cinecool-brand ${!user ? 'cinecool-brand--auth' : ''}`}>
            <span className="cinecool-brand-tag">CINE &amp; EXPERIENCIA</span>
            <h1 className="cinecool-logo">CineCool</h1>
            <p className="cinecool-tagline">Plataforma Integral de Cartelera, Salas y Entradas</p>
          </div>

          {user && (
            <div className="cinecool-user-pill">
              <span className="cinecool-user-name">{user.nombre}</span>
              <span className={`cinecool-role-badge ${esAdmin ? 'is-admin' : 'is-client'}`}>
                {esAdmin ? 'Administrador' : 'Cliente'}
              </span>
            </div>
          )}
        </div>

        {user && (
          <nav className="cinecool-nav" aria-label="Navegación principal">
            <button
              type="button"
              onClick={() => setCurrentView('movies')}
              className={`cinecool-nav-btn ${currentView === 'movies' ? 'active' : ''}`}
            >
              {esAdmin ? 'Gestión de Películas' : 'Cartelera'}
            </button>

            {!esAdmin && (
              <button
                type="button"
                onClick={() => setCurrentView('seats')}
                className={`cinecool-nav-btn ${currentView === 'seats' ? 'active' : ''}`}
              >
                Selección de Asientos
              </button>
            )}

            <button
              type="button"
              onClick={() => setCurrentView('history')}
              className={`cinecool-nav-btn ${currentView === 'history' ? 'active' : ''}`}
            >
              Mi Historial
            </button>

            {esAdmin && (
              <>
                <button
                  type="button"
                  onClick={() => setCurrentView('audit')}
                  className={`cinecool-nav-btn ${currentView === 'audit' ? 'active' : ''}`}
                >
                  Auditoría
                </button>

                <button
                  type="button"
                  onClick={() => setCurrentView('reports')}
                  className={`cinecool-nav-btn ${currentView === 'reports' ? 'active' : ''}`}
                >
                  Reportes
                </button>
              </>
            )}

            <button
              type="button"
              onClick={handleLogout}
              className="cinecool-logout-btn"
            >
              Cerrar Sesión
            </button>
          </nav>
        )}
      </header>

      <main className="cinecool-main">
        {currentView === 'auth' && (
          <div className="cinecool-auth-backdrop">
            <div className="cinecool-auth-wrap">
              {isLoginMode ? (
                <LoginForm
                  onSwitchToRegister={() => setIsLoginMode(false)}
                  onLoginSuccess={(userData) => {
                    setUser(userData);
                    setCurrentView('movies');
                  }}
                />
              ) : (
                <RegisterForm onSwitchToLogin={() => setIsLoginMode(true)} />
              )}
            </div>
          </div>
        )}

        {currentView === 'movies' && <MoviesPage user={user} />}

        {currentView === 'seats' && (
          <SeatSelectionPage user={user} onNavigateToMovies={() => setCurrentView('movies')} />
        )}

        {currentView === 'history' && <UserHistoryPage user={user} />}

        {currentView === 'audit' && <AuditPage user={user} />}

        {currentView === 'reports' && <ReportsPage user={user} />}
      </main>
    </div>
  );
}

export default App;