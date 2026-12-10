import { useEffect } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import Board from './pages/Board';
import Admin from './pages/Admin';
import { useAppState } from './store';

// GitHub Pages 는 SPA 새로고침 시 404 를 내므로 HashRouter 를 쓴다. (#/ 전광판, #/admin 운영자)
export default function App() {
  const { title } = useAppState();
  useEffect(() => {
    document.title = title;
  }, [title]);

  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<Board />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}
