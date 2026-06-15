import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { User, Envelope, Shield, Books, CreditCard, ArrowRight, BookOpen } from '@phosphor-icons/react';

export default function Profile() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [stats, setStats] = useState({ count: 0, sum: 0 });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
            return;
        }

        try {
            const base64Url = token.split('.')[1];
            const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
            const jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function (c) {
                return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
            }).join(''));
            const decodedUser = JSON.parse(jsonPayload);
            setUser(decodedUser);
            loadRoleStats(decodedUser);
        } catch (e) {
            console.error('Failed to parse token:', e);
            navigate('/login');
        }
    }, []);

    const loadRoleStats = async (currentUser) => {
        try {
            if (currentUser.role === 'user') {
                const res = await API.get('/purchases/my');
                const totalQuantity = res.data.reduce((sum, p) => sum + parseInt(p.quantity || 1), 0);
                const totalSpent = res.data.reduce((sum, p) => sum + parseFloat(p.total_price || 0), 0);
                setStats({ count: totalQuantity, sum: totalSpent });
            } else if (currentUser.role === 'author') {
                const res = await API.get('/books');
                const authorBooks = res.data.filter(b => b.author_id === currentUser.id);
                const avgPrice = authorBooks.length > 0 
                    ? authorBooks.reduce((sum, b) => sum + parseFloat(b.price || 0), 0) / authorBooks.length 
                    : 0;
                setStats({ count: authorBooks.length, sum: avgPrice });
            }
        } catch (err) {
            console.error('Failed to fetch statistics:', err);
        } finally {
            setLoading(false);
        }
    };

    if (!user) return null;

    const initial = user.name ? user.name.charAt(0).toUpperCase() : 'U';

    return (
        <div style={styles.page} className="app-container animate-fade-in">
            <div style={styles.header}>
                <h1 style={styles.title}>My Account Profile</h1>
                <p style={styles.subtitle}>Manage your credentials and view your book marketplace involvement.</p>
            </div>

            <div style={styles.profileLayout}>
                {/* Profile Card left */}
                <div style={styles.infoCard}>
                    <div style={styles.avatarContainer}>
                        <div style={styles.avatar}>{initial}</div>
                    </div>
                    <h2 style={styles.userName}>{user.name}</h2>
                    <span style={{ 
                        ...styles.roleBadge, 
                        backgroundColor: user.role === 'author' ? '#e0e7ff' : '#d1fae5',
                        color: user.role === 'author' ? '#4f46e5' : '#059669'
                    }}>
                        {user.role === 'author' ? 'Published Author' : 'Reader / Enthusiast'}
                    </span>

                    <div style={styles.detailsList}>
                        <div style={styles.detailItem}>
                            <User size={18} style={styles.icon} />
                            <div>
                                <p style={styles.detailLabel}>Full Name</p>
                                <p style={styles.detailValue}>{user.name}</p>
                            </div>
                        </div>
                        <div style={styles.detailItem}>
                            <Envelope size={18} style={styles.icon} />
                            <div>
                                <p style={styles.detailLabel}>Email Address</p>
                                <p style={styles.detailValue}>{user.email}</p>
                            </div>
                        </div>
                        <div style={styles.detailItem}>
                            <Shield size={18} style={styles.icon} />
                            <div>
                                <p style={styles.detailLabel}>Account Role</p>
                                <p style={styles.detailValue} className="capitalize">{user.role}</p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Info and statistics section right */}
                <div style={styles.statsPanel}>
                    <h3 style={styles.panelTitle}>Platform Statistics</h3>
                    
                    {loading ? (
                        <div style={styles.statsGrid}>
                            <div style={styles.statBox}>
                                <div className="skeleton" style={{ width: '24px', height: '24px', marginBottom: '8px', display: 'block' }}></div>
                                <div className="skeleton" style={{ width: '120px', height: '12px', marginBottom: '8px', display: 'block' }}></div>
                                <div className="skeleton" style={{ width: '60px', height: '24px', display: 'block' }}></div>
                            </div>
                            <div style={styles.statBox}>
                                <div className="skeleton" style={{ width: '24px', height: '24px', marginBottom: '8px', display: 'block' }}></div>
                                <div className="skeleton" style={{ width: '100px', height: '12px', marginBottom: '8px', display: 'block' }}></div>
                                <div className="skeleton" style={{ width: '80px', height: '24px', display: 'block' }}></div>
                            </div>
                            <div style={{ ...styles.actionBox, gridColumn: 'span 2', cursor: 'default' }}>
                                <div style={{ width: '100%' }}>
                                    <div className="skeleton" style={{ width: '160px', height: '14px', marginBottom: '6px', display: 'block' }}></div>
                                    <div className="skeleton" style={{ width: '90%', height: '12px', display: 'block' }}></div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div style={styles.statsGrid}>
                            {user.role === 'user' ? (
                                <>
                                    <div style={styles.statBox}>
                                        <BookOpen size={24} style={styles.statIcon} />
                                        <p style={styles.statBoxLabel}>Total Books Purchased</p>
                                        <p style={styles.statBoxValue}>{stats.count}</p>
                                    </div>
                                    <div style={styles.statBox}>
                                        <CreditCard size={24} style={styles.statIcon} />
                                        <p style={styles.statBoxLabel}>Total Amount Spent</p>
                                        <p style={styles.statBoxValue}>₹{stats.sum.toFixed(2)}</p>
                                    </div>
                                    <div style={{ ...styles.actionBox, gridColumn: 'span 2' }} onClick={() => navigate('/purchases')}>
                                        <div>
                                            <h4 style={styles.actionTitle}>Review Receipt History</h4>
                                            <p style={styles.actionDesc}>Check purchase timestamps, detailed invoicing, and digital invoices.</p>
                                        </div>
                                        <ArrowRight size={20} style={styles.actionArrow} />
                                    </div>
                                </>
                            ) : (
                                <>
                                    <div style={styles.statBox}>
                                        <Books size={24} style={styles.statIcon} />
                                        <p style={styles.statBoxLabel}>Total Books Published</p>
                                        <p style={styles.statBoxValue}>{stats.count}</p>
                                    </div>
                                    <div style={styles.statBox}>
                                        <CreditCard size={24} style={styles.statIcon} />
                                        <p style={styles.statBoxLabel}>Average Book Pricing</p>
                                        <p style={styles.statBoxValue}>₹{stats.sum.toFixed(2)}</p>
                                    </div>
                                    <div style={{ ...styles.actionBox, gridColumn: 'span 2' }} onClick={() => navigate('/books')}>
                                        <div>
                                            <h4 style={styles.actionTitle}>Manage Your Catalog</h4>
                                            <p style={styles.actionDesc}>Modify prices, change book metadata, or publish new books.</p>
                                        </div>
                                        <ArrowRight size={20} style={styles.actionArrow} />
                                    </div>
                                </>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

const styles = {
    page: {
        paddingTop: '2.5rem',
        paddingBottom: '4rem',
    },
    header: {
        marginBottom: '2rem',
        textAlign: 'left',
    },
    title: {
        fontSize: '28px',
        fontWeight: '700',
        color: '#030056',
        fontFamily: 'Lora, Georgia, serif',
        margin: 0,
    },
    subtitle: {
        fontSize: '15px',
        color: '#64748b',
        marginTop: '4px',
    },
    profileLayout: {
        display: 'flex',
        gap: '2.5rem',
        flexWrap: 'wrap',
        alignItems: 'flex-start',
    },
    infoCard: {
        flex: 1,
        minWidth: '300px',
        background: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: '16px',
        padding: '2.5rem 2rem',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.02)',
        textAlign: 'center',
    },
    avatarContainer: {
        display: 'flex',
        justifyContent: 'center',
        marginBottom: '1rem',
    },
    avatar: {
        width: '80px',
        height: '80px',
        borderRadius: '50%',
        background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
        color: '#ffffff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '32px',
        fontWeight: '700',
        boxShadow: '0 8px 16px rgba(79, 70, 229, 0.2)',
    },
    userName: {
        fontSize: '20px',
        fontWeight: '700',
        color: '#0f172a',
        margin: '0 0 8px',
    },
    roleBadge: {
        display: 'inline-block',
        padding: '4px 12px',
        borderRadius: '20px',
        fontSize: '12px',
        fontWeight: '700',
        marginBottom: '2rem',
        textTransform: 'uppercase',
        letterSpacing: '0.5px',
    },
    detailsList: {
        display: 'flex',
        flexDirection: 'column',
        gap: '1.25rem',
        textAlign: 'left',
        borderTop: '1px solid #f1f5f9',
        paddingTop: '1.5rem',
    },
    detailItem: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
    },
    icon: {
        color: '#64748b',
        flexShrink: 0,
    },
    detailLabel: {
        fontSize: '11px',
        fontWeight: '600',
        color: '#94a3b8',
        margin: 0,
        textTransform: 'uppercase',
    },
    detailValue: {
        fontSize: '14px',
        fontWeight: '600',
        color: '#334155',
        margin: 0,
    },
    statsPanel: {
        flex: 1.8,
        minWidth: '320px',
        background: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: '16px',
        padding: '2.5rem 2rem',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.02)',
        textAlign: 'left',
    },
    panelTitle: {
        fontSize: '18px',
        fontWeight: '700',
        color: '#030056',
        fontFamily: 'Lora, Georgia, serif',
        marginBottom: '1.5rem',
        borderBottom: '1px solid #f1f5f9',
        paddingBottom: '0.75rem',
    },
    loadingText: {
        fontSize: '14px',
        color: '#64748b',
    },
    statsGrid: {
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '1.25rem',
    },
    statBox: {
        background: '#f8fafc',
        border: '1px solid #e2e8f0',
        borderRadius: '12px',
        padding: '1.5rem',
    },
    statIcon: {
        color: '#4f46e5',
        marginBottom: '8px',
    },
    statBoxLabel: {
        fontSize: '13px',
        color: '#64748b',
        marginBottom: '4px',
        fontWeight: '500',
    },
    statBoxValue: {
        fontSize: '24px',
        fontWeight: '800',
        color: '#0f172a',
        margin: 0,
    },
    actionBox: {
        background: '#f1f5f9',
        border: '1px solid #e2e8f0',
        borderRadius: '12px',
        padding: '1.25rem 1.5rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
    },
    actionTitle: {
        fontSize: '14px',
        fontWeight: '700',
        color: '#0f172a',
        margin: '0 0 2px',
    },
    actionDesc: {
        fontSize: '12px',
        color: '#64748b',
        margin: 0,
    },
    actionArrow: {
        color: '#4f46e5',
        transition: 'transform 0.2s',
    },
};
