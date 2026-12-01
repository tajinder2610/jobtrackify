import { Route, Routes } from 'react-router-dom';
import AuthPage from './pages/AuthPage.jsx';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<AuthPage />} />
      <Route path="*" element={<p>Job Tracker</p>} />
    </Routes>
  );
}
