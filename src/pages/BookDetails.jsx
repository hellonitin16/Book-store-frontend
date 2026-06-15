import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../api/axios';
import { BookOpen, Users, Globe, PaperPlaneTilt, ArrowLeft, ShoppingCart, Star } from '@phosphor-icons/react';

// Reusable interactive star rating component
function StarRating({ value, onChange, size = 22, readOnly = false }) {
    const [hovered, setHovered] = useState(0);

    return (
        <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
            {[1, 2, 3, 4, 5].map(star => {
                const filled = readOnly ? star <= value : star <= (hovered || value);
                return (
                    <Star
                        key={star}
                        size={size}
                        weight={filled ? 'fill' : 'regular'}
                        style={{
                            color: filled ? '#f59e0b' : '#cbd5e1',
                            cursor: readOnly ? 'default' : 'pointer',
                            transition: 'color 0.15s ease, transform 0.15s ease',
                            transform: !readOnly && hovered === star ? 'scale(1.2)' : 'scale(1)',
                        }}
                        onMouseEnter={() => !readOnly && setHovered(star)}
                        onMouseLeave={() => !readOnly && setHovered(0)}
                        onClick={() => !readOnly && onChange && onChange(star)}
                    />
                );
            })}
        </div>
    );
}

export default function BookDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [book, setBook] = useState(null);
    const [loading, setLoading] = useState(true);
    const [currentUser, setCurrentUser] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [reviewRating, setReviewRating] = useState(5);
    const [reviewsLoading, setReviewsLoading] = useState(true);
    const [alert, setAlert] = useState({ msg: '', type: '' });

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
        loadBook();
        loadReviews();
    }, [id]);

    const showAlert = (msg, type = 'error') => {
        setAlert({ msg, type });
        setTimeout(() => setAlert({ msg: '', type: '' }), 4000);
    };

    const loadBook = async () => {
        try {
            const res = await API.get(`/books/${id}`);
            setBook(res.data);
        } catch (e) {
            showAlert('Failed to load book details.');
        } finally {
            setLoading(false);
        }
    };

    const loadReviews = async () => {
        setReviewsLoading(true);
        try {
            const res = await API.get(`/books/${id}/reviews`);
            setReviews(res.data);
        } catch (e) {
            console.error('Failed to load reviews:', e);
        } finally {
            setReviewsLoading(false);
        }
    };

    const handleReviewSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await API.post(`/books/${id}/reviews`, {
                rating: reviewRating,
            });
            setReviews(prev => [res.data.review, ...prev]);
            setReviewRating(5);
            showAlert('Review submitted!', 'success');
        } catch (e) {
            showAlert(e.response?.data?.message || 'Failed to submit review.');
        }
    };

    const handleAddToCart = () => {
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
            showAlert('Could not add item to cart.');
        }
    };

    const getTagColor = (tag) => {
        const hash = Array.from(tag).reduce((acc, char) => acc + char.charCodeAt(0), 0);
        const hue = hash % 360;
        return {
            background: `hsl(${hue}, 80%, 96%)`,
            color: `hsl(${hue}, 80%, 25%)`,
            border: `1px solid hsl(${hue}, 80%, 85%)`
        };
    };

    if (loading) {
        return (
            <div style={styles.page} className="app-container animate-fade-in">
                <div className="skeleton" style={{ width: '100px', height: '14px', marginBottom: '2rem', display: 'block' }}></div>
                <div style={styles.contentLayout}>
                    <div style={styles.leftCol}>
                        <div className="skeleton" style={{ width: '100%', height: '360px', borderRadius: '12px', display: 'block' }}></div>
                        <div className="skeleton" style={{ width: '70%', height: '22px', marginTop: '1.5rem', display: 'block' }}></div>
                        <div className="skeleton" style={{ width: '40%', height: '14px', marginTop: '8px', display: 'block' }}></div>
                        <div className="skeleton" style={{ width: '30%', height: '18px', marginTop: '8px', display: 'block' }}></div>
                    </div>
                    <div style={styles.rightCol}>
                        <div className="skeleton" style={{ width: '140px', height: '16px', marginBottom: '1rem', display: 'block' }}></div>
                        {[1, 2, 3].map(i => (
                            <div key={i} style={styles.reviewItem}>
                                <div className="skeleton" style={{ width: '100px', height: '14px', marginBottom: '8px', display: 'block' }}></div>
                                <div className="skeleton" style={{ width: '100%', height: '12px', marginBottom: '6px', display: 'block' }}></div>
                                <div className="skeleton" style={{ width: '80%', height: '12px', display: 'block' }}></div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }

    if (!book) {
        return (
            <div style={styles.page} className="app-container animate-fade-in">
                <p style={{ color: '#64748b', textAlign: 'center', padding: '4rem' }}>Book not found.</p>
            </div>
        );
    }

    return (
        <div style={styles.page} className="app-container animate-fade-in">
            <button style={styles.backBtn} onClick={() => navigate('/books')}>
                <ArrowLeft size={16} />
                <span>Back to Catalog</span>
            </button>

            {alert.msg && (
                <div style={alert.type === 'success' ? styles.alertSuccess : styles.alertError}>
                    {alert.msg}
                </div>
            )}

            <div style={styles.contentLayout}>
                {/* Left: Book Details */}
                <div style={styles.leftCol}>
                    <div style={styles.coverContainer}>
                        {book.photo_url ? (
                            <img src={book.photo_url} alt={book.book_name} style={styles.coverImage} />
                        ) : (
                            <div style={styles.coverFallback}>
                                <div style={styles.fallbackTitle}>{book.book_name}</div>
                                <div style={styles.fallbackAuthor}>by {book.author_name || 'Anonymous'}</div>
                            </div>
                        )}
                    </div>

                    <div style={styles.metaSection}>
                        <h1 style={styles.bookTitle}>{book.book_name}</h1>
                        <p style={styles.authorText}>Written by: <strong>{book.author_name || 'Unknown'}</strong></p>
                        <p style={styles.priceText}>₹{parseFloat(book.price).toFixed(2)}</p>

                        <div style={styles.specsGrid}>
                            <div>
                                <span style={styles.specLabel}>
                                    <BookOpen size={12} style={{ marginRight: '4px' }} />
                                    Pages
                                </span>
                                <span style={styles.specValue}>{book.number_of_pages || 'N/A'}</span>
                            </div>
                            <div>
                                <span style={styles.specLabel}>
                                    <Users size={12} style={{ marginRight: '4px' }} />
                                    Age Group
                                </span>
                                <span style={styles.specValue}>{book.age_group || 'All'}</span>
                            </div>
                            <div>
                                <span style={styles.specLabel}>
                                    <Globe size={12} style={{ marginRight: '4px' }} />
                                    Language
                                </span>
                                <span style={styles.specValue}>{book.language || 'English'}</span>
                            </div>
                        </div>

                        {book.tags && book.tags.length > 0 && (
                            <div style={{ marginTop: '1rem' }}>
                                <p style={{ fontSize: '12px', fontWeight: '700', color: '#475569', marginBottom: '6px' }}>TAGS</p>
                                <div style={styles.tagsContainer}>
                                    {book.tags.map((tag, i) => (
                                        <span key={i} style={{ ...styles.tagBadge, ...getTagColor(tag) }}>{tag}</span>
                                    ))}
                                </div>
                            </div>
                        )}

                        {currentUser?.role === 'user' && (
                            <button style={styles.addToCartBtn} onClick={handleAddToCart}>
                                <ShoppingCart size={16} weight="bold" />
                                <span>Add to Cart</span>
                            </button>
                        )}
                    </div>
                </div>

                {/* Right: Reviews */}
                <div style={styles.rightCol}>
                    <h3 style={styles.reviewsHeading}>User Reviews ({reviews.length})</h3>

                    {currentUser?.role === 'user' && (
                        <form onSubmit={handleReviewSubmit} style={styles.reviewForm}>
                            <h5 style={styles.writeReviewTitle}>Rate this Book</h5>
                            <div style={{ marginBottom: '14px' }}>
                                <label style={styles.reviewLabel}>Tap a star to rate</label>
                                <div style={{ marginTop: '6px' }}>
                                    <StarRating value={reviewRating} onChange={setReviewRating} size={28} />
                                </div>
                                <span style={styles.ratingLabel}>{reviewRating} out of 5</span>
                            </div>
                            <button style={styles.btnSubmitReview} type="submit">
                                <span>Submit Review</span>
                                <PaperPlaneTilt size={14} />
                            </button>
                        </form>
                    )}

                    <div style={styles.reviewsListContainer}>
                        {reviewsLoading ? (
                            [1, 2, 3].map(i => (
                                <div key={i} style={styles.reviewItem}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                        <div className="skeleton" style={{ width: '100px', height: '14px' }}></div>
                                        <div className="skeleton" style={{ width: '80px', height: '14px' }}></div>
                                    </div>
                                    <div className="skeleton" style={{ width: '60px', height: '10px', display: 'block' }}></div>
                                </div>
                            ))
                        ) : reviews.length === 0 ? (
                            <p style={styles.emptyReviews}>No reviews written for this book yet.</p>
                        ) : (
                            reviews.map(review => (
                                <div key={review.id} style={styles.reviewItem}>
                                    <div style={styles.reviewHeader}>
                                        <span style={styles.reviewerName}>{review.reviewer_name}</span>
                                        <StarRating value={review.rating} readOnly size={14} />
                                    </div>
                                    {review.review_text && (
                                        <p style={styles.reviewText}>{review.review_text}</p>
                                    )}
                                    <span style={styles.reviewTime}>
                                        {new Date(review.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                    </span>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

const styles = {
    page: {
        paddingTop: '2rem',
        paddingBottom: '4rem',
    },
    backBtn: {
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        background: 'none',
        border: 'none',
        color: '#4f46e5',
        fontSize: '13px',
        fontWeight: '700',
        cursor: 'pointer',
        marginBottom: '1.5rem',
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
    },
    alertSuccess: {
        background: '#d1fae5',
        color: '#10b981',
        border: '1px solid #a7f3d0',
        borderRadius: '10px',
        padding: '12px 16px',
        fontSize: '14px',
        marginBottom: '1.5rem',
    },
    contentLayout: {
        display: 'flex',
        gap: '2.5rem',
        alignItems: 'flex-start',
        flexWrap: 'wrap',
    },
    leftCol: {
        flex: '0 0 380px',
        maxWidth: '380px',
    },
    rightCol: {
        flex: 1,
        minWidth: '320px',
        background: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: '16px',
        padding: '1.5rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '1.25rem',
    },
    coverContainer: {
        width: '100%',
        height: '420px',
        borderRadius: '14px',
        overflow: 'hidden',
        background: '#f1f5f9',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 8px 20px rgba(0,0,0,0.08)',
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
        color: '#ffffff',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '2rem',
        textAlign: 'center',
        boxSizing: 'border-box',
    },
    fallbackTitle: {
        fontSize: '22px',
        fontWeight: '700',
        lineHeight: '1.3',
        marginBottom: '8px',
        fontFamily: 'Lora, Georgia, serif',
    },
    fallbackAuthor: {
        fontSize: '13px',
        opacity: 0.9,
    },
    metaSection: {
        marginTop: '1.5rem',
        textAlign: 'left',
    },
    bookTitle: {
        fontSize: '24px',
        fontWeight: '800',
        color: '#0f172a',
        marginBottom: '6px',
        lineHeight: '1.25',
        fontFamily: 'Lora, Georgia, serif',
    },
    authorText: {
        fontSize: '14px',
        color: '#64748b',
        marginBottom: '6px',
    },
    priceText: {
        fontSize: '22px',
        fontWeight: '800',
        color: '#4f46e5',
        marginBottom: '1rem',
    },
    specsGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '8px',
        background: '#f8fafc',
        borderRadius: '10px',
        padding: '12px',
        marginBottom: '1rem',
    },
    specLabel: {
        display: 'flex',
        alignItems: 'center',
        fontSize: '10px',
        fontWeight: '600',
        color: '#94a3b8',
        textTransform: 'uppercase',
        marginBottom: '2px',
    },
    specValue: {
        display: 'block',
        fontSize: '13px',
        fontWeight: '700',
        color: '#334155',
    },
    tagsContainer: {
        display: 'flex',
        gap: '6px',
        flexWrap: 'wrap',
    },
    tagBadge: {
        fontSize: '11px',
        fontWeight: '600',
        padding: '4px 10px',
        borderRadius: '6px',
    },
    addToCartBtn: {
        marginTop: '1.5rem',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        padding: '12px 20px',
        background: '#4f46e5',
        color: '#ffffff',
        border: 'none',
        borderRadius: '10px',
        fontSize: '14px',
        fontWeight: '600',
        cursor: 'pointer',
        boxShadow: '0 4px 6px -1px rgba(79, 70, 229, 0.2)',
        transition: 'background-color 0.2s',
    },
    reviewsHeading: {
        fontSize: '16px',
        fontWeight: '800',
        color: '#0f172a',
        margin: 0,
    },
    reviewForm: {
        background: '#f8fafc',
        border: '1px solid #e2e8f0',
        borderRadius: '12px',
        padding: '1.25rem',
        textAlign: 'left',
    },
    writeReviewTitle: {
        fontSize: '14px',
        fontWeight: '700',
        color: '#0f172a',
        marginBottom: '12px',
        marginTop: 0,
    },
    reviewLabel: {
        fontSize: '11px',
        fontWeight: '600',
        color: '#475569',
        display: 'block',
        marginBottom: '4px',
    },
    ratingLabel: {
        fontSize: '12px',
        color: '#64748b',
        marginTop: '6px',
        display: 'block',
    },
    btnSubmitReview: {
        padding: '10px 18px',
        background: '#4f46e5',
        color: '#ffffff',
        border: 'none',
        borderRadius: '10px',
        fontSize: '13px',
        fontWeight: '600',
        cursor: 'pointer',
        display: 'inline-flex',
        alignItems: 'center',
        gap: '6px',
        boxShadow: '0 2px 4px rgba(79, 70, 229, 0.15)',
        transition: 'background-color 0.2s',
    },
    reviewsListContainer: {
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        maxHeight: '500px',
        overflowY: 'auto',
    },
    emptyReviews: {
        fontSize: '13px',
        color: '#94a3b8',
        textAlign: 'center',
        padding: '2rem',
    },
    reviewItem: {
        background: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: '10px',
        padding: '1rem',
        textAlign: 'left',
        boxShadow: '0 1px 2px rgba(0,0,0,0.01)',
    },
    reviewHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '4px',
    },
    reviewerName: {
        fontSize: '13px',
        fontWeight: '700',
        color: '#0f172a',
    },
    reviewText: {
        fontSize: '13px',
        color: '#475569',
        margin: '0 0 6px',
        lineHeight: '1.4',
    },
    reviewTime: {
        fontSize: '10px',
        color: '#94a3b8',
    },
};
