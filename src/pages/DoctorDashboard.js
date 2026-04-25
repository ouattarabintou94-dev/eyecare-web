import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { getAlerts, getPatients, addPatient, getAppointments, updateAppointment, markAlertRead, getScreenings } from '../services/api';
import { useNavigate } from 'react-router-dom';

const ALERT_CONFIG = {
  2: { label: 'Alerte',  color: '#ea580c', bg: '#fff7ed', border: '#fdba74', icon: '🚨' },
  3: { label: 'Urgence', color: '#dc2626', bg: '#fef2f2', border: '#fca5a5', icon: '🆘' },
};

const STATUS = {
  confirmed: { bg: '#dcfce7', color: '#166534', label: 'Confirmé' },
  pending:   { bg: '#fef9c3', color: '#854d0e', label: 'En attente' },
  done:      { bg: '#f1f5f9', color: '#475569', label: 'Terminé' },
  cancelled: { bg: '#fee2e2', color: '#991b1b', label: 'Annulé' },
};

const DoctorDashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [alerts, setAlerts] = useState([]);
  const [patients, setPatients] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [screenings, setScreenings] = useState([]);
  const [activeTab, setActiveTab] = useState('alerts');
  const [loading, setLoading] = useState(true);
  const [selectedApt, setSelectedApt] = useState(null);
  const [aptNoteText, setAptNoteText] = useState('');
  const [showAddPatient, setShowAddPatient] = useState(false);
  const [newPatient, setNewPatient] = useState({ name: '', phone: '', pathology: 'cataracte', age: '' });
  const [addPatientSuccess, setAddPatientSuccess] = useState(false);
  const [addPatientError, setAddPatientError] = useState('');

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const [aRes, pRes, apRes, sRes] = await Promise.all([
        getAlerts(), getPatients(), getAppointments(), getScreenings(),
      ]);
      setAlerts(aRes.data);
      setPatients(pRes.data);
      setAppointments(apRes.data);
      setScreenings(sRes.data);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  const handleUpdateAppointment = async (id, status) => {
    try {
      await updateAppointment(id, { status, notes: aptNoteText });
      setSelectedApt(null); setAptNoteText('');
      loadData();
    } catch (e) {}
  };

  const handleMarkAlertRead = async (id) => {
    try { await markAlertRead(id); loadData(); } catch (e) {}
  };

  const handleAddPatient = async () => {
    if (!newPatient.name || !newPatient.phone) { setAddPatientError('Nom et téléphone requis.'); return; }
    try {
      setAddPatientError('');
      await addPatient({ name: newPatient.name, phone: newPatient.phone, pathology: newPatient.pathology, age: newPatient.age ? parseInt(newPatient.age) : null });
      setAddPatientSuccess(true);
      setShowAddPatient(false);
      setNewPatient({ name: '', phone: '', pathology: 'cataracte', age: '' });
      loadData();
      setTimeout(() => setAddPatientSuccess(false), 4000);
    } catch (e) { setAddPatientError(e.response?.data?.message || 'Erreur lors de l\'ajout.'); }
  };

  const unreadAlerts = alerts.filter(a => !a.is_read);

  const tabs = [
    { id: 'alerts',       label: 'Alertes',      icon: '🔔', badge: unreadAlerts.length },
    { id: 'patients',     label: 'Patients',     icon: '👥' },
    { id: 'appointments', label: 'Rendez-vous',  icon: '📅' },
    { id: 'screenings',   label: 'Dépistages',   icon: '🔍' },
  ];

  const stats = [
    { label: 'Patients',        value: patients.length,      color: '#2b6cb0', bg: '#ebf4ff', icon: '👥' },
    { label: 'Alertes non lues', value: unreadAlerts.length, color: unreadAlerts.length > 0 ? '#dc2626' : '#16a34a', bg: unreadAlerts.length > 0 ? '#fef2f2' : '#f0fdf4', icon: '🔔' },
    { label: 'Rendez-vous',      value: appointments.length, color: '#d97706', bg: '#fffbeb', icon: '📅' },
    { label: 'Dépistages',       value: screenings.length,   color: '#7c3aed', bg: '#f5f3ff', icon: '🔍' },
  ];

  return (
    <div style={s.page}>
      {/* Sidebar */}
      <div style={s.sidebar}>
        <div style={s.sidebarBrand}>
          <span style={{ fontSize: '28px' }}>👁️</span>
          <span style={s.sidebarName}>EyeCare</span>
        </div>

        <div style={s.sidebarUser}>
          <div style={s.userAvatar}>{(user?.name || 'D').charAt(0)}</div>
          <div>
            <div style={s.userName}>{user?.name}</div>
            <div style={s.userRole}>Médecin</div>
          </div>
        </div>

        <nav style={s.nav}>
          {tabs.map(t => (
            <button key={t.id} onClick={() => setActiveTab(t.id)} style={activeTab === t.id ? s.navItemActive : s.navItem}>
              <span style={{ fontSize: '18px' }}>{t.icon}</span>
              <span style={{ flex: 1 }}>{t.label}</span>
              {t.badge > 0 && <span style={s.navBadge}>{t.badge}</span>}
            </button>
          ))}
        </nav>

        <button onClick={() => { logout(); navigate('/'); }} style={s.logoutBtn}>
          🚪 Déconnexion
        </button>
      </div>

      {/* Main */}
      <div style={s.main}>
        {/* Top bar */}
        <div style={s.topBar}>
          <div>
            <h1 style={s.pageTitle}>
              {tabs.find(t => t.id === activeTab)?.icon} {tabs.find(t => t.id === activeTab)?.label}
            </h1>
            <p style={s.pageDate}>{new Date().toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
          </div>
        </div>

        {/* Stats cards */}
        <div style={s.statsGrid}>
          {stats.map((st, i) => (
            <div key={i} style={{ ...s.statCard, backgroundColor: st.bg }}>
              <div style={s.statIcon}>{st.icon}</div>
              <div style={{ ...s.statValue, color: st.color }}>{st.value}</div>
              <div style={s.statLabel}>{st.label}</div>
            </div>
          ))}
        </div>

        {loading ? (
          <div style={s.loading}>Chargement des données...</div>
        ) : (
          <>
            {/* ── ALERTES ── */}
            {activeTab === 'alerts' && (
              <div>
                {alerts.length === 0 ? (
                  <div style={s.emptyState}>
                    <div style={s.emptyIcon}>✅</div>
                    <p style={s.emptyText}>Aucune alerte pour le moment</p>
                    <p style={s.emptySubText}>Tous vos patients vont bien.</p>
                  </div>
                ) : (
                  <div style={s.list}>
                    {alerts.map(alert => {
                      const cfg = ALERT_CONFIG[alert.level] || ALERT_CONFIG[2];
                      return (
                        <div key={alert.id} style={{ ...s.alertCard, backgroundColor: cfg.bg, borderLeft: `4px solid ${cfg.color}`, opacity: alert.is_read ? 0.55 : 1 }}>
                          <span style={s.alertIcon}>{cfg.icon}</span>
                          <div style={{ flex: 1 }}>
                            <div style={s.alertPatient}>👤 {alert.patient_name}</div>
                            <div style={{ ...s.alertLevel, color: cfg.color }}>{cfg.label}</div>
                            <div style={s.alertDate}>{new Date(alert.created_at).toLocaleString('fr-FR')}</div>
                          </div>
                          {!alert.is_read && (
                            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
                              <span style={s.newBadge}>Nouveau</span>
                              <button onClick={() => handleMarkAlertRead(alert.id)} style={s.readBtn}>Marquer comme lu</button>
                            </div>
                          )}
                          {alert.is_read && <span style={{ color: '#22c55e', fontSize: '20px' }}>✓</span>}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ── PATIENTS ── */}
            {activeTab === 'patients' && (
              <div>
                {addPatientSuccess && <div style={s.successBanner}>✅ Patient ajouté ! Mot de passe temporaire : <strong>eyecare123</strong></div>}
                {addPatientError && <div style={s.errorBanner}>⚠️ {addPatientError}</div>}

                <div style={s.sectionHeader}>
                  <span style={s.sectionCount}>{patients.length} patients</span>
                  <button style={s.addBtn} onClick={() => setShowAddPatient(!showAddPatient)}>+ Ajouter un patient</button>
                </div>

                {showAddPatient && (
                  <div style={s.formCard}>
                    <h3 style={s.formTitle}>👤 Nouveau patient</h3>
                    <div style={s.formGrid}>
                      <div style={s.formGroup}>
                        <label style={s.formLabel}>Nom complet *</label>
                        <input type="text" value={newPatient.name} onChange={e => setNewPatient({...newPatient, name: e.target.value})} placeholder="Ex: Koné Aminata" style={s.formInput} />
                      </div>
                      <div style={s.formGroup}>
                        <label style={s.formLabel}>Téléphone *</label>
                        <input type="tel" value={newPatient.phone} onChange={e => setNewPatient({...newPatient, phone: e.target.value})} placeholder="+225 07 00 00 00" style={s.formInput} />
                      </div>
                      <div style={s.formGroup}>
                        <label style={s.formLabel}>Pathologie</label>
                        <select value={newPatient.pathology} onChange={e => setNewPatient({...newPatient, pathology: e.target.value})} style={s.formInput}>
                          <option value="cataracte">Cataracte</option>
                          <option value="glaucome">Glaucome</option>
                          <option value="myopie">Myopie</option>
                          <option value="astigmatisme">Astigmatisme</option>
                          <option value="uveite">Uvéite</option>
                        </select>
                      </div>
                      <div style={s.formGroup}>
                        <label style={s.formLabel}>Âge</label>
                        <input type="number" value={newPatient.age} onChange={e => setNewPatient({...newPatient, age: e.target.value})} placeholder="Ex: 45" style={s.formInput} />
                      </div>
                    </div>
                    <button onClick={handleAddPatient} style={s.submitBtn}>💾 Enregistrer le patient</button>
                  </div>
                )}

                <div style={s.list}>
                  {patients.map(p => (
                    <div key={p.id} style={s.patientCard}>
                      <div style={s.patientAvatar}>{(p.name || '?').charAt(0).toUpperCase()}</div>
                      <div style={{ flex: 1 }}>
                        <div style={s.patientName}>{p.name}</div>
                        <div style={s.patientInfo}>📱 {p.phone}</div>
                      </div>
                      <div style={s.patientRight}>
                        {p.pathology && <span style={s.pathologyBadge}>{p.pathology}</span>}
                        {p.age && <span style={s.ageBadge}>{p.age} ans</span>}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ── RENDEZ-VOUS ── */}
            {activeTab === 'appointments' && (
              <div>
                {appointments.length === 0 ? (
                  <div style={s.emptyState}>
                    <div style={s.emptyIcon}>📅</div>
                    <p style={s.emptyText}>Aucun rendez-vous planifié</p>
                  </div>
                ) : (
                  <div style={s.list}>
                    {appointments.map(apt => {
                      const st = STATUS[apt.status] || STATUS.pending;
                      const d = new Date(apt.date);
                      return (
                        <div key={apt.id} style={s.apptCard}>
                          <div style={s.apptDateBox}>
                            <div style={s.apptDay}>{String(d.getDate()).padStart(2, '0')}</div>
                            <div style={s.apptMonth}>{d.toLocaleDateString('fr-FR', { month: 'short' }).toUpperCase()}</div>
                          </div>
                          <div style={{ flex: 1 }}>
                            <div style={s.patientName}>👤 {apt.patient_name || 'Patient'}</div>
                            <div style={s.patientInfo}>🕐 {d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</div>
                            {apt.notes && <div style={s.patientInfo}>{apt.notes}</div>}
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
                            <span style={{ ...s.statusBadge, backgroundColor: st.bg, color: st.color }}>{st.label}</span>
                            {apt.status === 'pending' && (
                              <div style={{ display: 'flex', gap: '6px' }}>
                                <button onClick={() => handleUpdateAppointment(apt.id, 'confirmed')} style={s.confirmBtn}>✅ Confirmer</button>
                                <button onClick={() => handleUpdateAppointment(apt.id, 'cancelled')} style={s.cancelBtn}>❌ Annuler</button>
                              </div>
                            )}
                            {apt.status === 'confirmed' && (
                              <div style={{ display: 'flex', gap: '6px' }}>
                                <button onClick={() => setSelectedApt(selectedApt === apt.id ? null : apt.id)} style={s.noteBtn}>📝 Note</button>
                                <button onClick={() => handleUpdateAppointment(apt.id, 'done')} style={s.doneBtn}>✓ Terminer</button>
                              </div>
                            )}
                          </div>
                          {selectedApt === apt.id && (
                            <div style={{ width: '100%', marginTop: '12px' }}>
                              <textarea value={aptNoteText} onChange={e => setAptNoteText(e.target.value)} placeholder="Note de consultation..." style={{ ...s.formInput, width: '100%', minHeight: '70px', boxSizing: 'border-box' }} />
                              <button onClick={() => handleUpdateAppointment(apt.id, apt.status)} style={{ ...s.submitBtn, marginTop: '8px' }}>💾 Sauvegarder</button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* ── DÉPISTAGES ── */}
            {activeTab === 'screenings' && (
              <div>
                {screenings.length === 0 ? (
                  <div style={s.emptyState}>
                    <div style={s.emptyIcon}>🔍</div>
                    <p style={s.emptyText}>Aucun dépistage enregistré</p>
                  </div>
                ) : (
                  <div style={s.list}>
                    {screenings.map(sc => {
                      const resColor = sc.result === 'Normal' ? '#166534' : sc.result === 'Suivi recommandé' ? '#854d0e' : '#991b1b';
                      const resBg    = sc.result === 'Normal' ? '#dcfce7' : sc.result === 'Suivi recommandé' ? '#fef9c3' : '#fee2e2';
                      return (
                        <div key={sc.id} style={s.screeningCard}>
                          <div style={s.screeningIconBox}>👁</div>
                          <div style={{ flex: 1 }}>
                            <div style={s.patientName}>{sc.patient_name}</div>
                            <div style={s.patientInfo}>📅 {new Date(sc.created_at).toLocaleDateString('fr-FR')}</div>
                          </div>
                          <div style={{ textAlign: 'right' }}>
                            <div style={s.screeningScore}>{sc.score}/{sc.total}</div>
                            <span style={{ ...s.statusBadge, backgroundColor: resBg, color: resColor }}>{sc.result}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

const s = {
  page: { display: 'flex', minHeight: '100vh', backgroundColor: '#f0f4f8', fontFamily: "'Segoe UI', sans-serif" },
  sidebar: { width: '240px', backgroundColor: '#1a365d', display: 'flex', flexDirection: 'column', position: 'sticky', top: 0, height: '100vh' },
  sidebarName: { fontSize: '18px', fontWeight: '800', color: 'white' },
  sidebarBrand: { display: 'flex', alignItems: 'center', gap: '10px', padding: '24px 20px', borderBottom: '1px solid rgba(255,255,255,0.1)' },
  sidebarUser: { display: 'flex', alignItems: 'center', gap: '12px', padding: '20px', borderBottom: '1px solid rgba(255,255,255,0.1)' },
  userAvatar: { width: '40px', height: '40px', borderRadius: '50%', backgroundColor: '#3182ce', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: '700', fontSize: '16px', flexShrink: 0 },
  userName: { fontSize: '14px', fontWeight: '600', color: 'white' },
  userRole: { fontSize: '12px', color: '#90cdf4' },
  nav: { display: 'flex', flexDirection: 'column', gap: '4px', padding: '12px', flex: 1 },
  navItem: { display: 'flex', alignItems: 'center', gap: '10px', padding: '11px 14px', borderRadius: '10px', border: 'none', backgroundColor: 'transparent', color: '#bee3f8', fontSize: '14px', fontWeight: '500', cursor: 'pointer' },
  navItemActive: { display: 'flex', alignItems: 'center', gap: '10px', padding: '11px 14px', borderRadius: '10px', border: 'none', backgroundColor: 'rgba(255,255,255,0.15)', color: 'white', fontSize: '14px', fontWeight: '600', cursor: 'pointer' },
  navBadge: { backgroundColor: '#ef4444', color: 'white', borderRadius: '20px', padding: '2px 7px', fontSize: '11px', fontWeight: '700' },
  logoutBtn: { margin: '12px', padding: '11px 14px', borderRadius: '10px', border: 'none', backgroundColor: 'rgba(255,255,255,0.08)', color: '#fc8181', fontSize: '14px', cursor: 'pointer', textAlign: 'left' },
  main: { flex: 1, padding: '32px', overflowY: 'auto' },
  topBar: { marginBottom: '24px' },
  pageTitle: { fontSize: '26px', fontWeight: '800', color: '#1a365d', margin: '0 0 4px', letterSpacing: '-0.5px' },
  pageDate: { fontSize: '13px', color: '#718096', margin: 0 },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '28px' },
  statCard: { borderRadius: '14px', padding: '20px', display: 'flex', flexDirection: 'column', gap: '6px' },
  statIcon: { fontSize: '24px' },
  statValue: { fontSize: '28px', fontWeight: '800', lineHeight: 1 },
  statLabel: { fontSize: '13px', color: '#718096', fontWeight: '500' },
  loading: { textAlign: 'center', color: '#718096', padding: '60px', fontSize: '15px' },
  list: { display: 'flex', flexDirection: 'column', gap: '10px' },
  emptyState: { backgroundColor: 'white', borderRadius: '16px', padding: '60px', textAlign: 'center' },
  emptyIcon: { fontSize: '48px', marginBottom: '12px' },
  emptyText: { fontSize: '17px', fontWeight: '600', color: '#2d3748', margin: '0 0 6px' },
  emptySubText: { fontSize: '14px', color: '#a0aec0', margin: 0 },
  alertCard: { borderRadius: '14px', padding: '18px 20px', display: 'flex', alignItems: 'center', gap: '16px' },
  alertIcon: { fontSize: '28px' },
  alertPatient: { fontSize: '15px', fontWeight: '600', color: '#1a365d' },
  alertLevel: { fontSize: '13px', fontWeight: '600', marginTop: '2px' },
  alertDate: { fontSize: '12px', color: '#a0aec0', marginTop: '3px' },
  newBadge: { backgroundColor: '#ef4444', color: 'white', padding: '3px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: '700' },
  readBtn: { backgroundColor: 'white', border: '1.5px solid #e2e8f0', padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', fontSize: '12px', color: '#4a5568', fontWeight: '500' },
  sectionHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' },
  sectionCount: { fontSize: '14px', color: '#718096', fontWeight: '500' },
  addBtn: { backgroundColor: '#2b6cb0', color: 'white', padding: '10px 18px', borderRadius: '10px', border: 'none', fontSize: '14px', fontWeight: '600', cursor: 'pointer' },
  successBanner: { backgroundColor: '#f0fdf4', color: '#166534', padding: '14px 18px', borderRadius: '10px', marginBottom: '16px', fontSize: '14px', border: '1px solid #86efac' },
  errorBanner: { backgroundColor: '#fef2f2', color: '#dc2626', padding: '14px 18px', borderRadius: '10px', marginBottom: '16px', fontSize: '14px', border: '1px solid #fca5a5' },
  formCard: { backgroundColor: 'white', borderRadius: '16px', padding: '24px', marginBottom: '20px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' },
  formTitle: { fontSize: '17px', fontWeight: '700', color: '#1a365d', margin: '0 0 18px' },
  formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '16px' },
  formGroup: { display: 'flex', flexDirection: 'column', gap: '6px' },
  formLabel: { fontSize: '13px', fontWeight: '600', color: '#4a5568' },
  formInput: { padding: '11px 14px', borderRadius: '8px', border: '1.5px solid #e2e8f0', fontSize: '14px', color: '#2d3748', backgroundColor: '#f7fafc' },
  submitBtn: { backgroundColor: '#22c55e', color: 'white', padding: '11px 22px', borderRadius: '10px', border: 'none', fontSize: '14px', fontWeight: '600', cursor: 'pointer' },
  patientCard: { backgroundColor: 'white', borderRadius: '14px', padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '14px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' },
  patientAvatar: { width: '44px', height: '44px', borderRadius: '50%', background: 'linear-gradient(135deg, #2b6cb0, #3182ce)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px', fontWeight: '700', flexShrink: 0 },
  patientName: { fontSize: '15px', fontWeight: '600', color: '#1a365d' },
  patientInfo: { fontSize: '13px', color: '#718096', marginTop: '2px' },
  patientRight: { display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' },
  pathologyBadge: { backgroundColor: '#ebf4ff', color: '#2b6cb0', padding: '4px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '600' },
  ageBadge: { backgroundColor: '#f1f5f9', color: '#475569', padding: '4px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: '500' },
  apptCard: { backgroundColor: 'white', borderRadius: '14px', padding: '16px 20px', display: 'flex', alignItems: 'flex-start', gap: '16px', flexWrap: 'wrap', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' },
  apptDateBox: { backgroundColor: '#ebf4ff', borderRadius: '10px', padding: '10px 14px', textAlign: 'center', minWidth: '52px' },
  apptDay: { fontSize: '22px', fontWeight: '800', color: '#2b6cb0', lineHeight: 1 },
  apptMonth: { fontSize: '11px', color: '#4a90d9', fontWeight: '700', marginTop: '2px' },
  statusBadge: { padding: '5px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '600' },
  confirmBtn: { backgroundColor: '#dcfce7', color: '#166534', border: 'none', padding: '7px 12px', borderRadius: '8px', fontSize: '13px', fontWeight: '600', cursor: 'pointer' },
  cancelBtn: { backgroundColor: '#fee2e2', color: '#991b1b', border: 'none', padding: '7px 12px', borderRadius: '8px', fontSize: '13px', fontWeight: '600', cursor: 'pointer' },
  noteBtn: { backgroundColor: '#ebf4ff', color: '#2b6cb0', border: 'none', padding: '7px 12px', borderRadius: '8px', fontSize: '13px', fontWeight: '600', cursor: 'pointer' },
  doneBtn: { backgroundColor: '#f1f5f9', color: '#475569', border: 'none', padding: '7px 12px', borderRadius: '8px', fontSize: '13px', fontWeight: '600', cursor: 'pointer' },
  screeningCard: { backgroundColor: 'white', borderRadius: '14px', padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' },
  screeningIconBox: { width: '44px', height: '44px', borderRadius: '50%', backgroundColor: '#ebf4ff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px', flexShrink: 0 },
  screeningScore: { fontSize: '18px', fontWeight: '800', color: '#2b6cb0', marginBottom: '4px' },
};

export default DoctorDashboard;
