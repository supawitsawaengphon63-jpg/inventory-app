import React, { useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from './firebase';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';

function App() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState('login');
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setInitializing(false);
    });
    return () => unsub();
  }, []);

  if (initializing) return <div>Loading...</div>;
  if (!user) {
    if (page === 'register') return <Register onRegister={() => setPage('login')} goToLogin={() => setPage('login')} />;
    return <Login goToRegister={() => setPage('register')} />;
  }
  // ล็อคอินแล้ว ไป Dashboard
  return <Dashboard onLogout={() => { setUser(null); setPage('login'); }} />;
}

export default App;
