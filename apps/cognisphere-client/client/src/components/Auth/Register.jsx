import React, { useMemo, useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowRight, BrainCircuit, Eye, EyeOff, LockKeyhole, Mail, UserRound, Sparkles, Target, ShieldCheck, LoaderCircle } from 'lucide-react';
import api from '../../services/api';
import { AuthContext } from '../../context/AuthContext';

export const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const strength = useMemo(() => {
    let score = 0;
    if (password.length >= 8) score += 1;
    if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
    if (/\d/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;
    return score;
  }, [password]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (name.trim().length < 2) return setError('Please enter your full name.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError('Please enter a valid email address.');
    if (password.length < 8) return setError('Use a password with at least 8 characters.');
    if (password !== confirmPassword) return setError('Your passwords do not match.');
    if (!accepted) return setError('Please confirm the acknowledgement to continue.');

    setSubmitting(true);
    try {
      const res = await api.post('/auth/register', { name: name.trim(), email: email.trim().toLowerCase(), password });
      localStorage.setItem('token', res.data.token);
      const userRes = await api.get('/auth/me');
      login(userRes.data, res.data.token);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'We could not create your account. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-orb auth-orb-one" />
      <div className="auth-orb auth-orb-two" />
      <section className="auth-layout" aria-label="Create a Cognisphere account">
        <aside className="auth-story">
          <div className="auth-brand"><span className="auth-brand-icon"><BrainCircuit size={23} /></span> Cognisphere</div>
          <div className="auth-story-copy">
            <span className="auth-eyebrow">Start with curiosity</span>
            <h1>Make every<br /><span className="text-violet-300">study session count.</span></h1>
            <p>Build a clearer picture of how you learn and turn your effort into meaningful progress.</p>
            <div className="auth-feature-list">
              <div className="auth-feature"><span className="auth-feature-dot"><Sparkles size={14} /></span> Adaptive practice and learning paths</div>
              <div className="auth-feature"><span className="auth-feature-dot"><Target size={14} /></span> Progress insights that make sense</div>
              <div className="auth-feature"><span className="auth-feature-dot"><ShieldCheck size={14} /></span> A personal space for your growth</div>
            </div>
          </div>
          <span className="text-xs text-violet-200/60">Your next chapter starts here.</span>
        </aside>

        <div className="auth-form-panel">
          <header className="auth-form-heading">
            <span className="auth-eyebrow">Create your account</span>
            <h2>Join Cognisphere</h2>
            <p>Set up your profile and get started in a few steps.</p>
          </header>
          <form onSubmit={handleSubmit} noValidate>
            {error && <div className="auth-error" role="alert">{error}</div>}
            <div className="auth-field">
              <label htmlFor="register-name">Full name</label>
              <div className="auth-input-wrap"><UserRound aria-hidden="true" /><input id="register-name" className="auth-input" type="text" autoComplete="name" placeholder="Your name" value={name} onChange={(event) => setName(event.target.value)} required /></div>
            </div>
            <div className="auth-field">
              <label htmlFor="register-email">Email address</label>
              <div className="auth-input-wrap"><Mail aria-hidden="true" /><input id="register-email" className="auth-input" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} required /></div>
            </div>
            <div className="auth-field">
              <label htmlFor="register-password">Password</label>
              <div className="auth-input-wrap"><LockKeyhole aria-hidden="true" /><input id="register-password" className="auth-input" type={showPassword ? 'text' : 'password'} autoComplete="new-password" placeholder="At least 8 characters" value={password} onChange={(event) => setPassword(event.target.value)} required minLength={8} /><button className="auth-toggle" type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>
              <div className="auth-strength" aria-label={`Password strength ${strength} out of 4`}>{[1, 2, 3, 4].map((part) => <span key={part} className={part <= strength ? 'filled' : ''} />)}</div>
              <p className="auth-hint">Use 8+ characters, uppercase and lowercase letters, a number and a symbol for a stronger password.</p>
            </div>
            <div className="auth-field">
              <label htmlFor="register-confirm">Confirm password</label>
              <div className="auth-input-wrap"><LockKeyhole aria-hidden="true" /><input id="register-confirm" className="auth-input" type={showConfirm ? 'text' : 'password'} autoComplete="new-password" placeholder="Re-enter your password" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} required /><button className="auth-toggle" type="button" onClick={() => setShowConfirm((visible) => !visible)} aria-label={showConfirm ? 'Hide confirmation password' : 'Show confirmation password'}>{showConfirm ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>
            </div>
            <label className="auth-check-row"><input type="checkbox" checked={accepted} onChange={(event) => setAccepted(event.target.checked)} /><span>I agree to use Cognisphere responsibly and understand that my learning activity is used to generate my learning insights.</span></label>
            <button className="auth-submit" type="submit" disabled={submitting || !name.trim() || !email.trim() || !password || !confirmPassword || !accepted}>
              {submitting ? <><LoaderCircle size={17} className="animate-spin" /> Creating account…</> : <>Create account <ArrowRight size={17} /></>}
            </button>
          </form>
          <p className="auth-footer">Already have an account? <Link to="/login">Sign in instead</Link></p>
        </div>
      </section>
    </main>
  );
};
