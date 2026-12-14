import { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import MapComponent from './components/MapComponent';
import ContentPage from './components/ContentPage';
import AdminDashboard from './components/Admin/AdminDashboard';
import RightSidebar from './components/RightSidebar';
import ErrorBoundary from './components/ErrorBoundary';
import Login from './components/Login';
import { getStoredUser, clearStoredUser } from './utils/storedUser';

function PublicLayout({ currentUser, onLogout }) {
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [activeCategory, setActiveCategory] = useState(null);

  return (
    <ErrorBoundary>
      <div className="flex flex-col h-screen overflow-hidden bg-slate-50 selection:bg-sky-100 selection:text-sky-900">
        <Header currentUser={currentUser} onLogout={onLogout} />

        <div className="flex flex-1 overflow-hidden">
          <Sidebar
            activeCategory={activeCategory}
            onNavigate={(cat) => {
              if (cat === 'dashboard') {
                setActiveCategory(null);
                setSelectedLocation(null);
              } else {
                setActiveCategory(cat);
                setSelectedLocation(null);
              }
            }}
          />

          <main className="flex-1 relative bg-white flex overflow-hidden">
            <div className="flex-1 h-full relative">
              {!activeCategory ? (
                <MapComponent
                  selectedLocation={selectedLocation}
                  onLocationSelect={setSelectedLocation}
                />
              ) : (
                <ContentPage
                  category={activeCategory}
                  onBack={() => setActiveCategory(null)}
                />
              )}
            </div>

            {!activeCategory && selectedLocation && (
              <RightSidebar
                selectedLocation={selectedLocation}
                onSelectCategory={(cat) => setActiveCategory(cat)}
                onClose={() => setSelectedLocation(null)}
              />
            )}
          </main>
        </div>
      </div>
    </ErrorBoundary>
  );
}

function App() {
  const [currentUser, setCurrentUser] = useState(getStoredUser);

  const handleLogout = () => {
    clearStoredUser();
    setCurrentUser(null);
  };

  if (!currentUser) {
    return <Login onLoginSuccess={setCurrentUser} />;
  }

  const isAdmin = currentUser.role === 'super_admin' || currentUser.role === 'admin';

  return (
    <Routes>
      <Route
        path="/"
        element={
          isAdmin ? (
            <Navigate to="/admin" replace />
          ) : (
            <PublicLayout currentUser={currentUser} onLogout={handleLogout} />
          )
        }
      />
      <Route
        path="/admin/*"
        element={
          isAdmin ? (
            <ErrorBoundary>
              <AdminDashboard />
            </ErrorBoundary>
          ) : (
            <Navigate to="/" replace />
          )
        }
      />
      <Route
        path="/*"
        element={
          isAdmin ? (
            <Navigate to="/admin" replace />
          ) : (
            <Navigate to="/" replace />
          )
        }
      />
    </Routes>
  );
}

export default App;
