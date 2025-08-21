import React, { useState } from 'react';
import { auth } from '../firebase';
import { signInWithEmailAndPassword } from 'firebase/auth';
import '../styles/auth.css';

function Login({ goToRegister }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState(null);

  const handleLogin = async (e) => {
    e.preventDefault();
    setErr(null);
    setSubmitting(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (error) {
      setErr(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-card fade-in">
        <div style={{display:'flex',flexDirection:'column',alignItems:'center',marginBottom:18}}>
          <span className="auth-icon">🔐</span>
          <h2>เข้าสู่ระบบ</h2>
        </div>
        {err && <div className="error-box">⚠️ {err}</div>}

        <form onSubmit={handleLogin} noValidate>
          <div className="field">
            <label>อีเมล</label>
            <div className="input-wrap">
              <span className="input-icon">📧</span>
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={e=>setEmail(e.target.value)}
                placeholder="you@example.com"
                required
              />
            </div>
          </div>

          <div className="field">
            <label>รหัสผ่าน</label>
            <div className="input-wrap">
              <span className="input-icon">🔒</span>
              <input
                type={showPw ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={e=>setPassword(e.target.value)}
                placeholder="••••••••"
                required
                minLength={6}
              />
              <button
                type="button"
                className="toggle-btn"
                onClick={()=>setShowPw(s=>!s)}
                aria-label="Toggle password visibility"
                tabIndex={-1}
              >
                {showPw ? '🙈' : '👁️'}
              </button>
            </div>
          </div>

          <button
            className="primary"
            type="submit"
            disabled={submitting || !email || password.length < 6}
          >
            {submitting ? 'กำลังเข้าสู่ระบบ...' : 'เข้าสู่ระบบ'}
          </button>
        </form>

        <div className="switcher">
          ยังไม่มีบัญชี? <button onClick={goToRegister}>สมัครสมาชิก</button>
        </div>
      </div>
    </div>
  );
}

export default Login;
