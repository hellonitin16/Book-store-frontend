import { useState, useEffect } from 'react';
import API from '../api/axios';
import { BookOpen, Users } from '@phosphor-icons/react';

export default function Authors() {
    const [authors, setAuthors] = useState([]);
    const [alert, setAlert] = useState({ msg: '', type: '' });
    const [loading, setLoading] = useState(true);

    useEffect(() => { loadAuthors(); }, []);

    const showAlert = (msg, type = 'error') => {
        setAlert({ msg, type });
        setTimeout(() => setAlert({ msg: '', type: '' }), 4000);
    };

    const loadAuthors = async () => {
        try {
            const res = await API.get('/authors');
            setAuthors(res.data);
        } catch (e) { 
            showAlert('Failed to load authors list. Please try again.'); 
        } finally { 
            setLoading(false); 
        }
    };

    return (
        <div style={styles.page} className="app-container animate-fade-in">
            <div style={styles.header}>
                <div>
                    <h1 style={styles.title}>Authors Catalog</h1>
                    <p style={styles.subtitle}>Explore writers registered in the system and their published catalog size.</p>
                </div>
            </div>

            {alert.msg && (
                <div style={alert.type === 'success' ? styles.alertSuccess : styles.alertError}>
                    {alert.msg}
                </div>
            )}

            {loading ? (
                <div style={styles.grid}>
                    {[1, 2, 3, 4, 5, 6].map(i => (
                        <div key={i} style={styles.card}>
                            <div className="skeleton" style={{ width: '46px', height: '46px', borderRadius: '50%', flexShrink: 0 }}></div>
                            <div style={styles.cardDetails}>
                                <div className="skeleton" style={{ width: '120px', height: '14px', marginBottom: '8px', display: 'block' }}></div>
                                <div className="skeleton" style={{ width: '90px', height: '12px', display: 'block' }}></div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : authors.length === 0 ? (
                <div style={styles.centerBox}>
                    <Users size={40} style={{ color: '#94a3b8', marginBottom: '8px' }} />
                    <p style={styles.emptyText}>No authors found in the system catalog.</p>
                </div>
            ) : (
                <div style={styles.grid}>
                    {authors.map(author => (
                        <div key={author.id} style={styles.card}>
                            <div style={styles.avatar}>{author.name?.charAt(0).toUpperCase()}</div>
                            <div style={styles.cardDetails}>
                                <h3 style={styles.authorName}>{author.name}</h3>
                                <p style={styles.bookCount}>
                                    <BookOpen size={16} style={{ display: 'inline-block', verticalAlign: '-3px', marginRight: '4px', color: '#4f46e5' }} />
                                    {author.total_books || 0} books published
                                </p>
                            </div>
                            <div style={styles.badge}>#{author.id}</div>
                        </div>
                    ))}
                </div>
            )}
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
    },
    title: {
        fontSize: '28px',
        fontWeight: '800',
        color: '#0f172a',
        letterSpacing: '-0.75px',
        textAlign: 'left',
        margin: 0,
    },
    subtitle: {
        fontSize: '15px',
        color: '#64748b',
        textAlign: 'left',
        marginTop: '4px',
    },
    alertError: {
        background: '#fee2e2',
        color: '#ef4444',
        border: '1px solid #fecaca',
        borderRadius: '10px',
        padding: '12px 16px',
        fontSize: '14px',
        marginBottom: '1.5rem',
        textAlign: 'left',
    },
    alertSuccess: {
        background: '#d1fae5',
        color: '#10b981',
        border: '1px solid #a7f3d0',
        borderRadius: '10px',
        padding: '12px 16px',
        fontSize: '14px',
        marginBottom: '1.5rem',
        textAlign: 'left',
    },
    grid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(285px, 1fr))',
        gap: '1.25rem',
    },
    card: {
        background: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: '14px',
        padding: '1.25rem 1.5rem',
        display: 'flex',
        alignItems: 'center',
        gap: '16px',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.02)',
        position: 'relative',
        textAlign: 'left',
    },
    avatar: {
        width: '46px',
        height: '46px',
        borderRadius: '50%',
        background: '#e0e7ff',
        color: '#4f46e5',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '20px',
        fontWeight: '700',
        flexShrink: 0,
    },
    cardDetails: {
        flex: 1,
    },
    authorName: {
        fontSize: '15px',
        fontWeight: '700',
        color: '#0f172a',
        margin: '0 0 2px',
    },
    bookCount: {
        fontSize: '13px',
        color: '#64748b',
        margin: 0,
    },
    badge: {
        fontSize: '10px',
        fontWeight: '600',
        color: '#94a3b8',
        background: '#f1f5f9',
        padding: '2px 6px',
        borderRadius: '4px',
        position: 'absolute',
        top: '12px',
        right: '12px',
    },
    centerBox: {
        textAlign: 'center',
        padding: '4rem 2rem',
        background: '#ffffff',
        border: '1px dashed #cbd5e1',
        borderRadius: '16px',
    },
    emptyText: {
        fontSize: '14px',
        color: '#64748b',
    },
};