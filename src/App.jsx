import { useState, useEffect } from 'react';
import LoginForm from './pages/LoginForm';
import RegisterForm from './pages/RegisterForm';
import SeatSelectionPage from './pages/SeatSelectionPage';
import MoviesPage from './pages/MoviesPage';

function App() {
  const [currentView, setCurrentView] = useState('auth'); // 'auth', 'movies', 'seats'
  const [isLoginMode, setIsLoginMode] = useState(true); 
  const [user, setUser] = useState(null); // Estado para guardar el usuario y su rol

  // Al cargar la app, revisamos si ya había sesión iniciada en localStorage
  useEffect(() => {
    const savedUser = localStorage.getItem('user');
    if (savedUser) {
      const parsedUser = JSON.parse(savedUser);
      setUser(parsedUser);
      // Si ya hay sesión, mandamos a películas por defecto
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
        
        {/* Barra de navegación superior dinámica según el rol */}
        <div style={{ marginTop: '15px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px' }}>
          {user ? (
            <>
              <span style={{ fontWeight: 'bold', color: '#333', marginRight: '10px' }}>
                👤 {user.nombre} ({user.rol === 'admin' ? 'Administrador' : 'Cliente'})
              </span>

              <button 
                onClick={() => setCurrentView('movies')}
                style={{ padding: '8px 16px', background: currentView === 'movies' ? '#e50914' : '#6c757d', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
              >
                {user.rol === 'admin' ? 'Gestión de Películas (Admin)' : 'Cartelera'}
              </button>

              {user.rol !== 'admin' && (
                <button 
                  onClick={() => setCurrentView('seats')}
                  style={{ padding: '8px 16px', background: currentView === 'seats' ? '#e50914' : '#6c757d', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                >
                  Selección de Asientos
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
      </main>
    </div>
  );
}

export default App;