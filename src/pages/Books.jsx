import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { Plus, MagnifyingGlass, Books as BooksIcon, Funnel, ShoppingCart, PencilSimple, Trash } from '@phosphor-icons/react';

export default function Books() {
    const navigate = useNavigate();
    const [books, setBooks] = useState([]);
    const [currentUser, setCurrentUser] = useState(null);
    const [alert, setAlert] = useState({ msg: '', type: '' });
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [isSearchFocused, setIsSearchFocused] = useState(false);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (token) {
            try {
                const base64Url = token.split('.')[1];
                const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
                const jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function (c) {
                    return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
                }).join(''));
                setCurrentUser(JSON.parse(jsonPayload));
            } catch (e) {
                console.error('Failed to decode user JWT:', e);
            }
        }
        loadBooks();
    }, []);

    const showAlert = (msg, type = 'error') => {
        setAlert({ msg, type });
        setTimeout(() => setAlert({ msg: '', type: '' }), 4000);
    };

    const loadBooks = async () => {
        try {
            const res = await API.get('/books');
            setBooks(res.data);
        } catch (e) {
            showAlert('Failed to load books. Please check backend connection.');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this book?')) return;
        try {
            await API.delete(`/books/${id}`);
            showAlert('Book successfully deleted!', 'success');
            loadBooks();
        } catch (e) {
            showAlert('Failed to delete book.');
        }
    };

    const handleAddToCart = (book) => {
        try {
            const cart = JSON.parse(localStorage.getItem('cart') || '[]');
            const existingItem = cart.find(item => item.id === book.id);
            if (existingItem) {
                existingItem.quantity += 1;
            } else {
                cart.push({
                    id: book.id,
                    book_name: book.book_name,
                    price: book.price,
                    photo_url: book.photo_url,
                    author_name: book.author_name,
                    quantity: 1
                });
            }
            localStorage.setItem('cart', JSON.stringify(cart));
            window.dispatchEvent(new Event('cartUpdated'));
            showAlert(`"${book.book_name}" added to cart!`, 'success');
        } catch (e) {
            console.error('Failed to add to cart', e);
            showAlert('Could not add item to cart. Please try again.');
        }
    };

    // Filter books based on search query
    const filteredBooks = books.filter(book => {
        const matchesSearch = book.book_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (book.author_name && book.author_name.toLowerCase().includes(searchQuery.toLowerCase()));

        if (currentUser?.role === 'author') {
            return matchesSearch && book.author_id === currentUser.id;
        }
        return matchesSearch;
    });

    return (
        <div style={styles.page} className="app-container animate-fade-in">
            {/* Header Row */}
            <div style={styles.headerRow}>
                <h1 style={styles.title}>
                    {currentUser?.role === 'author' ? 'My Publications' : 'All Books'}
                </h1>
                <div style={styles.headerActions}>
                    <div style={styles.searchWrapper}>
                        <MagnifyingGlass size={16} style={styles.searchIcon} />
                        <input
                            style={{
                                ...styles.searchInput,
                                borderColor: isSearchFocused ? '#030056' : '#cbd5e1',
                                boxShadow: isSearchFocused ? '0 0 0 3px rgba(3, 0, 86, 0.1)' : 'none',
                            }}
                            placeholder="Find your next read..."
                            value={searchQuery}
                            onFocus={() => setIsSearchFocused(true)}
                            onBlur={() => setIsSearchFocused(false)}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                    {currentUser?.role === 'user' ? (
                        <button style={styles.btnFilter}>
                            <Funnel size={14} weight="bold" />
                            <span>Filter</span>
                        </button>
                    ) : (
                        <button style={styles.btnPublish} onClick={() => navigate('/books/new')}>
                            <Plus size={14} weight="bold" />
                            <span>Publish</span>
                        </button>
                    )}
                </div>
            </div>

            {/* Alert banner */}
            {alert.msg && (
                <div style={alert.type === 'success' ? styles.alertSuccess : styles.alertError}>
                    {alert.msg}
                </div>
            )}

            {/* Catalog Grid */}
            {loading ? (
                <div style={styles.grid}>
                    {[1, 2, 3, 4, 5, 6, 7, 8].map(i => (
                        <div key={i} className="book-card-container">
                            <div className="skeleton book-card-cover" style={{ marginBottom: '12px', height: '330px' }}></div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '12px' }}>
                                <div className="skeleton" style={{ width: '80%', height: '16px', borderRadius: '4px' }}></div>
                                <div className="skeleton" style={{ width: '50%', height: '12px', borderRadius: '4px' }}></div>
                            </div>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
                                <div className="skeleton" style={{ width: '60px', height: '14px', borderRadius: '4px' }}></div>
                                <div className="skeleton" style={{ width: '90px', height: '24px', borderRadius: '12px' }}></div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : filteredBooks.length === 0 ? (
                <div style={styles.centerBox}>
                    <BooksIcon size={40} style={{ color: '#94a3b8', marginBottom: '8px' }} />
                    <p style={styles.emptyText}>No books match the criteria. Try adjusting filters.</p>
                </div>
            ) : (
                <div style={styles.grid}>
                    {filteredBooks.map(book => {
                        const isOwnBook = currentUser?.role === 'author' && book.author_id === currentUser?.id;
                        return (
                            <div key={book.id} className="book-card-container">
                                {/* Book cover area */}
                                <div className="book-card-cover" onClick={() => navigate(`/books/${book.id}`)}>
                                    {book.photo_url ? (
                                        <img src={book.photo_url} alt={book.book_name} />
                                    ) : (
                                        <div style={styles.coverFallback}>
                                            <div style={styles.fallbackTitle}>{book.book_name}</div>
                                            <div style={styles.fallbackAuthor}>by {book.author_name || 'Anonymous'}</div>
                                        </div>
                                    )}
                                </div>

                                <div onClick={() => navigate(`/books/${book.id}`)} style={{ cursor: 'pointer' }}>
                                    <h3 style={styles.bookTitleText}>{book.book_name}</h3>
                                    <p style={styles.bookAuthorText}>{book.author_name || 'System Catalog'}</p>
                                </div>

                                <div style={styles.cardFooterRow}>
                                    <span style={styles.priceLabel}>₹{parseFloat(book.price).toFixed(2)}</span>
                                    {currentUser?.role === 'user' && (
                                        <button style={styles.btnCartAction} onClick={() => handleAddToCart(book)}>
                                            <span>Add To Cart</span>
                                            <ShoppingCart size={14} />
                                        </button>
                                    )}
                                    {isOwnBook && (
                                        <div style={{ display: 'flex', gap: '8px' }}>
                                            <button style={styles.btnCartAction} onClick={() => navigate(`/books/${book.id}/edit`)}>
                                                <span>Edit</span>
                                                <PencilSimple size={12} />
                                            </button>
                                            <button style={{ ...styles.btnCartAction, color: '#dc2626' }} onClick={() => handleDelete(book.id)}>
                                                <span>Delete</span>
                                                <Trash size={12} />
                                            </button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        );
                    })}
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
    headerRow: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '2rem',
        flexWrap: 'wrap',
        gap: '1rem',
    },
    title: {
        fontSize: '28px',
        fontWeight: '700',
        color: '#030056',
        fontFamily: 'Lora, Georgia, serif',
        margin: 0,
    },
    headerActions: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
    },
    searchWrapper: {
        position: 'relative',
        display: 'flex',
        alignItems: 'center',
        width: '240px',
    },
    searchIcon: {
        position: 'absolute',
        left: '12px',
        color: '#94a3b8',
    },
    searchInput: {
        padding: '8px 12px 8px 34px',
        border: '1px solid #cbd5e1',
        borderRadius: '20px',
        fontSize: '13px',
        outline: 'none',
        width: '100%',
        boxSizing: 'border-box',
        transition: 'all 0.2s ease',
        background: '#f8fafc',
    },
    btnFilter: {
        padding: '8px 14px',
        background: '#ffffff',
        color: '#334155',
        border: '1px solid #cbd5e1',
        borderRadius: '20px',
        fontSize: '13px',
        fontWeight: '600',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        transition: 'all 0.2s',
    },
    btnPublish: {
        padding: '8px 14px',
        background: '#4f46e5',
        color: '#ffffff',
        border: 'none',
        borderRadius: '20px',
        fontSize: '13px',
        fontWeight: '600',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        transition: 'all 0.2s',
        boxShadow: '0 2px 4px rgba(79, 70, 229, 0.2)',
    },
    grid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(230px, 1fr))',
        gap: '2.5rem 2rem',
    },
    bookTitleText: {
        fontSize: '14px',
        fontWeight: '700',
        color: '#030056',
        fontFamily: 'Lora, Georgia, serif',
        marginBottom: '2px',
        display: '-webkit-box',
        WebkitLineClamp: 1,
        WebkitBoxOrient: 'vertical',
        overflow: 'hidden',
    },
    bookAuthorText: {
        fontSize: '12px',
        color: '#64748b',
        marginBottom: '8px',
    },
    cardFooterRow: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 'auto',
    },
    priceLabel: {
        fontSize: '13px',
        fontWeight: '700',
        color: '#1e293b',
    },
    btnCartAction: {
        background: 'none',
        border: 'none',
        color: '#4f46e5',
        fontSize: '11px',
        fontWeight: '700',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: '4px',
        textTransform: 'uppercase',
        padding: 0,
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
    coverFallback: {
        width: '100%',
        height: '100%',
        background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
        color: '#ffffff',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '1rem',
        textAlign: 'center',
        boxSizing: 'border-box'
    },
    fallbackTitle: {
        fontSize: '15px',
        fontWeight: '700',
        lineHeight: '1.3',
        marginBottom: '6px',
        display: '-webkit-box',
        WebkitLineClamp: 3,
        WebkitBoxOrient: 'vertical',
        overflow: 'hidden',
        fontFamily: 'Lora, Georgia, serif'
    },
    fallbackAuthor: {
        fontSize: '11px',
        opacity: '0.8'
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