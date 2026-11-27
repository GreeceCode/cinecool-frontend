import { useState, useEffect } from 'react';
import LoginForm from './pages/LoginForm';
import RegisterForm from './pages/RegisterForm';
import SeatSelectionPage from './pages/SeatSelectionPage';
import MoviesPage from './pages/MoviesPage';
<<<<<<< HEAD
import UserHistoryPage from './pages/UserHistoryPage';
import AuditPage from './pages/AuditPage';
=======
import ReportsPage from './pages/ReportsPage';
>>>>>>> origin/dev-grecia

function App() {
  const [currentView, setCurrentView] = useState('auth'); // 'auth', 'movies', 'seats', 'history', 'audit'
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
    <div style={{ fontFamily: 'Segoe UI, Tahoma, Geneva, Verdana, sans-serif', backgroundColor: '#f8f9fa', minHeight: '100vh', padding: '20px' }}>
      <header style={{ textAlign: 'center', marginBottom: '20px' }}>
        <h1 style={{ color: '#e50914', fontSize: '2.5rem', margin: '0' }}>CineCool 🎬</h1>
        <p style={{ color: '#6c757d' }}>Plataforma Integral de Cine</p>

        <div style={{ marginTop: '15px', display: 'flex', justifyContent: 'center', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          {user ? (
            <>
              <span style={{ fontWeight: 'bold', color: '#333', marginRight: '10px' }}>
                👤 {user.nombre} ({esAdmin ? 'Administrador' : 'Cliente'})
              </span>

<<<<<<< HEAD
              <button
                onClick={() => setCurrentView('movies')}
                style={{ padding: '8px 16px', background: currentView === 'movies' ? '#e50914' : '#6c757d', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
              >
                {esAdmin ? 'Gestión de Películas (Admin)' : 'Cartelera'}
              </button>

              {!esAdmin && (
                <button
                  onClick={() => setCurrentView('seats')}
                  style={{ padding: '8px 16px', background: currentView === 'seats' ? '#e50914' : '#6c757d', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                >
                  Selección de Asientos
                </button>
              )}

              <button
                onClick={() => setCurrentView('history')}
                style={{ padding: '8px 16px', background: currentView === 'history' ? '#e50914' : '#6c757d', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
              >
                Mi Historial
              </button>

              {esAdmin && (
                <button
                  onClick={() => setCurrentView('audit')}
                  style={{ padding: '8px 16px', background: currentView === 'audit' ? '#e50914' : '#6c757d', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                >
                  Auditoría
                </button>
              )}

              <button
                onClick={handleLogout}
                style={{ padding: '8px 16px', background: '#dc3545', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
              >
                Cerrar Sesión
              </button>
            </>
          ) : (
            <button
              onClick={() => setCurrentView('auth')}
              style={{ padding: '8px 16px', background: '#e50914', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
            >
              Iniciar Sesión / Registrarse
            </button>
          )}
=======
          <button 
            onClick={() => setCurrentView('seats')}
            style={{ padding: '8px 16px', background: currentView === 'seats' ? '#e50914' : '#6c757d', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
          >
            Selección de Asientos (Prueba)
          </button>

          <button
            onClick={() => setCurrentView('reports')}
            style={{ marginLeft: '10px', padding: '8px 16px', background: currentView === 'reports' ? '#e50914' : '#6c757d', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
          >
            Reportes (Admin)
          </button>
>>>>>>> origin/dev-grecia
        </div>
      </header>

      <main>
        {currentView === 'auth' && (
          <div>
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
        )}

        {currentView === 'movies' && <MoviesPage />}

        {currentView === 'seats' && (
          <SeatSelectionPage onNavigateToMovies={() => setCurrentView('movies')} />
        )}

<<<<<<< HEAD
        {currentView === 'history' && <UserHistoryPage user={user} />}

        {currentView === 'audit' && <AuditPage user={user} />}
=======
        {currentView === 'reports' && <ReportsPage />}
>>>>>>> origin/dev-grecia
      </main>
    </div>
  );
}

export default App;