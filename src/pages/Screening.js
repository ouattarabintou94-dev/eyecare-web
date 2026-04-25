import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const SCREENING_QUESTIONS = [
  { id: 'q1', text: "Voyez-vous une tache blanche dans l'oeil ?", icon: '⚪', pathology: 'retinoblastome' },
  { id: 'q2', text: "Avez-vous la vision floue ou trouble ?", icon: '👁️', pathology: 'cataracte' },
  { id: 'q3', text: "Voyez-vous des halos autour des lumieres ?", icon: '💡', pathology: 'glaucome' },
  { id: 'q4', text: "Avez-vous les yeux qui grattent ou collent ?", icon: '😣', pathology: 'trachome' },
  { id: 'q5', text: "Avez-vous perdu une partie de votre vision ?", icon: '⚠️', pathology: 'glaucome' },
  { id: 'q6', text: "Avez-vous de la fievre avec les yeux rouges ?", icon: '🌡️', pathology: 'trachome' },
];

const RISK_CONFIG = {
  0: { label: 'Risque faible', color: '#22c55e', bg: '#f0fdf4', icon: '✅', recommendation: 'Pas de signe inquietant. Continuez a prendre soin de vos yeux.' },
  1: { label: 'Risque modere', color: '#eab308', bg: '#fefce8', icon: '⚠️', recommendation: 'Consultez un ophtalmologue dans les prochaines semaines.' },
  2: { label: 'Risque eleve', color: '#f97316', bg: '#fff7ed', icon: '🚨', recommendation: 'Consultez un ophtalmologue rapidement, dans les 48h.' },
  3: { label: 'Urgence', color: '#ef4444', bg: '#fff5f5', icon: '🆘', recommendation: 'Rendez-vous immediatement dans un centre de sante !' },
};

const Screening = () => {
  const navigate = useNavigate();
  const [started, setStarted] = useState(false);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);

  const handleAnswer = (answer) => {
    const question = SCREENING_QUESTIONS[currentQuestion];
    const newAnswers = { ...answers, [question.id]: answer };
    setAnswers(newAnswers);
    if (currentQuestion < SCREENING_QUESTIONS.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    } else {
      calculateResult(newAnswers);
    }
  };

  const calculateResult = (finalAnswers) => {
    if (finalAnswers['q1'] === true) {
      setResult(3);
      return;
    }
    const yesCount = Object.values(finalAnswers).filter(v => v === true).length;
    if (yesCount === 0) setResult(0);
    else if (yesCount === 1) setResult(1);
    else if (yesCount === 2) setResult(2);
    else setResult(3);
  };

  const reset = () => {
    setStarted(false);
    setCurrentQuestion(0);
    setAnswers({});
    setResult(null);
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <button onClick={() => navigate('/')} style={styles.backBtn}>
          Retour
        </button>
        <h1 style={styles.title}>Depistage oculaire</h1>
        <p style={styles.subtitle}>Accessible a tous, sans compte</p>
      </div>

      <div style={styles.content}>

        {!started && result === null && (
          <div style={styles.welcomeCard}>
            <div style={styles.welcomeIcon}>👁️</div>
            <h2 style={styles.welcomeTitle}>Testez votre vue gratuitement</h2>
            <p style={styles.welcomeText}>
              Ce questionnaire simple vous aide a detecter des signes de problemes oculaires.
              Il ne remplace pas un medecin.
            </p>
            <div style={styles.diseasesRow}>
              {['Retinoblastome', 'Cataracte', 'Glaucome', 'Trachome'].map(d => (
                <div key={d} style={styles.diseaseTag}>{d}</div>
              ))}
            </div>
            <button onClick={() => setStarted(true)} style={styles.startButton}>
              Commencer le test
            </button>
          </div>
        )}

        {started && result === null && (
          <div style={styles.questionCard}>
            <div style={styles.progressBar}>
              <div style={{
                ...styles.progressFill,
                width: `${(currentQuestion / SCREENING_QUESTIONS.length) * 100}%`
              }} />
            </div>
            <p style={styles.progressText}>
              {currentQuestion + 1} / {SCREENING_QUESTIONS.length}
            </p>
            <div style={styles.questionIcon}>
              {SCREENING_QUESTIONS[currentQuestion].icon}
            </div>
            <h2 style={styles.questionText}>
              {SCREENING_QUESTIONS[currentQuestion].text}
            </h2>
            <div style={styles.answerButtons}>
              <button onClick={() => handleAnswer(true)} style={styles.yesButton}>
                OUI
              </button>
              <button onClick={() => handleAnswer(false)} style={styles.noButton}>
                NON
              </button>
            </div>
          </div>
        )}

        {result !== null && (
          <div style={{
            ...styles.resultCard,
            backgroundColor: RISK_CONFIG[result].bg,
            borderTop: `6px solid ${RISK_CONFIG[result].color}`,
          }}>
            <div style={styles.resultIcon}>{RISK_CONFIG[result].icon}</div>
            <h2 style={{ color: RISK_CONFIG[result].color, fontSize: '24px', margin: '0 0 16px' }}>
              {RISK_CONFIG[result].label}
            </h2>
            <p style={styles.recommendation}>
              {RISK_CONFIG[result].recommendation}
            </p>

            {result >= 2 && (
              <div style={styles.centerCard}>
                <h3 style={styles.centerTitle}>Centre le plus proche</h3>
                <p style={styles.centerName}>CHU de Bouake</p>
                <p style={styles.centerAddress}>Bouake, Cote d'Ivoire</p>
                <a
                  href="https://maps.google.com/?q=CHU+Bouake+Cote+Ivoire"
                  target="_blank"
                  rel="noreferrer"
                  style={styles.mapButton}
                >
                  Voir sur la carte
                </a>
              </div>
            )}

            <button onClick={reset} style={styles.resetButton}>
              Recommencer le test
            </button>
          </div>
        )}

      </div>
    </div>
  );
};

const styles = {
  container: { minHeight: '100vh', backgroundColor: '#f0f4f8', fontFamily: 'sans-serif' },
  header: { backgroundColor: '#1a365d', color: 'white', padding: '20px 24px', textAlign: 'center', position: 'relative' },
  backBtn: { position: 'absolute', left: '24px', top: '20px', backgroundColor: 'transparent', border: 'none', color: 'white', fontSize: '16px', cursor: 'pointer' },
  title: { margin: '0 0 4px', fontSize: '20px' },
  subtitle: { margin: 0, fontSize: '13px', opacity: 0.8 },
  content: { padding: '24px', maxWidth: '500px', margin: '0 auto' },
  welcomeCard: { backgroundColor: 'white', borderRadius: '16px', padding: '32px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
  welcomeIcon: { fontSize: '72px', marginBottom: '16px' },
  welcomeTitle: { fontSize: '22px', color: '#1a365d', margin: '0 0 12px' },
  welcomeText: { fontSize: '15px', color: '#718096', lineHeight: 1.6, marginBottom: '24px' },
  diseasesRow: { display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center', marginBottom: '24px' },
  diseaseTag: { backgroundColor: '#ebf8ff', color: '#2b6cb0', padding: '6px 14px', borderRadius: '20px', fontSize: '13px', fontWeight: '500' },
  startButton: { width: '100%', padding: '16px', backgroundColor: '#2b6cb0', color: 'white', border: 'none', borderRadius: '12px', fontSize: '18px', fontWeight: 'bold', cursor: 'pointer' },
  questionCard: { backgroundColor: 'white', borderRadius: '16px', padding: '32px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
  progressBar: { height: '6px', backgroundColor: '#e2e8f0', borderRadius: '3px', marginBottom: '8px' },
  progressFill: { height: '100%', backgroundColor: '#2b6cb0', borderRadius: '3px', transition: 'width 0.3s' },
  progressText: { fontSize: '13px', color: '#718096', marginBottom: '32px' },
  questionIcon: { fontSize: '64px', marginBottom: '16px' },
  questionText: { fontSize: '20px', color: '#1a365d', marginBottom: '32px', lineHeight: 1.4 },
  answerButtons: { display: 'flex', gap: '16px', justifyContent: 'center' },
  yesButton: { flex: 1, padding: '20px', fontSize: '18px', fontWeight: 'bold', backgroundColor: '#22c55e', color: 'white', border: 'none', borderRadius: '12px', cursor: 'pointer' },
  noButton: { flex: 1, padding: '20px', fontSize: '18px', fontWeight: 'bold', backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '12px', cursor: 'pointer' },
  resultCard: { borderRadius: '16px', padding: '32px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' },
  resultIcon: { fontSize: '72px', marginBottom: '16px' },
  recommendation: { fontSize: '16px', color: '#4a5568', lineHeight: 1.6, marginBottom: '24px' },
  centerCard: { backgroundColor: 'white', borderRadius: '12px', padding: '20px', marginBottom: '20px', textAlign: 'left' },
  centerTitle: { fontSize: '16px', color: '#1a365d', margin: '0 0 12px' },
  centerName: { fontWeight: '600', fontSize: '16px', margin: '0 0 4px', color: '#2d3748' },
  centerAddress: { fontSize: '14px', color: '#718096', margin: '0 0 12px' },
  mapButton: { display: 'block', backgroundColor: '#2b6cb0', color: 'white', padding: '12px', borderRadius: '8px', textDecoration: 'none', textAlign: 'center', fontSize: '14px', fontWeight: '600' },
  resetButton: { backgroundColor: 'transparent', border: '1px solid #e2e8f0', padding: '12px 24px', borderRadius: '8px', cursor: 'pointer', fontSize: '14px', color: '#718096', marginTop: '8px' },
};

export default Screening;