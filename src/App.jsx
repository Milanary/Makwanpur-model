import React, { useState } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import MapComponent from './components/MapComponent';
import ContentPage from './components/ContentPage';

function App() {
  const [activeCategory, setActiveCategory] = useState('dashboard');

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-slate-50 selection:bg-sky-100 selection:text-sky-900">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar activeView={activeCategory} onNavigate={setActiveCategory} />
        <main className="flex-1 relative bg-white">
          {activeCategory === 'dashboard' ? (
            <MapComponent onOpenSuite={setActiveCategory} />
          ) : (
            <ContentPage 
              category={activeCategory} 
              onBack={() => setActiveCategory('dashboard')} 
            />
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
