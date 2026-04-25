import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    if (!phone || !password) { setError('Veuillez remplir tous les champs.'); setLoading(false); return; }
    if (phone.length < 8) { setError('Numéro de téléphone invalide.'); setLoading(false); return; }
    const result = await login(phone, password);
    if (result.success) {
      navigate(result.user.role === 'doctor' ? '/doctor' : '/patient');
    } else {
      setError(result.message);
    }
    setLoading(false);
  };

  return (
    <div style={s.page}>
      {/* Panneau gauche */}
      <div style={s.left}>
        <div style={s.leftContent}>
          <div style={s.brand}>
            <div style={s.brandIcon}>👁️</div>
            <span style={s.brandName}>EyeCare Tracker</span>
          </div>
          <h2 style={s.leftTitle}>Suivi ophtalmologique intelligent</h2>
          <p style={s.leftSub}>Plateforme médicale pour le suivi des patients atteints de pathologies oculaires au CHU de Bouaké.</p>
          <div style={s.features}>
            {[
              { icon: '🔔', text: 'Alertes symptômes en temps réel' },
              { icon: '📅', text: 'Gestion des rendez-vous' },
              { icon: '🔍', text: 'Dépistage visuel rapide' },
              { icon: '👥', text: 'Suivi personnalisé par patient' },
            ].map((f, i) => (
              <div key={i} style={s.feature}>
                <span style={s.featureIcon}>{f.icon}</span>
                <span style={s.featureText}>{f.text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Panneau droit */}
      <div style={s.right}>
        <div style={s.card}>
          <div style={s.cardHeader}>
            <h1 style={s.cardTitle}>Connexion</h1>
            <p style={s.cardSub}>Accédez à votre espace médical</p>
          </div>

          <form onSubmit={handleLogin} style={s.form}>
            {error && <div style={s.error}>⚠️ {error}</div>}

            <div style={s.inputGroup}>
              <label style={s.label}>Numéro de téléphone</label>
              <div style={s.inputWrapper}>
                <span style={s.inputIcon}>📱</span>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+225 07 00 00 00"
                  style={s.input}
                />
              </div>
            </div>

            <div style={s.inputGroup}>
              <label style={s.label}>Mot de passe</label>
              <div style={s.inputWrapper}>
                <span style={s.inputIcon}>🔒</span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Votre mot de passe"
                  style={{ ...s.input, paddingRight: '48px' }}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} style={s.eyeBtn}>
                  {showPassword ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            <button type="submit" style={loading ? s.btnDisabled : s.btn} disabled={loading}>
              {loading ? (
                <span>Connexion en cours...</span>
              ) : (
                <span>Se connecter →</span>
              )}
            </button>

            <div style={s.divider}><span style={s.dividerText}>ou</span></div>

            <button type="button" onClick={() => navigate('/register')} style={s.secondaryBtn}>
              Créer un compte
            </button>

            <button type="button" onClick={() => navigate('/screening')} style={s.ghostBtn}>
              🔍 Dépistage rapide sans compte
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

const s = {
  page: { display: 'flex', minHeight: '100vh', fontFamily: "'Segoe UI', sans-serif" },
  left: {
    flex: 1,
    background: 'linear-gradient(145deg, #1a365d 0%, #2b6cb0 60%, #3182ce 100%)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: '48px', color: 'white',
  },
  leftContent: { maxWidth: '420px' },
  brand: { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '40px' },
  brandIcon: { fontSize: '36px', background: 'rgba(255,255,255,0.15)', borderRadius: '12px', padding: '10px', lineHeight: 1 },
  brandName: { fontSize: '22px', fontWeight: '700', letterSpacing: '-0.5px' },
  leftTitle: { fontSize: '32px', fontWeight: '800', margin: '0 0 16px', lineHeight: 1.2, letterSpacing: '-0.5px' },
  leftSub: { fontSize: '15px', opacity: 0.8, lineHeight: 1.7, margin: '0 0 40px' },
  features: { display: 'flex', flexDirection: 'column', gap: '16px' },
  feature: { display: 'flex', alignItems: 'center', gap: '14px', background: 'rgba(255,255,255,0.1)', borderRadius: '12px', padding: '14px 18px' },
  featureIcon: { fontSize: '22px' },
  featureText: { fontSize: '14px', fontWeight: '500' },
  right: { width: '480px', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f7fafc', padding: '40px 32px' },
  card: { width: '100%', maxWidth: '380px', backgroundColor: 'white', borderRadius: '20px', padding: '40px', boxShadow: '0 8px 40px rgba(0,0,0,0.08)' },
  cardHeader: { marginBottom: '28px' },
  cardTitle: { fontSize: '26px', fontWeight: '800', color: '#1a365d', margin: '0 0 6px', letterSpacing: '-0.5px' },
  cardSub: { fontSize: '14px', color: '#718096', margin: 0 },
  form: { display: 'flex', flexDirection: 'column', gap: '18px' },
  error: { backgroundColor: '#fff5f5', color: '#c53030', padding: '12px 16px', borderRadius: '10px', fontSize: '13px', borderLeft: '3px solid #fc8181' },
  inputGroup: { display: 'flex', flexDirection: 'column', gap: '7px' },
  label: { fontSize: '13px', fontWeight: '600', color: '#4a5568', textTransform: 'uppercase', letterSpacing: '0.5px' },
  inputWrapper: { position: 'relative', display: 'flex', alignItems: 'center' },
  inputIcon: { position: 'absolute', left: '14px', fontSize: '16px', pointerEvents: 'none' },
  input: { width: '100%', padding: '13px 14px 13px 44px', borderRadius: '10px', border: '1.5px solid #e2e8f0', fontSize: '15px', color: '#2d3748', backgroundColor: '#f7fafc', outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.2s' },
  eyeBtn: { position: 'absolute', right: '12px', background: 'none', border: 'none', cursor: 'pointer', fontSize: '18px', padding: 0 },
  btn: { background: 'linear-gradient(135deg, #2b6cb0, #3182ce)', color: 'white', padding: '14px', borderRadius: '10px', border: 'none', fontSize: '15px', fontWeight: '700', cursor: 'pointer', letterSpacing: '0.3px', boxShadow: '0 4px 14px rgba(43,108,176,0.4)' },
  btnDisabled: { backgroundColor: '#a0aec0', color: 'white', padding: '14px', borderRadius: '10px', border: 'none', fontSize: '15px', fontWeight: '700', cursor: 'not-allowed' },
  divider: { position: 'relative', textAlign: 'center', borderTop: '1px solid #e2e8f0', margin: '4px 0' },
  dividerText: { position: 'relative', top: '-11px', backgroundColor: 'white', padding: '0 12px', fontSize: '13px', color: '#a0aec0' },
  secondaryBtn: { backgroundColor: 'white', color: '#2b6cb0', padding: '13px', borderRadius: '10px', border: '1.5px solid #2b6cb0', fontSize: '15px', fontWeight: '600', cursor: 'pointer' },
  ghostBtn: { backgroundColor: 'transparent', color: '#718096', padding: '11px', borderRadius: '10px', border: '1.5px solid #e2e8f0', fontSize: '14px', cursor: 'pointer' },
};

export default Login;
