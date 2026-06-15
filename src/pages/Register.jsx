import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { User, Feather, EnvelopeSimple, Lock, ArrowRight, SignIn, UserPlus } from '@phosphor-icons/react';

export default function Register() {
    const navigate = useNavigate();
    const [role, setRole] = useState('user'); // 'user' (Reader) or 'author'
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');
    const [penName, setPenName] = useState('');
    const [password, setPassword] = useState('');

    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);
        try {
            // Combine fields to form name payload for backend API
            const name = (role === 'author' && penName.trim())
                ? penName.trim()
                : `${firstName.trim()} ${lastName.trim()}`;

            await API.post('/auth/register', {
                name,
                email,
                password,
                role
            });
            setSuccess('Account successfully created! Redirecting to login...');
            setTimeout(() => navigate('/login'), 1500);
        } catch (err) {
            setError(err.response?.data?.message || 'Registration failed. Please check inputs.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-split-container">
            {/* Left Hero Panel (Visual Web Content) */}
            <div className="auth-hero-panel">
                <div className="auth-hero-content animate-fade-in">
                    <h2 className="auth-hero-heading">Join the Global Literary Circle</h2>
                    <blockquote className="auth-hero-quote">
                        "There is no friend as loyal as a book."
                    </blockquote>
                    <p className="auth-hero-author">Ernest Hemingway</p>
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
                        <button type="button" className="auth-tab" onClick={() => navigate('/login')}>
                            <SignIn size={18} />
                            Sign In
                        </button>
                        <button type="button" className="auth-tab active">
                            <UserPlus size={18} weight="bold" />
                            Create Account
                        </button>
                    </div>

                    {error && <div className="auth-alert-error">{error}</div>}
                    {success && <div className="auth-alert-success">{success}</div>}

                    <form onSubmit={handleSubmit}>
                        <div className="auth-row-2col">
                            <div className="auth-group">
                                <label className="auth-label">First Name</label>
                                <div className="auth-input-wrapper">
                                    <span className="auth-input-icon">
                                        <User size={18} />
                                    </span>
                                    <input
                                        className="auth-input auth-input-with-icon"
                                        name="firstName"
                                        placeholder="Jane"
                                        value={firstName}
                                        onChange={(e) => setFirstName(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>
                            <div className="auth-group">
                                <label className="auth-label">Last Name</label>
                                <div className="auth-input-wrapper">
                                    <span className="auth-input-icon">
                                        <User size={18} />
                                    </span>
                                    <input
                                        className="auth-input auth-input-with-icon"
                                        name="lastName"
                                        placeholder="Austen"
                                        value={lastName}
                                        onChange={(e) => setLastName(e.target.value)}
                                        required
                                    />
                                </div>
                            </div>
                        </div>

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
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        {role === 'author' && (
                            <div className="auth-group animate-fade-in">
                                <label className="auth-label">Pen Name (Optional)</label>
                                <div className="auth-input-wrapper">
                                    <span className="auth-input-icon">
                                        <Feather size={18} />
                                    </span>
                                    <input
                                        className="auth-input auth-input-with-icon"
                                        name="penName"
                                        placeholder="J.K. Rowling"
                                        value={penName}
                                        onChange={(e) => setPenName(e.target.value)}
                                    />
                                </div>
                            </div>
                        )}

                        <div className="auth-group">
                            <label className="auth-label">Create Password</label>
                            <div className="auth-input-wrapper">
                                <span className="auth-input-icon">
                                    <Lock size={18} />
                                </span>
                                <input
                                    className="auth-input auth-input-with-icon"
                                    name="password"
                                    type="password"
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        {role === 'author' && (
                            <p className="auth-terms animate-fade-in">
                                By joining as an Author, you agree to our Creative Publishing Terms & Royalty Agreements.
                            </p>
                        )}

                        <button className="auth-btn-primary" type="submit" disabled={loading}>
                            {loading ? 'Creating...' : 'BEGIN MY JOURNEY'}
                            <ArrowRight size={18} weight="bold" />
                        </button>
                    </form>
                </div>
            </div>
        </div>
    );
}