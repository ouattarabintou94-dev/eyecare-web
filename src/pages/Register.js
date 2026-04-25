import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { register } from '../services/api';

const Register = () => {
  const [form, setForm] = useState({ name: '', phone: '', password: '', confirm: '', role: 'patient' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!form.name || !form.phone || !form.password || !form.confirm) {
      setError('Veuillez remplir tous les champs.'); return;
    }
    if (form.password !== form.confirm) {
      setError('Les mots de passe ne correspondent pas.'); return;
    }
    if (form.password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères.'); return;
    }

    setLoading(true);
    try {
      await register({ name: form.name, phone: form.phone, password: form.password, role: form.role });
      setSuccess('Compte créé avec succès ! Vous pouvez maintenant vous connecter.');
      setTimeout(() => navigate('/'), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la création du compte.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.header}>
          <div style={styles.logo}>👁️</div>
          <h1 style={styles.title}>EyeCare Tracker</h1>
          <p style={styles.subtitle}>Créer un compte</p>
        </div>

        <form onSubmit={handleSubmit} style={styles.form}>
          {error && <div style={styles.error}>⚠️ {error}</div>}
          {success && <div style={styles.successMsg}>✅ {success}</div>}

          {/* Rôle */}
          <div style={styles.inputGroup}>
            <label style={styles.label}>Je suis</label>
            <div style={styles.roleRow}>
              <button
                type="button"
                style={form.role === 'patient' ? styles.roleActive : styles.roleBtn}
                onClick={() => setForm({ ...form, role: 'patient' })}
              >
                👤 Patient
              </button>
              <button
                type="button"
                style={form.role === 'doctor' ? styles.roleActive : styles.roleBtn}
                onClick={() => setForm({ ...form, role: 'doctor' })}
              >
                🩺 Médecin
              </button>
            </div>
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Nom complet</label>
            <input name="name" type="text" value={form.name} onChange={handleChange}
              placeholder="Ex: Aminata Diallo" style={styles.input} />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Numéro de téléphone</label>
            <input name="phone" type="tel" value={form.phone} onChange={handleChange}
              placeholder="+225 07 00 00 00" style={styles.input} />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Mot de passe</label>
            <input name="password" type="password" value={form.password} onChange={handleChange}
              placeholder="Minimum 6 caractères" style={styles.input} />
          </div>

          <div style={styles.inputGroup}>
            <label style={styles.label}>Confirmer le mot de passe</label>
            <input name="confirm" type="password" value={form.confirm} onChange={handleChange}
              placeholder="Répétez le mot de passe" style={styles.input} />
          </div>

          <button type="submit" style={loading ? styles.btnDisabled : styles.btn} disabled={loading}>
            {loading ? 'Création en cours...' : 'Créer mon compte'}
          </button>

          <button type="button" onClick={() => navigate('/')} style={styles.loginLink}>
            Déjà un compte ? Se connecter →
          </button>
        </form>
      </div>
    </div>
  );
};

const styles = {
  container: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f0f4f8', padding: '20px' },
  card: { backgroundColor: '#fff', borderRadius: '16px', padding: '40px', width: '100%', maxWidth: '440px', boxShadow: '0 4px 24px rgba(0,0,0,0.1)' },
  header: { textAlign: 'center', marginBottom: '28px' },
  logo: { fontSize: '56px', marginBottom: '12px' },
  title: { fontSize: '22px', fontWeight: 'bold', color: '#1a365d', margin: '0 0 6px 0' },
  subtitle: { fontSize: '14px', color: '#718096', margin: 0 },
  form: { display: 'flex', flexDirection: 'column', gap: '14px' },
  error: { backgroundColor: '#fff5f5', color: '#c53030', padding: '12px', borderRadius: '8px', fontSize: '14px' },
  successMsg: { backgroundColor: '#f0fff4', color: '#276749', padding: '12px', borderRadius: '8px', fontSize: '14px' },
  inputGroup: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '13px', fontWeight: '600', color: '#4a5568' },
  input: { padding: '12px 14px', borderRadius: '8px', border: '1.5px solid #e2e8f0', fontSize: '15px', outline: 'none', backgroundColor: '#f7fafc' },
  roleRow: { display: 'flex', gap: '10px' },
  roleBtn: { flex: 1, padding: '11px', borderRadius: '8px', border: '1.5px solid #e2e8f0', fontSize: '14px', fontWeight: '600', cursor: 'pointer', backgroundColor: '#f7fafc', color: '#718096' },
  roleActive: { flex: 1, padding: '11px', borderRadius: '8px', border: '1.5px solid #2b6cb0', fontSize: '14px', fontWeight: '600', cursor: 'pointer', backgroundColor: '#ebf4ff', color: '#2b6cb0' },
  btn: { backgroundColor: '#2b6cb0', color: '#fff', padding: '14px', borderRadius: '8px', border: 'none', fontSize: '15px', fontWeight: '600', cursor: 'pointer', marginTop: '6px' },
  btnDisabled: { backgroundColor: '#a0aec0', color: '#fff', padding: '14px', borderRadius: '8px', border: 'none', fontSize: '15px', fontWeight: '600', cursor: 'not-allowed', marginTop: '6px' },
  loginLink: { backgroundColor: 'transparent', color: '#2b6cb0', padding: '10px', border: '1.5px solid #2b6cb0', borderRadius: '8px', fontSize: '14px', fontWeight: '500', cursor: 'pointer' },
};

export default Register;
