import React, { useState } from 'react';
import { auth } from '../firebase';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import '../styles/auth.css';

function Register({ onRegister, goToLogin }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [err, setErr] = useState(null);
  const [success, setSuccess] = useState(null);

  const handleRegister = async (e) => {
    e.preventDefault();
    setErr(null);
    setSuccess(null);
    if (password !== confirm) {
      setErr('รหัสผ่านไม่ตรงกัน');
      return;
    }
    if (password.length < 6) {
      setErr('รหัสผ่านต้องอย่างน้อย 6 ตัว');
      return;
    }
    setSubmitting(true);
    try {
      await createUserWithEmailAndPassword(auth, email.trim(), password);
      setSuccess('สร้างบัญชีสำเร็จ! เข้าสู่ระบบได้เลย');
      setTimeout(()=> onRegister(), 800);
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
          <span className="auth-icon">📝</span>
          <h2>สมัครสมาชิก</h2>
        </div>
        {err && <div className="error-box">⚠️ {err}</div>}
        {success && <div className="success-box">✅ {success}</div>}

        <form onSubmit={handleRegister} noValidate>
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
                autoComplete="new-password"
                value={password}
                onChange={e=>setPassword(e.target.value)}
                placeholder="อย่างน้อย 6 ตัว"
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

          <div className="field">
            <label>ยืนยันรหัสผ่าน</label>
            <div className="input-wrap">
              <span className="input-icon">🔒</span>
              <input
                type={showPw ? 'text' : 'password'}
                value={confirm}
                onChange={e=>setConfirm(e.target.value)}
                placeholder="พิมพ์รหัสผ่านอีกครั้ง"
                required
                minLength={6}
              />
            </div>
          </div>

          <button
            className="primary"
            type="submit"
            disabled={submitting || !email || password.length < 6}
          >
            {submitting ? 'กำลังสร้างบัญชี...' : 'สมัครสมาชิก'}
          </button>
        </form>

        <div className="switcher">
          มีบัญชีแล้ว? <button onClick={goToLogin}>เข้าสู่ระบบ</button>
        </div>
      </div>
    </div>
  );
}

export default Register;
