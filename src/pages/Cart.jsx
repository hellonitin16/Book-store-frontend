import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { BookOpen, Trash, Plus, Minus, ShoppingCart, ArrowRight, Receipt } from '@phosphor-icons/react';

export default function Cart() {
    const navigate = useNavigate();
    const [cart, setCart] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        loadCart();
    }, []);

    const loadCart = () => {
        try {
            const items = JSON.parse(localStorage.getItem('cart') || '[]');
            setCart(items);
        } catch (e) {
            console.error('Failed to load cart from localStorage', e);
        }
    };

    const updateCart = (newCart) => {
        setCart(newCart);
        localStorage.setItem('cart', JSON.stringify(newCart));
        window.dispatchEvent(new Event('cartUpdated'));
    };

    const handleQuantityChange = (bookId, delta) => {
        const newCart = cart.map(item => {
            if (item.id === bookId) {
                const newQty = item.quantity + delta;
                return { ...item, quantity: newQty > 0 ? newQty : 1 };
            }
            return item;
        });
        updateCart(newCart);
    };

    const handleRemove = (bookId) => {
        const newCart = cart.filter(item => item.id !== bookId);
        updateCart(newCart);
    };

    const handleCheckout = async () => {
        if (cart.length === 0) return;
        setLoading(true);
        setError('');
        setSuccess('');

        try {
            // Process purchase requests sequentially to keep database transaction state clean
            for (const item of cart) {
                await API.post('/purchases', {
                    book_id: item.id,
                    quantity: item.quantity
                });
            }

            setSuccess('Purchase successful! Redirecting to your receipts...');
            // Clear cart
            updateCart([]);

            setTimeout(() => {
                navigate('/purchases');
            }, 1500);

        } catch (err) {
            setError(err.response?.data?.message || 'Checkout failed. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const subtotal = cart.reduce((sum, item) => sum + parseFloat(item.price || 0) * item.quantity, 0);

    return (
        <div style={styles.page} className="app-container animate-fade-in">
            <div style={styles.header}>
                <h1 style={styles.title}>My Shopping Cart</h1>
                <p style={styles.subtitle}>Manage your selected books and complete your purchase securely.</p>
            </div>

            {error && <div style={styles.alertError}>{error}</div>}
            {success && <div style={styles.alertSuccess}>{success}</div>}

            {cart.length === 0 ? (
                <div style={styles.centerBox}>
                    <ShoppingCart size={48} style={{ color: '#94a3b8', marginBottom: '12px' }} />
                    <h3 style={styles.emptyTitle}>Your Cart is Empty</h3>
                    <p style={styles.emptyText}>Explore our vast bookstore catalog to find your next great read.</p>
                    <button style={styles.btnBrowse} onClick={() => navigate('/books')}>
                        Browse Catalog
                    </button>
                </div>
            ) : (
                <div style={styles.layout}>
                    {/* Cart Items List */}
                    <div style={styles.cartList}>
                        {cart.map(item => (
                            <div key={item.id} style={styles.cartItem}>
                                <div style={styles.coverWrapper}>
                                    {item.photo_url ? (
                                        <img src={item.photo_url} alt={item.book_name} style={styles.coverImage} />
                                    ) : (
                                        <div style={styles.coverFallback}>
                                            <BookOpen size={24} color="#ffffff" />
                                        </div>
                                    )}
                                </div>
                                <div style={styles.itemDetails}>
                                    <h3 style={styles.itemName}>{item.book_name}</h3>
                                    <p style={styles.itemAuthor}>by {item.author_name || 'Anonymous'}</p>
                                    <p style={styles.itemPrice}>₹{parseFloat(item.price || 0).toFixed(2)} each</p>
                                </div>
                                <div style={styles.quantityControls}>
                                    <button 
                                        style={styles.qtyBtn} 
                                        onClick={() => handleQuantityChange(item.id, -1)}
                                        disabled={item.quantity <= 1}
                                    >
                                        <Minus size={12} weight="bold" />
                                    </button>
                                    <span style={styles.qtyVal}>{item.quantity}</span>
                                    <button 
                                        style={styles.qtyBtn} 
                                        onClick={() => handleQuantityChange(item.id, 1)}
                                    >
                                        <Plus size={12} weight="bold" />
                                    </button>
                                </div>
                                <div style={styles.priceColumn}>
                                    <p style={styles.itemTotal}>₹{(parseFloat(item.price || 0) * item.quantity).toFixed(2)}</p>
                                </div>
                                <button style={styles.btnRemove} onClick={() => handleRemove(item.id)} title="Remove item">
                                    <Trash size={16} />
                                </button>
                            </div>
                        ))}
                    </div>

                    {/* Order Summary Side Card */}
                    <div style={styles.summaryCard}>
                        <h3 style={styles.summaryTitle}>Order Summary</h3>
                        <div style={styles.summaryRow}>
                            <span style={styles.summaryLabel}>Subtotal</span>
                            <span style={styles.summaryValue}>₹{subtotal.toFixed(2)}</span>
                        </div>
                        <div style={styles.summaryRow}>
                            <span style={styles.summaryLabel}>Shipping</span>
                            <span style={{ ...styles.summaryValue, color: '#10b981', fontWeight: '600' }}>FREE</span>
                        </div>
                        <div style={{ ...styles.summaryRow, borderTop: '1px solid #e2e8f0', paddingTop: '12px', marginTop: '12px' }}>
                            <span style={styles.totalLabel}>Total Amount</span>
                            <span style={styles.totalValue}>₹{subtotal.toFixed(2)}</span>
                        </div>

                        <button 
                            style={styles.btnCheckout} 
                            onClick={handleCheckout}
                            disabled={loading}
                        >
                            {loading ? 'Processing Order...' : 'Proceed to Checkout'}
                            {!loading && <ArrowRight size={16} weight="bold" />}
                        </button>
                        
                        <button style={styles.btnContinueShopping} onClick={() => navigate('/books')}>
                            Continue Shopping
                        </button>
                    </div>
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
    centerBox: {
        textAlign: 'center',
        padding: '4rem 2rem',
        background: '#ffffff',
        border: '1px dashed #cbd5e1',
        borderRadius: '16px',
        maxWidth: '500px',
        margin: '2rem auto 0',
    },
    emptyTitle: {
        fontSize: '18px',
        fontWeight: '700',
        color: '#0f172a',
        marginTop: '12px',
        marginBottom: '4px',
    },
    emptyText: {
        fontSize: '14px',
        color: '#64748b',
        marginBottom: '1.5rem',
    },
    btnBrowse: {
        padding: '10px 20px',
        background: '#4f46e5',
        color: '#ffffff',
        border: 'none',
        borderRadius: '20px',
        fontSize: '14px',
        fontWeight: '600',
        cursor: 'pointer',
        boxShadow: '0 4px 6px -1px rgba(79, 70, 229, 0.2)',
        transition: 'background-color 0.2s',
    },
    layout: {
        display: 'flex',
        gap: '2rem',
        alignItems: 'flex-start',
        flexWrap: 'wrap',
    },
    cartList: {
        flex: 1.8,
        display: 'flex',
        flexDirection: 'column',
        gap: '12px',
        minWidth: '320px',
    },
    cartItem: {
        background: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: '12px',
        padding: '1rem',
        display: 'flex',
        alignItems: 'center',
        gap: '1rem',
        boxShadow: '0 1px 3px rgba(0,0,0,0.01)',
    },
    coverWrapper: {
        width: '56px',
        height: '76px',
        borderRadius: '6px',
        overflow: 'hidden',
        background: '#f1f5f9',
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
    },
    coverImage: {
        width: '100%',
        height: '100%',
        objectFit: 'cover',
    },
    coverFallback: {
        width: '100%',
        height: '100%',
        background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
    },
    itemDetails: {
        flex: 1,
        textAlign: 'left',
    },
    itemName: {
        fontSize: '15px',
        fontWeight: '700',
        color: '#030056',
        fontFamily: 'Lora, Georgia, serif',
        margin: '0 0 2px',
    },
    itemAuthor: {
        fontSize: '12px',
        color: '#64748b',
        margin: '0 0 4px',
    },
    itemPrice: {
        fontSize: '13px',
        fontWeight: '600',
        color: '#475569',
        margin: 0,
    },
    quantityControls: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        border: '1px solid #cbd5e1',
        borderRadius: '20px',
        padding: '2px 8px',
        background: '#f8fafc',
    },
    qtyBtn: {
        background: 'none',
        border: 'none',
        cursor: 'pointer',
        padding: '4px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: '#475569',
    },
    qtyVal: {
        fontSize: '13px',
        fontWeight: '700',
        color: '#0f172a',
        minWidth: '16px',
        textAlign: 'center',
    },
    priceColumn: {
        minWidth: '80px',
        textAlign: 'right',
    },
    itemTotal: {
        fontSize: '15px',
        fontWeight: '700',
        color: '#030056',
        margin: 0,
    },
    btnRemove: {
        background: 'none',
        border: 'none',
        color: '#94a3b8',
        cursor: 'pointer',
        padding: '6px',
        borderRadius: '50%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'all 0.15s ease',
    },
    summaryCard: {
        flex: 1,
        background: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: '16px',
        padding: '1.5rem',
        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.02)',
        minWidth: '280px',
        textAlign: 'left',
    },
    summaryTitle: {
        fontSize: '18px',
        fontWeight: '700',
        color: '#030056',
        fontFamily: 'Lora, Georgia, serif',
        marginBottom: '1rem',
        borderBottom: '1px solid #f1f5f9',
        paddingBottom: '0.75rem',
    },
    summaryRow: {
        display: 'flex',
        justifyContent: 'space-between',
        marginBottom: '8px',
    },
    summaryLabel: {
        fontSize: '14px',
        color: '#64748b',
    },
    summaryValue: {
        fontSize: '14px',
        fontWeight: '600',
        color: '#0f172a',
    },
    totalLabel: {
        fontSize: '15px',
        fontWeight: '700',
        color: '#0f172a',
    },
    totalValue: {
        fontSize: '18px',
        fontWeight: '800',
        color: '#4f46e5',
    },
    btnCheckout: {
        width: '100%',
        padding: '12px',
        background: '#4f46e5',
        color: '#ffffff',
        border: 'none',
        borderRadius: '24px',
        fontSize: '14px',
        fontWeight: '600',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        marginTop: '1.5rem',
        boxShadow: '0 4px 6px -1px rgba(79, 70, 229, 0.2)',
        transition: 'background-color 0.2s',
    },
    btnContinueShopping: {
        width: '100%',
        padding: '10px',
        background: 'transparent',
        color: '#475569',
        border: '1px solid #cbd5e1',
        borderRadius: '24px',
        fontSize: '13px',
        fontWeight: '600',
        cursor: 'pointer',
        marginTop: '8px',
        transition: 'all 0.2s',
    },
};
