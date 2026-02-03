import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useNavigate, useLocation } from 'react-router-dom';
import { Home, Compass, BookOpen, ScrollText, Sparkles, Settings } from 'lucide-react';
import HomePage from './pages/HomePage';
import QiblaPage from './pages/QiblaPage';
import QuranPage from './pages/QuranPage';
import HadithPage from './pages/HadithPage';
import TasbihPage from './pages/TasbihPage';
import SettingsPage from './pages/SettingsPage';
import { Toaster } from 'sonner';
import './App.css';

const BottomNav = () => {
  const navigate = useNavigate();
  const location = useLocation();
  
  const navItems = [
    { icon: Home, label: 'Home', path: '/', testId: 'nav-home' },
    { icon: Compass, label: 'Qibla', path: '/qibla', testId: 'nav-qibla' },
    { icon: BookOpen, label: 'Quran', path: '/quran', testId: 'nav-quran' },
    { icon: ScrollText, label: 'Hadith', path: '/hadith', testId: 'nav-hadith' },
    { icon: Sparkles, label: 'Tasbih', path: '/tasbih', testId: 'nav-tasbih' },
  ];
  
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-xl border-t border-stone-200 pb-safe z-50">
      <nav className="max-w-lg mx-auto px-4">
        <div className="flex justify-around items-center h-16">
          {navItems.map(({ icon: Icon, label, path, testId }) => {
            const isActive = location.pathname === path;
            return (
              <button
                key={path}
                data-testid={testId}
                onClick={() => navigate(path)}
                className={`flex flex-col items-center justify-center flex-1 space-y-1 transition-all duration-300 ${
                  isActive ? 'text-emerald-700' : 'text-stone-500'
                }`}
              >
                <Icon className={`w-5 h-5 transition-transform ${
                  isActive ? 'scale-110' : ''
                }`} />
                <span className="text-xs font-medium">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};

function App() {
  return (
    <div className="App min-h-screen bg-parchment pb-20">
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/qibla" element={<QiblaPage />} />
          <Route path="/quran" element={<QuranPage />} />
          <Route path="/hadith" element={<HadithPage />} />
          <Route path="/tasbih" element={<TasbihPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Routes>
        <BottomNav />
        <Toaster position="top-center" richColors />
      </BrowserRouter>
    </div>
  );
}

export default App;