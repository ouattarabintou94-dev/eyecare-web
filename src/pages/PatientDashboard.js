import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getAppointments, addSymptoms, addAppointment } from '../services/api';
import { useNavigate } from 'react-router-dom';

const QUESTIONS_CATARACTE = [
  { id: 'q1', text: 'Avez-vous la vision floue ?', icon: '👁️' },
  { id: 'q2', text: 'Avez-vous une douleur oculaire ?', icon: '😣' },
  { id: 'q3', text: 'Avez-vous les yeux rouges ?', icon: '🔴' },
  { id: 'q4', text: 'Avez-vous perdu la vision soudainement ?', icon: '⚠️' },
  { id: 'q5', text: 'Voyez-vous des halos autour des lumières ?', icon: '💡' },
];

const ALERT_CONFIG = {
  0: { label: 'Normal',    color: '#22c55e', bg: '#f0fdf4', border: '#86efac', message: 'Tout va bien. Continuez le suivi régulier.', icon: '✅' },
  1: { label: 'Vigilance', color: '#d97706', bg: '#fffbeb', border: '#fcd34d', message: 'Surveillez vos symptômes. Consultez si aggravation.', icon: '⚠️' },
  2: { label: 'Alerte',    color: '#ea580c', bg: '#fff7ed', border: '#fdba74', message: 'Consultez rapidement. Le médecin a été prévenu.', icon: '🚨' },
  3: { label: 'Urgence',   color: '#dc2626', bg: '#fef2f2', border: '#fca5a5', message: 'Appelez le médecin MAINTENANT !', icon: '🆘' },
};

const PatientDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState([]);
  const [activeTab, setActiveTab] = useState('symptoms');
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [alertResult, setAlertResult] = useState(null);
  const [submitted, setSubmitted] = useState(false);
  const [showRdvForm, setShowRdvForm] = useState(false);
  const [rdvDate, setRdvDate] = useState('');
  const [rdvNotes, setRdvNotes] = useState('');
  const [rdvSuccess, setRdvSuccess] = useState(false);

  useEffect(() => { loadAppointments(); }, []);

  const loadAppointments = async () => {
    try {
      const res = await getAppointments();
      setAppointments(res.data);
    } catch (error) {}
  };

  const handleAddRdv = async (e) => {
    e.preventDefault();
    try {
      await addAppointment({ date: rdvDate, notes: rdvNotes });
      setRdvSuccess(true);
      setShowRdvForm(false);
      setRdvDate(''); setRdvNotes('');
      loadAppointments();
      setTimeout(() => setRdvSuccess(false), 4000);
    } catch (error) {}
  };

  const handleAnswer = async (answer) => {
    const question = QUESTIONS_CATARACTE[currentQuestion];
    const newAnswers = { ...answers, [question.id]: answer };
    setAnswers(newAnswers);
    if (currentQuestion < QUESTIONS_CATARACTE.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      await submitSymptoms(newAnswers);
    }
  };

  const calculateAlertLevel = (answers) => {
    if (answers['q4'] === true) return 3;
    let score = 0;
    if (answers['q1']) score += 1;
    if (answers['q2']) score += 2;
    if (answers['q3']) score += 1;
    if (answers['q5']) score += 1;
    if (score === 0) return 0;
    if (score <= 2) return 1;
    if (score <= 3) return 2;
    return 3;
  };

  const submitSymptoms = async (finalAnswers) => {
    const level = calculateAlertLevel(finalAnswers);
    try { await addSymptoms({ answers: finalAnswers, alert_level: level }); } catch (_) {}
    setAlertResult(level);
    setSubmitted(true);
  };

  const resetSymptoms = () => {
    setCurrentQuestion(0); setAnswers({}); setAlertResult(null); setSubmitted(false);
  };

  const tabs = [
    { id: 'symptoms', label: 'Symptômes', icon: '😷' },
    { id: 'appointments', label: 'Rendez-vous', icon: '📅' },
  ];

  const STATUS = {
    confirmed: { bg: '#dcfce7', color: '#166534', label: 'Confirmé' },
    pending:   { bg: '#fef9c3', color: '#854d0e', label: 'En attente' },
    done:      { bg: '#f1f5f9', color: '#475569', label: 'Terminé' },
    cancelled: { bg: '#fee2e2', color: '#991b1b', label: 'Annulé' },
  };

  return (
    <div style={s.page}>
      {/* Sidebar */}
      <div style={s.sidebar}>
        <div style={s.sidebarBrand}>
          <span style={s.sidebarIcon}>👁️</span>
          <span style={s.sidebarName}>EyeCare</span>
        </div>

        <div style={s.sidebarUser}>
          <div style={s.userAvatar}>{(user?.name || 'P').charAt(0)}</div>
          <div>
            <div style={s.userName}>{user?.name}</div>
            <div style={s.userRole}>Patient</div>
          </div>
        </div>

        <nav style={s.nav}>
          {tabs.map(t => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              style={activeTab === t.id ? s.navItemActive : s.navItem}
            >
              <span style={s.navIcon}>{t.icon}</span>
              <span>{t.label}</span>
            </button>
          ))}
        </nav>

        <button onClick={() => { logout(); navigate('/'); }} style={s.logoutBtn}>
          🚪 Déconnexion
        </button>
      </div>

      {/* Contenu principal */}
      <div style={s.main}>
        {/* Header */}
        <div style={s.topBar}>
          <div>
            <h1 style={s.pageTitle}>
              {activeTab === 'symptoms' ? 'Mes Symptômes' : 'Mes Rendez-vous'}
            </h1>
            <p style={s.pageDate}>{new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
          </div>
        </div>

        {/* Symptômes */}
        {activeTab === 'symptoms' && (
          <div style={s.centerContent}>
            {!submitted ? (
              <div style={s.questionCard}>
                <div style={s.progressHeader}>
                  <span style={s.progressLabel}>Question {currentQuestion + 1} / {QUESTIONS_CATARACTE.length}</span>
                  <span style={s.progressLabel}>{Math.round((currentQuestion / QUESTIONS_CATARACTE.length) * 100)}%</span>
                </div>
                <div style={s.progressBar}>
                  <div style={{ ...s.progressFill, width: `${(currentQuestion / QUESTIONS_CATARACTE.length) * 100}%` }} />
                </div>

                <div style={s.questionBody}>
                  <div style={s.questionEmoji}>{QUESTIONS_CATARACTE[currentQuestion].icon}</div>
                  <h2 style={s.questionText}>{QUESTIONS_CATARACTE[currentQuestion].text}</h2>
                  <div style={s.answerRow}>
                    <button style={s.yesBtn} onClick={() => handleAnswer(true)}>✅ OUI</button>
                    <button style={s.noBtn} onClick={() => handleAnswer(false)}>❌ NON</button>
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ ...s.resultCard, borderTop: `4px solid ${ALERT_CONFIG[alertResult].color}`, backgroundColor: ALERT_CONFIG[alertResult].bg }}>
                <div style={s.resultEmoji}>{ALERT_CONFIG[alertResult].icon}</div>
                <h2 style={{ ...s.resultLabel, color: ALERT_CONFIG[alertResult].color }}>{ALERT_CONFIG[alertResult].label}</h2>
                <p style={s.resultMsg}>{ALERT_CONFIG[alertResult].message}</p>
                {alertResult === 3 && (
                  <a href="tel:+2250701020304" style={{ ...s.callBtn, backgroundColor: ALERT_CONFIG[alertResult].color }}>
                    📞 Appeler le médecin
                  </a>
                )}
                <button onClick={resetSymptoms} style={s.resetBtn}>Recommencer l'évaluation</button>
              </div>
            )}
          </div>
        )}

        {/* Rendez-vous */}
        {activeTab === 'appointments' && (
          <div>
            {rdvSuccess && (
              <div style={s.successBanner}>✅ Votre demande de rendez-vous a été envoyée avec succès !</div>
            )}

            <div style={s.apptHeader}>
              <h2 style={s.sectionTitle}>Mes rendez-vous</h2>
              <button style={s.addBtn} onClick={() => setShowRdvForm(!showRdvForm)}>
                + Nouveau rendez-vous
              </button>
            </div>

            {showRdvForm && (
              <div style={s.formCard}>
                <h3 style={s.formTitle}>📅 Demande de rendez-vous</h3>
                <div style={s.formGrid}>
                  <div style={s.formGroup}>
                    <label style={s.formLabel}>Date et heure souhaitées</label>
                    <input type="datetime-local" value={rdvDate} onChange={(e) => setRdvDate(e.target.value)} style={s.formInput} required />
                  </div>
                  <div style={s.formGroup}>
                    <label style={s.formLabel}>Message (optionnel)</label>
                    <textarea value={rdvNotes} onChange={(e) => setRdvNotes(e.target.value)} placeholder="Décrivez votre problème..." style={s.formTextarea} />
                  </div>
                </div>
                <button onClick={handleAddRdv} style={s.submitBtn}>Envoyer la demande</button>
              </div>
            )}

            {appointments.length === 0 ? (
              <div style={s.emptyState}>
                <div style={s.emptyIcon}>📅</div>
                <p style={s.emptyText}>Aucun rendez-vous planifié</p>
                <p style={s.emptySubText}>Cliquez sur "Nouveau rendez-vous" pour en demander un.</p>
              </div>
            ) : (
              <div style={s.apptList}>
                {appointments.map(apt => {
                  const st = STATUS[apt.status] || STATUS.pending;
                  const d = new Date(apt.date);
                  return (
                    <div key={apt.id} style={s.apptCard}>
                      <div style={s.apptDateBox}>
                        <div style={s.apptDay}>{String(d.getDate()).padStart(2, '0')}</div>
                        <div style={s.apptMonth}>{d.toLocaleDateString('fr-FR', { month: 'short' }).toUpperCase()}</div>
                        <div style={s.apptYear}>{d.getFullYear()}</div>
                      </div>
                      <div style={s.apptInfo}>
                        <div style={s.apptDoctor}>Dr. Aminata Diallo</div>
                        <div style={s.apptTime}>🕐 {d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</div>
                        {apt.notes && <div style={s.apptNotes}>{apt.notes}</div>}
                      </div>
                      <div style={{ ...s.statusBadge, backgroundColor: st.bg, color: st.color }}>{st.label}</div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const s = {
  page: { display: 'flex', minHeight: '100vh', backgroundColor: '#f0f4f8', fontFamily: "'Segoe UI', sans-serif" },
  sidebar: { width: '240px', backgroundColor: '#1a365d', display: 'flex', flexDirection: 'column', padding: '0', position: 'sticky', top: 0, height: '100vh' },
  sidebarBrand: { display: 'flex', alignItems: 'center', gap: '10px', padding: '24px 20px', borderBottom: '1px solid rgba(255,255,255,0.1)' },
  sidebarIcon: { fontSize: '28px' },
  sidebarName: { fontSize: '18px', fontWeight: '800', color: 'white', letterSpacing: '-0.3px' },
  sidebarUser: { display: 'flex', alignItems: 'center', gap: '12px', padding: '20px', borderBottom: '1px solid rgba(255,255,255,0.1)', margin: '8px 0' },
  userAvatar: { width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#3182ce', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '16px', flexShrink: 0 },
  userName: { fontSize: '14px', fontWeight: '600', color: 'white' },
  userRole: { fontSize: '12px', color: '#90cdf4' },
  nav: { display: 'flex', flexDirection: 'column', gap: '4px', padding: '12px', flex: 1 },
  navItem: { display: 'flex', alignItems: 'center', gap: '10px', padding: '11px 14px', borderRadius: '10px', border: 'none', backgroundColor: 'transparent', color: '#bee3f8', fontSize: '14px', fontWeight: '500', cursor: 'pointer', textAlign: 'left' },
  navItemActive: { display: 'flex', alignItems: 'center', gap: '10px', padding: '11px 14px', borderRadius: '10px', border: 'none', backgroundColor: 'rgba(255,255,255,0.15)', color: 'white', fontSize: '14px', fontWeight: '600', cursor: 'pointer', textAlign: 'left' },
  navIcon: { fontSize: '18px' },
  logoutBtn: { margin: '12px', padding: '11px 14px', borderRadius: '10px', border: 'none', backgroundColor: 'rgba(255,255,255,0.08)', color: '#fc8181', fontSize: '14px', fontWeight: '500', cursor: 'pointer', textAlign: 'left' },
  main: { flex: 1, padding: '32px', overflowY: 'auto' },
  topBar: { marginBottom: '28px' },
  pageTitle: { fontSize: '26px', fontWeight: '800', color: '#1a365d', margin: '0 0 4px', letterSpacing: '-0.5px' },
  pageDate: { fontSize: '13px', color: '#718096', margin: 0 },
  centerContent: { display: 'flex', justifyContent: 'center' },
  questionCard: { backgroundColor: 'white', borderRadius: '20px', padding: '32px', maxWidth: '520px', width: '100%', boxShadow: '0 4px 24px rgba(0,0,0,0.08)' },
  progressHeader: { display: 'flex', justifyContent: 'space-between', marginBottom: '8px' },
  progressLabel: { fontSize: '13px', color: '#718096', fontWeight: '600' },
  progressBar: { height: '6px', backgroundColor: '#e2e8f0', borderRadius: '3px', marginBottom: '32px' },
  progressFill: { height: '100%', background: 'linear-gradient(90deg, #2b6cb0, #3182ce)', borderRadius: '3px', transition: 'width 0.4s ease' },
  questionBody: { textAlign: 'center' },
  questionEmoji: { fontSize: '72px', marginBottom: '20px' },
  questionText: { fontSize: '22px', fontWeight: '700', color: '#1a365d', marginBottom: '32px', lineHeight: 1.4 },
  answerRow: { display: 'flex', gap: '16px', justifyContent: 'center' },
  yesBtn: { flex: 1, maxWidth: '160px', padding: '18px', fontSize: '17px', fontWeight: '700', backgroundColor: '#22c55e', color: 'white', border: 'none', borderRadius: '14px', cursor: 'pointer', boxShadow: '0 4px 12px rgba(34,197,94,0.3)' },
  noBtn: { flex: 1, maxWidth: '160px', padding: '18px', fontSize: '17px', fontWeight: '700', backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '14px', cursor: 'pointer', boxShadow: '0 4px 12px rgba(239,68,68,0.3)' },
  resultCard: { borderRadius: '20px', padding: '48px 40px', maxWidth: '520px', width: '100%', textAlign: 'center', boxShadow: '0 4px 24px rgba(0,0,0,0.08)' },
  resultEmoji: { fontSize: '80px', marginBottom: '16px' },
  resultLabel: { fontSize: '30px', fontWeight: '800', margin: '0 0 14px', letterSpacing: '-0.5px' },
  resultMsg: { fontSize: '16px', color: '#4a5568', marginBottom: '28px', lineHeight: 1.7 },
  callBtn: { display: 'block', color: 'white', padding: '16px', borderRadius: '12px', fontSize: '17px', fontWeight: '700', textDecoration: 'none', marginBottom: '12px' },
  resetBtn: { backgroundColor: 'white', border: '1.5px solid #e2e8f0', padding: '12px 28px', borderRadius: '10px', cursor: 'pointer', fontSize: '14px', color: '#718096', fontWeight: '500' },
  successBanner: { backgroundColor: '#f0fdf4', color: '#166534', padding: '14px 20px', borderRadius: '12px', marginBottom: '20px', fontSize: '14px', fontWeight: '500', border: '1px solid #86efac' },
  apptHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' },
  sectionTitle: { fontSize: '20px', fontWeight: '700', color: '#1a365d', margin: 0 },
  addBtn: { backgroundColor: '#2b6cb0', color: 'white', padding: '10px 20px', borderRadius: '10px', border: 'none', fontSize: '14px', fontWeight: '600', cursor: 'pointer' },
  formCard: { backgroundColor: 'white', borderRadius: '16px', padding: '24px', marginBottom: '24px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' },
  formTitle: { fontSize: '17px', fontWeight: '700', color: '#1a365d', margin: '0 0 20px' },
  formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' },
  formGroup: { display: 'flex', flexDirection: 'column', gap: '6px' },
  formLabel: { fontSize: '13px', fontWeight: '600', color: '#4a5568' },
  formInput: { padding: '11px 14px', borderRadius: '8px', border: '1.5px solid #e2e8f0', fontSize: '14px', color: '#2d3748' },
  formTextarea: { padding: '11px 14px', borderRadius: '8px', border: '1.5px solid #e2e8f0', fontSize: '14px', color: '#2d3748', minHeight: '80px', resize: 'vertical' },
  submitBtn: { backgroundColor: '#22c55e', color: 'white', padding: '12px 24px', borderRadius: '10px', border: 'none', fontSize: '14px', fontWeight: '600', cursor: 'pointer' },
  emptyState: { backgroundColor: 'white', borderRadius: '16px', padding: '60px', textAlign: 'center', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' },
  emptyIcon: { fontSize: '48px', marginBottom: '12px' },
  emptyText: { fontSize: '17px', fontWeight: '600', color: '#2d3748', margin: '0 0 6px' },
  emptySubText: { fontSize: '14px', color: '#a0aec0', margin: 0 },
  apptList: { display: 'flex', flexDirection: 'column', gap: '12px' },
  apptCard: { backgroundColor: 'white', borderRadius: '14px', padding: '18px 20px', display: 'flex', alignItems: 'center', gap: '18px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' },
  apptDateBox: { backgroundColor: '#ebf4ff', borderRadius: '12px', padding: '10px 14px', textAlign: 'center', minWidth: '56px' },
  apptDay: { fontSize: '22px', fontWeight: '800', color: '#2b6cb0', lineHeight: 1 },
  apptMonth: { fontSize: '11px', color: '#4a90d9', fontWeight: '700', marginTop: '2px' },
  apptYear: { fontSize: '10px', color: '#a0aec0', marginTop: '2px' },
  apptInfo: { flex: 1 },
  apptDoctor: { fontSize: '15px', fontWeight: '600', color: '#1a365d' },
  apptTime: { fontSize: '13px', color: '#718096', marginTop: '3px' },
  apptNotes: { fontSize: '13px', color: '#a0aec0', marginTop: '4px' },
  statusBadge: { padding: '6px 14px', borderRadius: '20px', fontSize: '12px', fontWeight: '600' },
};

export default PatientDashboard;
