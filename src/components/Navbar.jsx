import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { BookOpen, Users, Receipt, SignOut, ShoppingCart, User } from '@phosphor-icons/react';

export default function Navbar() {
    const navigate = useNavigate();
    const location = useLocation();
    const [role, setRole] = useState(null);
    const [cartCount, setCartCount] = useState(0);

    const updateCartCount = () => {
        try {
            const cart = JSON.parse(localStorage.getItem('cart') || '[]');
            const count = cart.reduce((sum, item) => sum + item.quantity, 0);
            setCartCount(count);
        } catch (e) {
            console.error(e);
        }
    };

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            try {
                const base64Url = token.split('.')[1];
                const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
                const jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function (c) {
                    return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
                }).join(''));
                const decoded = JSON.parse(jsonPayload);
                setRole(decoded.role);
            } catch (e) {
                console.error(e);
            }
        } else {
            setRole(null);
        }
        updateCartCount();
    }, [location]);

    useEffect(() => {
        window.addEventListener('cartUpdated', updateCartCount);
        return () => window.removeEventListener('cartUpdated', updateCartCount);
    }, []);

    const logout = () => {
        localStorage.removeItem('token');
        navigate('/login');
    };

    const isActive = (path) => location.pathname === path;

    return (
        <nav style={styles.nav}>
            <div style={styles.brand} onClick={() => navigate('/books')}>
                <BookOpen size={20} weight="bold" style={{ color: '#030056' }} />
                <span>BookStore</span>
            </div>
            <div style={styles.links}>
                <button
                    style={{ ...styles.btn, ...(isActive('/books') ? styles.active : {}) }}
                    onClick={() => navigate('/books')}
                >
                    <BookOpen size={16} />
                    <span>Books</span>
                </button>

                {role === 'user' && (
                    <>
                        <button
                            style={{ ...styles.btn, ...(isActive('/authors') ? styles.active : {}) }}
                            onClick={() => navigate('/authors')}
                        >
                            <Users size={16} />
                            <span>Authors</span>
                        </button>
                        <button
                            style={{ ...styles.btn, ...(isActive('/purchases') ? styles.active : {}) }}
                            onClick={() => navigate('/purchases')}
                        >
                            <Receipt size={16} />
                            <span>My Purchases</span>
                        </button>
                        <button
                            style={{ ...styles.btn, ...(isActive('/cart') ? styles.active : {}), position: 'relative' }}
                            onClick={() => navigate('/cart')}
                        >
                            <ShoppingCart size={16} />
                            <span>Cart</span>
                            {cartCount > 0 && (
                                <span style={styles.badge}>{cartCount}</span>
                            )}
                        </button>
                    </>
                )}

                {role && (
                    <button
                        style={{ ...styles.btn, ...(isActive('/profile') ? styles.active : {}) }}
                        onClick={() => navigate('/profile')}
                    >
                        <User size={16} />
                        <span>Profile</span>
                    </button>
                )}

                <button style={{ ...styles.btn, ...styles.logout }} onClick={logout}>
                    <SignOut size={16} />
                    <span>Logout</span>
                </button>
            </div>
        </nav>
    );
}

const styles = {
    nav: { background: '#fff', borderBottom: '1px solid #e5e7eb', padding: '0 2rem', height: '56px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 100 },
    brand: { fontSize: '16px', fontWeight: '600', color: '#111', display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' },
    links: { display: 'flex', gap: '4px' },
    btn: { background: 'none', border: 'none', padding: '6px 14px', borderRadius: '8px', fontSize: '14px', color: '#555', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', transition: 'all 0.15s ease' },
    active: { background: '#f3f4f6', color: '#111', fontWeight: '500' },
    logout: { color: '#e24b4a' },
    badge: {
        background: '#ef4444',
        color: '#ffffff',
        borderRadius: '10px',
        fontSize: '10px',
        fontWeight: '700',
        padding: '1px 6px',
        marginLeft: '2px',
        display: 'inline-block',
        lineHeight: '1.4',
    }
};