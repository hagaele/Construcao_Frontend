import { useState, useContext, type FormEvent } from 'react';
import { AuthContext } from '../../contexts/AuthContext/AuthContext';
import styles from './styles.module.css';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3333';

type ViewMode = 'login' | 'register' | 'recover' | 'reset';

export default function Login() {
  const { login, register } = useContext(AuthContext);

  const [viewMode, setViewMode] = useState<ViewMode>('login');
  const [showPassword, setShowPassword] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Login
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Cadastro
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');

  // Recuperação
  const [recoverEmail, setRecoverEmail] = useState('');
  const [devToken, setDevToken] = useState('');

  // Reset
  const [resetToken, setResetToken] = useState('');
  const [resetPassword, setResetPassword] = useState('');
  const [resetConfirm, setResetConfirm] = useState('');

  function clearMessages() {
    setFeedback('');
    setSuccessMsg('');
  }

  function goTo(mode: ViewMode) {
    clearMessages();
    setViewMode(mode);
  }

  // ─── Login ────────────────────────────────────────────────────────────────
  async function handleSubmitLogin(e: FormEvent) {
    e.preventDefault();
    clearMessages();
    if (!email.trim() || !password.trim()) {
      setFeedback('Preencha e-mail e senha.');
      return;
    }
    setIsLoading(true);
    const success = await login(email.trim().toLowerCase(), password.trim());
    setIsLoading(false);
    if (!success) setFeedback('E-mail ou senha incorretos.');
  }

  // ─── Cadastro ─────────────────────────────────────────────────────────────
  async function handleSubmitRegister(e: FormEvent) {
    e.preventDefault();
    clearMessages();
    if (!regName.trim() || !regEmail.trim() || !regPassword.trim()) {
      setFeedback('Preencha todos os campos.');
      return;
    }
    if (regPassword.length < 6) {
      setFeedback('A senha deve ter pelo menos 6 caracteres.');
      return;
    }
    setIsLoading(true);
    try {
      await register(regName.trim(), regEmail.trim().toLowerCase(), regPassword);
    } catch (err: unknown) {
      setFeedback(err instanceof Error ? err.message : 'Erro ao criar conta.');
    } finally {
      setIsLoading(false);
    }
  }

  // ─── Recuperação ──────────────────────────────────────────────────────────
  async function handleSubmitRecover(e: FormEvent) {
    e.preventDefault();
    clearMessages();
    if (!recoverEmail.trim()) { setFeedback('Digite seu e-mail.'); return; }
    setIsLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: recoverEmail.trim().toLowerCase() }),
      });
      const data = await res.json();
      setSuccessMsg(data.message);
      if (data.devResetToken) {
        setDevToken(data.devResetToken);
        setResetToken(data.devResetToken);
      }
    } catch {
      setFeedback('Erro ao solicitar recuperação.');
    } finally {
      setIsLoading(false);
    }
  }

  // ─── Reset ────────────────────────────────────────────────────────────────
  async function handleSubmitReset(e: FormEvent) {
    e.preventDefault();
    clearMessages();
    if (resetPassword.length < 6) { setFeedback('Mínimo 6 caracteres.'); return; }
    if (resetPassword !== resetConfirm) { setFeedback('As senhas não coincidem.'); return; }
    setIsLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: resetToken, password: resetPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setSuccessMsg('Senha redefinida! Faça login.');
      goTo('login');
    } catch (err: unknown) {
      setFeedback(err instanceof Error ? err.message : 'Token inválido ou expirado.');
    } finally {
      setIsLoading(false);
    }
  }

  // ─── View: Cadastro ───────────────────────────────────────────────────────
  if (viewMode === 'register') {
    return (
      <div className={styles.container}>
        <div className={styles.card}>
          <h2>Criar uma conta</h2>
          <form onSubmit={handleSubmitRegister} className={styles.form}>
            <div className={styles.inputGroup}>
              <label htmlFor="reg-name">Nome</label>
              <input id="reg-name" type="text" value={regName} onChange={e => setRegName(e.target.value)} placeholder="Seu nome" required />
            </div>
            <div className={styles.inputGroup}>
              <label htmlFor="reg-email">E-mail</label>
              <input id="reg-email" type="email" value={regEmail} onChange={e => setRegEmail(e.target.value)} placeholder="seu@email.com" required />
            </div>
            <div className={styles.inputGroup}>
              <label htmlFor="reg-password">Senha</label>
              <input id="reg-password" type="password" value={regPassword} onChange={e => setRegPassword(e.target.value)} placeholder="Mínimo 6 caracteres" required />
            </div>
            {feedback && <div className={`${styles.feedback} ${styles.error}`}>{feedback}</div>}
            <button type="submit" className={styles.button} disabled={isLoading}>
              {isLoading ? 'Criando...' : 'Criar conta'}
            </button>
          </form>
          <div className={styles.actions}>
            <button type="button" className={styles.linkButton} onClick={() => goTo('login')}>Já tenho conta</button>
          </div>
        </div>
      </div>
    );
  }

  // ─── View: Recuperar senha ────────────────────────────────────────────────
  if (viewMode === 'recover') {
    return (
      <div className={styles.container}>
        <div className={styles.card}>
          <h2>Recuperar senha</h2>
          {!successMsg ? (
            <form onSubmit={handleSubmitRecover} className={styles.form}>
              <div className={styles.inputGroup}>
                <label htmlFor="recover-email">E-mail cadastrado</label>
                <input id="recover-email" type="email" value={recoverEmail} onChange={e => setRecoverEmail(e.target.value)} placeholder="seu@email.com" required />
              </div>
              {feedback && <div className={`${styles.feedback} ${styles.error}`}>{feedback}</div>}
              <button type="submit" className={styles.button} disabled={isLoading}>
                {isLoading ? 'Enviando...' : 'Enviar instruções'}
              </button>
            </form>
          ) : (
            <div>
              <p style={{ color: '#4ade80', marginBottom: '1rem' }}>{successMsg}</p>
              {devToken && (
                <div style={{ background: 'var(--color-bg)', padding: '1rem', borderRadius: '8px', marginBottom: '1rem' }}>
                  <p style={{ fontSize: '0.85rem', marginBottom: '0.5rem' }}>Token (ambiente de desenvolvimento):</p>
                  <code style={{ fontSize: '0.75rem', wordBreak: 'break-all' }}>{devToken}</code>
                  <button type="button" className={styles.button} style={{ marginTop: '0.75rem', width: '100%' }} onClick={() => goTo('reset')}>
                    Redefinir senha agora
                  </button>
                </div>
              )}
            </div>
          )}
          <div className={styles.actions}>
            <button type="button" className={styles.linkButton} onClick={() => goTo('login')}>Voltar para o Login</button>
          </div>
        </div>
      </div>
    );
  }

  // ─── View: Redefinir senha ────────────────────────────────────────────────
  if (viewMode === 'reset') {
    return (
      <div className={styles.container}>
        <div className={styles.card}>
          <h2>Redefinir senha</h2>
          <form onSubmit={handleSubmitReset} className={styles.form}>
            <div className={styles.inputGroup}>
              <label htmlFor="new-password">Nova senha</label>
              <input id="new-password" type="password" value={resetPassword} onChange={e => setResetPassword(e.target.value)} placeholder="Mínimo 6 caracteres" required />
            </div>
            <div className={styles.inputGroup}>
              <label htmlFor="confirm-password">Confirmar senha</label>
              <input id="confirm-password" type="password" value={resetConfirm} onChange={e => setResetConfirm(e.target.value)} placeholder="Repita a senha" required />
            </div>
            {feedback && <div className={`${styles.feedback} ${styles.error}`}>{feedback}</div>}
            <button type="submit" className={styles.button} disabled={isLoading}>
              {isLoading ? 'Salvando...' : 'Redefinir senha'}
            </button>
          </form>
          <div className={styles.actions}>
            <button type="button" className={styles.linkButton} onClick={() => goTo('login')}>Voltar para o Login</button>
          </div>
        </div>
      </div>
    );
  }

  // ─── View: Login (padrão) ─────────────────────────────────────────────────
  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h2>Chronos Pomodoro</h2>
        {successMsg && <p style={{ color: '#4ade80', marginBottom: '1rem' }}>{successMsg}</p>}
        <form onSubmit={handleSubmitLogin} className={styles.form}>
          <div className={styles.inputGroup}>
            <label htmlFor="email">E-mail</label>
            <input id="email" type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="seu@email.com" required autoComplete="email" />
          </div>
          <div className={styles.inputGroup}>
            <label htmlFor="password">Senha</label>
            <div style={{ position: 'relative' }}>
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Sua senha"
                required
                autoComplete="current-password"
                style={{ width: '100%', paddingRight: '5rem' }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(v => !v)}
                style={{ position: 'absolute', right: '0.75rem', top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text)', fontSize: '0.85rem' }}
              >
                {showPassword ? 'Ocultar' : 'Mostrar'}
              </button>
            </div>
          </div>
          {feedback && <div className={`${styles.feedback} ${styles.error}`}>{feedback}</div>}
          <button type="submit" className={styles.button} disabled={isLoading}>
            {isLoading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>
        <div className={styles.actions}>
          <button type="button" className={styles.linkButton} onClick={() => goTo('recover')}>Esqueci minha senha</button>
          <button type="button" className={styles.linkButton} onClick={() => goTo('register')}>Criar uma conta</button>
        </div>
      </div>
    </div>
  );
}
