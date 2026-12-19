import { useState, useCallback } from 'react';
import AuthForm from './AuthForm';
import Dashboard from './Dashboard';

export default function App() {
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user') || 'null'));

  const onAuth = (t, u) => {
    localStorage.setItem('token', t);
    localStorage.setItem('user', JSON.stringify(u));
    setToken(t);
    setUser(u);
  };

  const onLogout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  }, []);

  return token && user ? (
    <Dashboard token={token} user={user} onLogout={onLogout} />
  ) : (
    <AuthForm onAuth={onAuth} />
  );
}