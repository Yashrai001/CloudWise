import React from 'react';
import { Routes, Route, NavLink } from 'react-router-dom';
import { Cloud, FolderOpen, GitCompare, BookOpen } from 'lucide-react';
import AnalyzerPage from './pages/AnalyzerPage.jsx';
import ScenariosPage from './pages/ScenariosPage.jsx';
import ScenarioDetailPage from './pages/ScenarioDetailPage.jsx';
import ComparePage from './pages/ComparePage.jsx';
import HowWeDecidePage from './pages/HowWeDecidePage.jsx';

export default function App() {
  const navClass = ({ isActive }) =>
    `inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition ${
      isActive
        ? 'bg-brand-600 text-white shadow-sm'
        : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <NavLink to="/" className="flex items-center gap-2.5 font-bold text-slate-900">
            <div className="w-9 h-9 rounded-xl bg-brand-600 text-white flex items-center justify-center shadow-sm">
              <Cloud className="w-5 h-5" />
            </div>
            <div className="leading-tight">
              <div className="text-base tracking-tight">CloudWise</div>
              <div className="text-[11px] font-medium text-slate-500">
                ABES Cloud Cost Advisor
              </div>
            </div>
          </NavLink>

          <nav className="flex items-center gap-1 sm:gap-2 overflow-x-auto">
            <NavLink to="/" end className={navClass}>
              <Cloud className="w-4 h-4" />
              <span>Analyzer</span>
            </NavLink>
            <NavLink to="/scenarios" className={navClass}>
              <FolderOpen className="w-4 h-4" />
              <span>Scenarios</span>
            </NavLink>
            <NavLink to="/compare" className={navClass}>
              <GitCompare className="w-4 h-4" />
              <span>Compare</span>
            </NavLink>
            <NavLink to="/how-we-decide" className={navClass}>
              <BookOpen className="w-4 h-4" />
              <span>How We Decide</span>
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Routes>
          <Route path="/" element={<AnalyzerPage />} />
          <Route path="/scenarios" element={<ScenariosPage />} />
          <Route path="/scenario/:id" element={<ScenarioDetailPage />} />
          <Route path="/compare" element={<ComparePage />} />
          <Route path="/how-we-decide" element={<HowWeDecidePage />} />
        </Routes>
      </main>

      <footer className="border-t border-slate-200 bg-white py-5 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>CloudWise · Cloud Hackathon 2026 (Problem 2) · Fundamental Cloud Computing (25VA302)</span>
          <span>Calculations based on 30-day month (720 hours) & ABES Cloud Rate Card</span>
        </div>
      </footer>
    </div>
  );
}

