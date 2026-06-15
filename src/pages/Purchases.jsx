import { useState, useEffect } from 'react';
import API from '../api/axios';
import { BookOpen, ShoppingCart } from '@phosphor-icons/react';

export default function Purchases() {
    const [purchases, setPurchases] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => { loadPurchases(); }, []);

    const loadPurchases = async () => {
        try {
            const res = await API.get('/purchases/my');
            setPurchases(res.data);
        } catch (e) {
            setError('Failed to load purchase history. Please try again later.');
        } finally {
            setLoading(false);
        }
    };

    const totalSpent = purchases.reduce((sum, p) => sum + parseFloat(p.total_price || 0), 0);
    const totalBooksPurchased = purchases.reduce((sum, p) => sum + parseInt(p.quantity || 1), 0);

    return (
        <div style={styles.page} className="app-container animate-fade-in">
            <div style={styles.header}>
                <h1 style={styles.title}>Purchase History</h1>
                <p style={styles.subtitle}>Review your orders, pricing details, and receipt history.</p>
            </div>

            {error && <div style={styles.error}>{error}</div>}

            {/* Statistics Cards */}
            {!loading && purchases.length > 0 && (
                <div style={styles.statsRow}>
                    <div style={styles.statCard}>
                        <p style={styles.statLabel}>Books Purchased</p>
                        <p style={styles.statValue}>{totalBooksPurchased}</p>
                    </div>
                    <div style={styles.statCard}>
                        <p style={styles.statLabel}>Total Expended</p>
                        <p style={styles.statValue}>₹{totalSpent.toFixed(2)}</p>
                    </div>
                </div>
            )}

            {/* Purchases List */}
            {loading ? (
                <div style={styles.card}>
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} style={{ ...styles.row, ...(i === 4 ? { borderBottom: 'none' } : {}) }}>
                            <div style={styles.rowLeft}>
                                <div className="skeleton" style={{ width: '42px', height: '42px', borderRadius: '10px', flexShrink: 0 }}></div>
                                <div>
                                    <div className="skeleton" style={{ width: '150px', height: '14px', marginBottom: '6px', display: 'block' }}></div>
                                    <div className="skeleton" style={{ width: '220px', height: '12px', marginBottom: '6px', display: 'block' }}></div>
                                    <div className="skeleton" style={{ width: '100px', height: '10px', display: 'block' }}></div>
                                </div>
                            </div>
                            <div style={styles.rowRight}>
                                <div className="skeleton" style={{ width: '60px', height: '18px', marginBottom: '6px', display: 'block' }}></div>
                                <div className="skeleton" style={{ width: '45px', height: '10px', display: 'block' }}></div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : purchases.length === 0 ? (
                <div style={styles.centerBox}>
                    <ShoppingCart size={40} style={{ color: '#94a3b8', marginBottom: '8px' }} />
                    <p style={styles.emptyText}>You haven't purchased any books yet. Explore the catalog to make purchases.</p>
                </div>
            ) : (
                <div style={styles.card}>
                    {purchases.map((p, i) => (
                        <div key={p.id} style={{ ...styles.row, ...(i === purchases.length - 1 ? { borderBottom: 'none' } : {}) }}>
                            <div style={styles.rowLeft}>
                                <div style={styles.iconWrapper}>
                                    <BookOpen size={20} style={{ color: '#4f46e5' }} />
                                </div>
                                <div>
                                    <p style={styles.bookName}>{p.book_name}</p>
                                    <p style={styles.bookMeta}>by {p.author_name} • Quantity: {p.quantity}</p>
                                    <p style={styles.bookDate}>
                                        Ordered on {new Date(p.purchased_at).toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
                                    </p>
                                </div>
                            </div>
                            <div style={styles.rowRight}>
                                <p style={styles.price}>₹{parseFloat(p.total_price).toFixed(2)}</p>
                                <p style={styles.perBook}>₹{parseFloat(p.price).toFixed(2)} each</p>
                            </div>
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
    error: {
        background: '#fee2e2',
        color: '#ef4444',
        border: '1px solid #fecaca',
        borderRadius: '10px',
        padding: '12px 16px',
        fontSize: '14px',
        marginBottom: '1.5rem',
        textAlign: 'left',
    },
    statsRow: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '1rem',
        marginBottom: '2rem',
    },
    statCard: {
        background: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: '14px',
        padding: '1.25rem 1.5rem',
        boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
        textAlign: 'left',
    },
    statLabel: {
        fontSize: '12px',
        fontWeight: '500',
        color: '#64748b',
        textTransform: 'uppercase',
        letterSpacing: '0.5px',
        marginBottom: '4px',
    },
    statValue: {
        fontSize: '28px',
        fontWeight: '800',
        color: '#4f46e5',
        margin: 0,
    },
    card: {
        background: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: '16px',
        overflow: 'hidden',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.05)',
    },
    row: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '1.25rem 1.5rem',
        borderBottom: '1px solid #f1f5f9',
    },
    rowLeft: {
        display: 'flex',
        gap: '14px',
        alignItems: 'center',
        textAlign: 'left',
    },
    iconWrapper: {
        width: '42px',
        height: '42px',
        borderRadius: '10px',
        background: '#e0e7ff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '20px',
        flexShrink: 0,
    },
    bookName: {
        fontSize: '15px',
        fontWeight: '700',
        color: '#0f172a',
        margin: '0 0 2px',
    },
    bookMeta: {
        fontSize: '13px',
        color: '#475569',
        margin: '0 0 3px',
    },
    bookDate: {
        fontSize: '11px',
        color: '#94a3b8',
        margin: 0,
    },
    rowRight: {
        textAlign: 'right',
        flexShrink: 0,
    },
    price: {
        fontSize: '18px',
        fontWeight: '800',
        color: '#4f46e5',
        margin: '0 0 2px',
    },
    perBook: {
        fontSize: '11px',
        color: '#94a3b8',
        margin: 0,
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
        maxWidth: '320px',
        margin: '0 auto',
        lineHeight: '1.5',
    },
};