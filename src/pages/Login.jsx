import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { User, Feather, EnvelopeSimple, Lock, ArrowRight, SignIn, UserPlus } from '@phosphor-icons/react';

export default function Login() {
    const navigate = useNavigate();
    const [role, setRole] = useState('user'); // 'user' or 'author'
    const [form, setForm] = useState({ email: '', password: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);

        // add user selected role in form
        try {
            const res = await API.post('/auth/login', {
                email: form.email,
                password: form.password,
                role
            });
            localStorage.setItem('token', res.data.token);
            navigate('/books');
        } catch (err) {
            setError(err.response?.data?.message || 'Login failed. Please check your credentials.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-split-container">
            {/* Left Hero Panel (Visual Web Content) */}
            <div className="auth-hero-panel">
                <div className="auth-hero-content animate-fade-in">
                    <h2 className="auth-hero-heading">Welcome to the Gateway of Literature</h2>
                    <blockquote className="auth-hero-quote">
                        "A room without books is like a body without a soul."
                    </blockquote>
                    <p className="auth-hero-author">Marcus Tullius Cicero</p>
                </div>
            </div>

            {/* Right Form Panel */}
            <div className="auth-form-panel">
                <div className="auth-card animate-fade-in">
                    <h1 className="auth-logo-text">BookStore</h1>

                    <p className="auth-section-title">I AM JOINING AS A...</p>
                    <div className="auth-pill-toggle">
                        <button
                            type="button"
                            className={`auth-pill ${role === 'user' ? 'active' : ''}`}
                            onClick={() => setRole('user')}
                        >
                            <User size={16} weight={role === 'user' ? 'bold' : 'regular'} />
                            User
                        </button>
                        <button
                            type="button"
                            className={`auth-pill ${role === 'author' ? 'active' : ''}`}
                            onClick={() => setRole('author')}
                        >
                            <Feather size={16} weight={role === 'author' ? 'bold' : 'regular'} />
                            Author
                        </button>
                    </div>

                    <div className="auth-tabs">
                        <button type="button" className="auth-tab active">
                            <SignIn size={18} weight="bold" />
                            Sign In
                        </button>
                        <button type="button" className="auth-tab" onClick={() => navigate('/register')}>
                            <UserPlus size={18} />
                            Create Account
                        </button>
                    </div>

                    {error && <div className="auth-alert-error">{error}</div>}

                    <form onSubmit={handleSubmit}>
                        <div className="auth-group">
                            <label className="auth-label">Email Address</label>
                            <div className="auth-input-wrapper">
                                <span className="auth-input-icon">
                                    <EnvelopeSimple size={18} />
                                </span>
                                <input
                                    className="auth-input auth-input-with-icon"
                                    name="email"
                                    type="email"
                                    placeholder="name@literary.com"
                                    value={form.email}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>
                        <div className="auth-group">
                            <label className="auth-label">Password</label>
                            <div className="auth-input-wrapper">
                                <span className="auth-input-icon">
                                    <Lock size={18} />
                                </span>
                                <input
                                    className="auth-input auth-input-with-icon"
                                    name="password"
                                    type="password"
                                    placeholder="••••••••"
                                    value={form.password}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>

                        <div className="auth-options" style={{ justifyContent: 'flex-end' }}>
                            <span className="auth-forgot-link">Forgot Password?</span>
                        </div>

                        <button className="auth-btn-primary" type="submit" disabled={loading}>
                            {loading ? 'Entering...' : 'ENTER THE LIBRARY'}
                            <ArrowRight size={18} weight="bold" />
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}