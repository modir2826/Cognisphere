import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowRight, BrainCircuit, Eye, EyeOff, LockKeyhole, Mail, ShieldCheck, Sparkles, Target, LoaderCircle } from 'lucide-react';
import api from '../../services/api';
import { AuthContext } from '../../context/AuthContext';

export const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await api.post('/auth/login', {
        email: email.trim().toLowerCase(),
        password
      });
      login(res.data.user, res.data.token);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'We could not sign you in. Please check your details and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-orb auth-orb-one" />
      <div className="auth-orb auth-orb-two" />
      <section className="auth-layout" aria-label="Sign in to Cognisphere">
        <aside className="auth-story">
          <div className="auth-brand"><span className="auth-brand-icon"><BrainCircuit size={23} /></span> Cognisphere</div>
          <div className="auth-story-copy">
            <span className="auth-eyebrow">Your learning, understood</span>
            <h1>Learn smarter.<br /><span className="text-violet-300">Think deeper.</span></h1>
            <p>A learning space that adapts to the way you think, helping you build confidence and master every concept.</p>
            <div className="auth-feature-list">
              <div className="auth-feature"><span className="auth-feature-dot"><Sparkles size={14} /></span> Personalized learning recommendations</div>
              <div className="auth-feature"><span className="auth-feature-dot"><Target size={14} /></span> Understand strengths and knowledge gaps</div>
              <div className="auth-feature"><span className="auth-feature-dot"><ShieldCheck size={14} /></span> Your progress, all in one place</div>
            </div>
          </div>
          <span className="text-xs text-violet-200/60">A more thoughtful way to learn.</span>
        </aside>

        <div className="auth-form-panel">
          <header className="auth-form-heading">
            <span className="auth-eyebrow">Welcome back</span>
            <h2>Sign in to your space</h2>
            <p>Continue your learning journey right where you left off.</p>
          </header>
          <form onSubmit={handleSubmit} noValidate>
            {error && <div className="auth-error" role="alert">{error}</div>}
            <div className="auth-field">
              <label htmlFor="login-email">Email address</label>
              <div className="auth-input-wrap"><Mail aria-hidden="true" /><input id="login-email" className="auth-input" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(event) => setEmail(event.target.value)} required /></div>
            </div>
            <div className="auth-field">
              <label htmlFor="login-password">Password</label>
              <div className="auth-input-wrap"><LockKeyhole aria-hidden="true" /><input id="login-password" className="auth-input" type={showPassword ? 'text' : 'password'} autoComplete="current-password" placeholder="Enter your password" value={password} onChange={(event) => setPassword(event.target.value)} required minLength={6} /><button className="auth-toggle" type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>
            </div>
            <button className="auth-submit" type="submit" disabled={submitting || !email.trim() || !password}>
              {submitting ? <><LoaderCircle size={17} className="animate-spin" /> Signing in…</> : <>Sign in <ArrowRight size={17} /></>}
            </button>
          </form>
          <p className="auth-footer">New to Cognisphere? <Link to="/register">Create your account</Link></p>
        </div>
      </section>
    </main>
  );
};
