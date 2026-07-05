// App.jsx — route definitions

import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './store/authStore';
import Navbar from './components/layout/Navbar';

import HomePage       from './pages/HomePage';
import DiscoverPage   from './pages/DiscoverPage';
import SkillDetailPage from './pages/SkillDetailPage';
import PostSkillPage  from './pages/PostSkillPage';
import ProfilePage    from './pages/ProfilePage';
import ExchangesPage  from './pages/ExchangesPage';
import ChatPage       from './pages/ChatPage';
import LoginPage      from './pages/LoginPage';
import RegisterPage   from './pages/RegisterPage';

// Wrap routes that require login — redirects to /login if not authenticated
function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuthStore();
  return isAuthenticated ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/"            element={<HomePage />} />
          <Route path="/discover"    element={<DiscoverPage />} />
          <Route path="/skills/:id"  element={<SkillDetailPage />} />
          <Route path="/login"       element={<LoginPage />} />
          <Route path="/register"    element={<RegisterPage />} />
          <Route path="/profile/:id" element={<ProfilePage />} />

          <Route path="/post" element={
            <ProtectedRoute><PostSkillPage /></ProtectedRoute>
          } />
          <Route path="/exchanges" element={
            <ProtectedRoute><ExchangesPage /></ProtectedRoute>
          } />
          <Route path="/chat/:conversationId?" element={
            <ProtectedRoute><ChatPage /></ProtectedRoute>
          } />

          <Route path="*" element={
            <div className="text-center py-24 text-gray-500">
              <p className="text-5xl mb-4">🌿</p>
              <p className="text-xl font-medium mb-1">Page not found</p>
              <a href="/" className="text-sage-600 underline">Go home</a>
            </div>
          } />
        </Routes>
      </main>
    </div>
  );
}