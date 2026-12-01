import { Routes, Route, Navigate, Link } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';
import AuthPage from './pages/AuthPage.jsx';
import Dashboard from './pages/Dashboard.jsx';
import ApplicationForm from './pages/ApplicationForm.jsx';

function Private({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="center muted">Loading…</p>;
  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  const { user, logout } = useAuth();
  return (
    <>
      <header className="nav">
        <Link to="/" className="brand">📋 Job Tracker</Link>
        {user && (
          <div className="nav-right">
            <span className="muted hide-sm">{user.name}</span>
            <button className="btn ghost" onClick={logout}>Log out</button>
          </div>
        )}
      </header>
      <main className="container">
        <Routes>
          <Route path="/login" element={user ? <Navigate to="/" /> : <AuthPage mode="login" />} />
          <Route path="/signup" element={user ? <Navigate to="/" /> : <AuthPage mode="signup" />} />
          <Route path="/" element={<Private><Dashboard /></Private>} />
          <Route path="/applications/new" element={<Private><ApplicationForm /></Private>} />
          <Route path="/applications/:id/edit" element={<Private><ApplicationForm /></Private>} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </>
  );
}
