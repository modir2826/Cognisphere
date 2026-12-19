import React, { useContext } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, NavLink, Link } from 'react-router-dom';
import { AuthContext } from './context/AuthContext';
import { Login } from './components/Auth/Login';
import { Register } from './components/Auth/Register';
import { HomePage } from './pages/HomePage';
import { DashboardPage } from './pages/DashboardPage';
import { QuizPage } from './pages/QuizPage';
import { ProfilePage } from './pages/ProfilePage';
import { ConceptMapPage } from './pages/ConceptMapPage';
import { MentorBubble } from './components/Mentor/MentorBubble';
import { useMentor } from './hooks/useMentor';
import LearningExperience from './features/learning/LearningExperience';
import { Activity, BookOpen, BrainCircuit, BarChart3, UserRound, Compass, LayoutDashboard, Network, PenLine } from 'lucide-react';

const Navigation = () => {
  const { user, logout } = useContext(AuthContext);

  if (!user) return null;

  const links = [
    ["/dashboard", "Dashboard", LayoutDashboard],
    ["/learn/topics", "Explore", Compass],
    ["/learn/study", "Study", BookOpen],
    ["/learn/quiz", "Practice", PenLine],
    ["/learn/analytics", "Insights", BarChart3],
    ["/learn/timeline", "Activity", Activity],
    ["/concept-map", "Concept Map", Network],
    ["/profile", "Profile", UserRound]
  ];

  return (
    <nav className="app-navigation">
      <div className="app-navigation-inner mx-auto flex max-w-[1500px] items-center justify-between gap-4 px-4 sm:px-6 xl:px-8">
        <Link to="/dashboard" className="flex shrink-0 items-center gap-2.5 no-underline">
          <span className="app-brand-mark"><BrainCircuit size={21} /></span>
          <span className="text-base font-extrabold tracking-tight text-white">Cognisphere</span>
        </Link>
        <div className="hidden min-w-0 items-center gap-1 overflow-x-auto xl:flex">
          {links.map(([to, label, Icon]) => (
            <NavLink key={to} to={to} className={({ isActive }) => `app-nav-link ${isActive ? 'active' : ''}`}>
              <Icon size={14} />{label}
            </NavLink>
          ))}
        </div>
        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <span className="hidden max-w-28 truncate text-xs font-semibold text-slate-300 sm:inline">{user.name}</span>
          <button onClick={logout} className="rounded-lg border border-rose-400/20 px-3 py-2 text-xs font-bold text-rose-300 transition hover:bg-rose-400/10">
            Logout
          </button>
        </div>
      </div>
      <div className="flex gap-1.5 overflow-x-auto px-4 pb-3 xl:hidden">
        {links.map(([to, label, Icon]) => (
          <NavLink key={to} to={to} className={({ isActive }) => `app-nav-link ${isActive ? 'active' : ''}`}>
            <Icon size={13} />{label}
          </NavLink>
        ))}
      </div>
    </nav>
  );
};

export const AppContent = () => {
  const { user } = useContext(AuthContext);
  const mentorState = useMentor();

  return (
    <Router>
      <Navigation />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/quiz" element={<QuizPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/concept-map" element={<ConceptMapPage />} />
        <Route path="/learn/:view?" element={<LearningExperience />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {user && <MentorBubble mentorState={mentorState} />}
    </Router>
  );
};
