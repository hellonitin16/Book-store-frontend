import { useState, useEffect } from 'react';
import API from '../api/axios';
import { Plus, MagnifyingGlass, Books as BooksIcon, BookmarkSimple, Funnel, Hash, Info, ShoppingCart, PencilSimple, Trash, X, BookOpen, Users, Globe, PaperPlaneTilt, Star } from '@phosphor-icons/react';

export default function Books() {
    const [books, setBooks] = useState([]);
    const [currentUser, setCurrentUser] = useState(null);
    const [showForm, setShowForm] = useState(false);
    const [editBook, setEditBook] = useState(null);

    // Form state with new metadata
    const [form, setForm] = useState({
        book_name: '',
        price: '',
        photo_url: '',
        tags: '',
        number_of_pages: '',
        age_group: '',
        language: ''
    });

    const [alert, setAlert] = useState({ msg: '', type: '' });
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [isSearchFocused, setIsSearchFocused] = useState(false);
    const [activeTab, setActiveTab] = useState('all');

    // Details Modal and Reviews state
    const [selectedBook, setSelectedBook] = useState(null);
    const [reviews, setReviews] = useState([]);
    const [reviewForm, setReviewForm] = useState({ rating: 5, review_text: '' });
    const [reviewsLoading, setReviewsLoading] = useState(false);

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
    console.log(books)
    const loadReviews = async (bookId) => {
        setReviewsLoading(true);
        try {
            const res = await API.get(`/books/${bookId}/reviews`);
            setReviews(res.data);
        } catch (e) {
            console.error('Failed to load reviews:', e);
        } finally {
            setReviewsLoading(false);
        }
    };

    const openDetailsModal = (book) => {
        setSelectedBook(book);
        loadReviews(book.id);
    };

    const closeDetailsModal = () => {
        setSelectedBook(null);
        setReviews([]);
        setReviewForm({ rating: 5, review_text: '' });
    };

    const handleReviewSubmit = async (e) => {
        e.preventDefault();
        if (!reviewForm.review_text.trim()) return;

        try {
            const res = await API.post(`/books/${selectedBook.id}/reviews`, {
                rating: parseInt(reviewForm.rating),
                review_text: reviewForm.review_text
            });

            // Prepend new review locally
            setReviews(prev => [res.data.review, ...prev]);
            setReviewForm({ rating: 5, review_text: '' });

            // Reload books to capture potential updates (average rating recalculation isn't in backend but keeping state fresh)
            loadBooks();
        } catch (e) {
            alert(e.response?.data?.message || 'Failed to submit review.');
        }
    };

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!form.book_name || !form.price) return showAlert('Please fill out book title and price.');

        const priceNum = parseFloat(form.price);
        if (isNaN(priceNum) || priceNum < 0) {
            return showAlert('Price cannot be negative.');
        }

        // Convert tags string to array
        const tagsArr = form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [];

        const payload = {
            book_name: form.book_name,
            price: priceNum,
            photo_url: form.photo_url || null,
            tags: tagsArr,
            number_of_pages: form.number_of_pages ? parseInt(form.number_of_pages) : null,
            age_group: form.age_group || null,
            language: form.language || null
        };

        try {
            if (editBook) {
                await API.put(`/books/${editBook.id}`, payload);
                showAlert('Book successfully updated!', 'success');
            } else {
                await API.post('/books', payload);
                showAlert('Book successfully added!', 'success');
            }
            setForm({ book_name: '', price: '', photo_url: '', tags: '', number_of_pages: '', age_group: '', language: '' });
            setShowForm(false);
            setEditBook(null);
            loadBooks();
        } catch (e) {
            showAlert(e.response?.data?.message || e.response?.data?.error || 'Something went wrong.');
        }
    };

    const handleEdit = (book) => {
        setEditBook(book);
        setForm({
            book_name: book.book_name,
            price: book.price,
            photo_url: book.photo_url || '',
            tags: book.tags ? book.tags.join(', ') : '',
            number_of_pages: book.number_of_pages || '',
            age_group: book.age_group || '',
            language: book.language || ''
        });
        setShowForm(true);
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
            // Trigger cart count update in navbar
            window.dispatchEvent(new Event('cartUpdated'));
            showAlert(`"${book.book_name}" added to cart!`, 'success');
        } catch (e) {
            console.error('Failed to add to cart', e);
            showAlert('Could not add item to cart. Please try again.');
        }
    };

    const cancelForm = () => {
        setShowForm(false);
        setEditBook(null);
        setForm({ book_name: '', price: '', photo_url: '', tags: '', number_of_pages: '', age_group: '', language: '' });
    };

    // Filter books based on active tab and search query
    const myBooks = books.filter(b => b.author_id === currentUser?.id);
    const filteredBooks = books.filter(book => {
        const matchesSearch = book.book_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (book.author_name && book.author_name.toLowerCase().includes(searchQuery.toLowerCase()));

        if (currentUser?.role === 'author') {
            return matchesSearch && book.author_id === currentUser.id;
        }
        return matchesSearch;
    });

    // Color mapper for tags to make pills visually colorful
    const getTagColor = (tag) => {
        const hash = Array.from(tag).reduce((acc, char) => acc + char.charCodeAt(0), 0);
        const hue = hash % 360;
        return {
            background: `hsl(${hue}, 80%, 96%)`,
            color: `hsl(${hue}, 80%, 25%)`,
            border: `1px solid hsl(${hue}, 80%, 85%)`
        };
    };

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
                        <button style={styles.btnPublish} onClick={() => { cancelForm(); setShowForm(true); }}>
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

            {/* Publish Form Card (Integrated Modal) */}
            {showForm && (
                <div style={styles.formCardOverlay}>
                    <div style={styles.formCard}>
                        <h3 style={styles.formTitle}>{editBook ? 'Modify Publication Metadata' : 'Publish Book Metadata'}</h3>
                        <form onSubmit={handleSubmit} style={styles.formElement}>
                            <div style={styles.formGrid}>
                                <div style={{ ...styles.formGroup, gridColumn: 'span 2' }}>
                                    <label style={styles.formLabel}>Book Title*</label>
                                    <input
                                        style={styles.formInput}
                                        name="book_name"
                                        placeholder="e.g. Pride and Prejudice"
                                        value={form.book_name}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                                <div style={styles.formGroup}>
                                    <label style={styles.formLabel}>Price (₹)*</label>
                                    <input
                                        style={styles.formInput}
                                        name="price"
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        placeholder="e.g. 14.99"
                                        value={form.price}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                                <div style={styles.formGroup}>
                                    <label style={styles.formLabel}>Number of Pages</label>
                                    <input
                                        style={styles.formInput}
                                        name="number_of_pages"
                                        type="number"
                                        min="1"
                                        placeholder="e.g. 380"
                                        value={form.number_of_pages}
                                        onChange={handleChange}
                                    />
                                </div>
                                <div style={{ ...styles.formGroup, gridColumn: 'span 2' }}>
                                    <label style={styles.formLabel}>Cover Photo URL</label>
                                    <input
                                        style={styles.formInput}
                                        name="photo_url"
                                        placeholder="e.g. https://images.com/cover.jpg"
                                        value={form.photo_url}
                                        onChange={handleChange}
                                    />
                                </div>
                                <div style={{ ...styles.formGroup, gridColumn: 'span 2' }}>
                                    <label style={styles.formLabel}>Tags (comma-separated)</label>
                                    <input
                                        style={styles.formInput}
                                        name="tags"
                                        placeholder="e.g. Classics, Fiction, Romance"
                                        value={form.tags}
                                        onChange={handleChange}
                                    />
                                </div>
                                <div style={styles.formGroup}>
                                    <label style={styles.formLabel}>Age Group</label>
                                    <input
                                        style={styles.formInput}
                                        name="age_group"
                                        placeholder="e.g. 13+ or All Ages"
                                        value={form.age_group}
                                        onChange={handleChange}
                                    />
                                </div>
                                <div style={styles.formGroup}>
                                    <label style={styles.formLabel}>Language</label>
                                    <input
                                        style={styles.formInput}
                                        name="language"
                                        placeholder="e.g. English"
                                        value={form.language}
                                        onChange={handleChange}
                                    />
                                </div>
                            </div>
                            <div style={styles.formActions}>
                                <button style={styles.btnPrimary} type="submit">
                                    {editBook ? 'Save Changes' : 'Publish'}
                                </button>
                                <button style={styles.btnSecondary} type="button" onClick={cancelForm}>
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Details and Reviews Modal Overlay */}
            {selectedBook && (
                <div style={styles.modalOverlay}>
                    <div style={styles.detailsModalCard}>
                        <div style={styles.modalHeader}>
                            <h3 style={styles.modalTitle}>Book Details & Reviews</h3>
                            <button style={styles.closeBtn} onClick={closeDetailsModal}>
                                <X size={20} />
                            </button>
                        </div>
                        <div style={styles.modalBody}>
                            {/* Left Panel: Book Details */}
                            <div style={styles.modalDetailsCol}>
                                <div style={styles.detailsBookCover}>
                                    {selectedBook.photo_url ? (
                                        <img src={selectedBook.photo_url} alt={selectedBook.book_name} style={styles.detailsCoverImage} />
                                    ) : (
                                        <div style={styles.detailsCoverFallback}>
                                            <div style={styles.detailsFallbackTitle}>{selectedBook.book_name}</div>
                                            <div style={styles.detailsFallbackAuthor}>by {selectedBook.author_name || 'Anonymous'}</div>
                                        </div>
                                    )}
                                </div>
                                <div style={styles.detailsMetaInfo}>
                                    <h2 style={styles.detailsTitle}>{selectedBook.book_name}</h2>
                                    <p style={styles.detailsAuthor}>Written by: <strong>{selectedBook.author_name || 'Unknown'}</strong></p>
                                    <p style={styles.detailsPrice}>Price: <strong>₹{parseFloat(selectedBook.price).toFixed(2)}</strong></p>

                                    <div style={styles.detailsSpecsGrid}>
                                        <div>
                                            <span style={{ ...styles.specLabel, display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                <BookOpen size={12} />
                                                <span>Pages</span>
                                            </span>
                                            <span style={styles.specValue}>{selectedBook.number_of_pages || 'N/A'}</span>
                                        </div>
                                        <div>
                                            <span style={{ ...styles.specLabel, display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                <Users size={12} />
                                                <span>Age Group</span>
                                            </span>
                                            <span style={styles.specValue}>{selectedBook.age_group || 'All'}</span>
                                        </div>
                                        <div>
                                            <span style={{ ...styles.specLabel, display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                <Globe size={12} />
                                                <span>Language</span>
                                            </span>
                                            <span style={styles.specValue}>{selectedBook.language || 'English'}</span>
                                        </div>
                                    </div>

                                    {selectedBook.tags && selectedBook.tags.length > 0 && (
                                        <div style={styles.detailsTags}>
                                            <p style={{ fontSize: '12px', fontWeight: '700', color: '#475569', marginBottom: '6px' }}>TAGS</p>
                                            <div style={styles.tagsContainer}>
                                                {selectedBook.tags.map((tag, i) => {
                                                    const tagStyle = getTagColor(tag);
                                                    return (
                                                        <span key={i} style={{ ...styles.tagBadge, ...tagStyle }}>
                                                            {tag}
                                                        </span>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Right Panel: Reviews */}
                            <div style={styles.modalReviewsCol}>
                                <h4 style={styles.reviewsHeading}>User Reviews ({reviews.length})</h4>

                                {/* Write a review form (Readers only) */}
                                {currentUser?.role === 'user' && (
                                    <form onSubmit={handleReviewSubmit} style={styles.reviewForm}>
                                        <h5 style={styles.writeReviewTitle}>Write a Review</h5>
                                        <div style={styles.reviewFormRow}>
                                            <div style={styles.reviewGroup}>
                                                <label style={styles.reviewLabel}>Rating</label>
                                                <select
                                                    style={styles.reviewSelect}
                                                    value={reviewForm.rating}
                                                    onChange={(e) => setReviewForm({ ...reviewForm, rating: e.target.value })}
                                                >
                                                    <option value="5">⭐⭐⭐⭐⭐ (5 Stars)</option>
                                                    <option value="4">⭐⭐⭐⭐ (4 Stars)</option>
                                                    <option value="3">⭐⭐⭐ (3 Stars)</option>
                                                    <option value="2">⭐⭐ (2 Stars)</option>
                                                    <option value="1">⭐ (1 Star)</option>
                                                </select>
                                            </div>
                                        </div>
                                        <div style={styles.reviewGroup}>
                                            <label style={styles.reviewLabel}>Comment</label>
                                            <textarea
                                                style={styles.reviewTextarea}
                                                rows="3"
                                                placeholder="Share your thoughts about the book..."
                                                value={reviewForm.review_text}
                                                onChange={(e) => setReviewForm({ ...reviewForm, review_text: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <button style={{ ...styles.btnSubmitReview, display: 'inline-flex', alignItems: 'center', gap: '6px' }} type="submit">
                                            <span>Submit Review</span>
                                            <PaperPlaneTilt size={14} />
                                        </button>
                                    </form>
                                )}

                                {/* Reviews List */}
                                <div style={styles.reviewsListContainer}>
                                    {reviewsLoading ? (
                                        <p style={styles.loadingReviews}>Loading reviews...</p>
                                    ) : reviews.length === 0 ? (
                                        <p style={styles.emptyReviews}>No reviews written for this book yet.</p>
                                    ) : (
                                        reviews.map(review => (
                                            <div key={review.id} style={styles.reviewItem}>
                                                <div style={styles.reviewHeader}>
                                                    <span style={styles.reviewerName}>{review.reviewer_name}</span>
                                                    <span style={styles.reviewStars}>
                                                        {'⭐'.repeat(review.rating)}
                                                    </span>
                                                </div>
                                                <p style={styles.reviewText}>{review.review_text}</p>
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
                </div>
            )}

            {/* Catalog Grid */}
            {loading ? (
                <div style={styles.centerBox}><p>Loading catalog items...</p></div>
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
                                <div className="book-card-cover" onClick={() => openDetailsModal(book)}>
                                    {book.photo_url ? (
                                        <img src={book.photo_url} alt={book.book_name} />
                                    ) : (
                                        <div style={styles.coverFallback}>
                                            <div style={styles.fallbackTitle}>{book.book_name}</div>
                                            <div style={styles.fallbackAuthor}>by {book.author_name || 'Anonymous'}</div>
                                        </div>
                                    )}
                                </div>

                                <div onClick={() => openDetailsModal(book)} style={{ cursor: 'pointer' }}>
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
                                            <button style={styles.btnCartAction} onClick={() => handleEdit(book)}>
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
    btnPrimary: {
        padding: '10px 18px',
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
    formCardOverlay: {
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(15, 23, 42, 0.4)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
    },
    formActions: {
        display: 'flex',
        gap: '10px',
        marginTop: '0.5rem',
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

    /* Modal overlay */
    modalOverlay: {
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: 'rgba(15, 23, 42, 0.5)',
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 1000,
        padding: '1rem'
    },
    detailsModalCard: {
        background: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: '20px',
        width: '100%',
        maxWidth: '840px',
        boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.15)',
        display: 'flex',
        flexDirection: 'column',
        maxHeight: '90vh',
        animation: 'fadeIn 0.25s ease',
        overflow: 'hidden'
    },
    modalHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '1.25rem 1.5rem',
        borderBottom: '1px solid #e2e8f0',
    },
    modalTitle: {
        fontSize: '18px',
        fontWeight: '800',
        color: '#0f172a',
    },
    closeBtn: {
        background: 'transparent',
        border: 'none',
        fontSize: '24px',
        cursor: 'pointer',
        color: '#94a3b8',
        lineHeight: 1
    },
    modalBody: {
        display: 'flex',
        flex: 1,
        overflow: 'hidden',
        flexDirection: 'row',
        '@media (max-width: 768px)': {
            flexDirection: 'column'
        }
    },
    modalDetailsCol: {
        width: '40%',
        borderRight: '1px solid #e2e8f0',
        padding: '1.5rem',
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        gap: '1.25rem'
    },
    detailsBookCover: {
        height: '240px',
        borderRadius: '10px',
        overflow: 'hidden',
        background: '#f1f5f9',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)'
    },
    detailsCoverImage: {
        width: '100%',
        height: '100%',
        objectFit: 'cover'
    },
    detailsCoverFallback: {
        width: '100%',
        height: '100%',
        background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
        color: '#ffffff',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: '1.5rem',
        textAlign: 'center',
        boxSizing: 'border-box'
    },
    detailsFallbackTitle: {
        fontSize: '18px',
        fontWeight: '700',
        lineHeight: '1.3',
        marginBottom: '8px',
        fontFamily: 'Lora, Georgia, serif'
    },
    detailsFallbackAuthor: {
        fontSize: '12px',
        opacity: '0.9'
    },
    detailsMetaInfo: {
        textAlign: 'left'
    },
    detailsTitle: {
        fontSize: '22px',
        fontWeight: '800',
        color: '#0f172a',
        marginBottom: '6px',
        lineHeight: '1.25'
    },
    detailsAuthor: {
        fontSize: '14px',
        color: '#64748b',
        marginBottom: '6px'
    },
    detailsPrice: {
        fontSize: '18px',
        color: '#4f46e5',
        marginBottom: '1rem'
    },
    detailsSpecsGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(3, 1fr)',
        gap: '8px',
        background: '#f8fafc',
        borderRadius: '10px',
        padding: '10px',
        marginBottom: '1rem'
    },
    specLabel: {
        display: 'block',
        fontSize: '10px',
        fontWeight: '600',
        color: '#94a3b8',
        textTransform: 'uppercase',
        marginBottom: '2px'
    },
    specValue: {
        display: 'block',
        fontSize: '13px',
        fontWeight: '700',
        color: '#334155'
    },
    detailsTags: {
        marginTop: '0.5rem'
    },
    tagsContainer: {
        display: 'flex',
        gap: '6px',
        flexWrap: 'wrap'
    },
    tagBadge: {
        fontSize: '11px',
        fontWeight: '600',
        padding: '4px 10px',
        borderRadius: '6px',
    },
    modalReviewsCol: {
        width: '60%',
        padding: '1.5rem',
        overflowY: 'auto',
        display: 'flex',
        flexDirection: 'column',
        gap: '1.25rem',
        background: '#fafbfc'
    },
    reviewsHeading: {
        fontSize: '15px',
        fontWeight: '800',
        color: '#0f172a',
        textAlign: 'left',
        margin: 0
    },
    reviewForm: {
        background: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: '12px',
        padding: '1.25rem',
        textAlign: 'left',
        boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
    },
    writeReviewTitle: {
        fontSize: '13px',
        fontWeight: '700',
        color: '#0f172a',
        marginBottom: '10px'
    },
    reviewFormRow: {
        display: 'grid',
        gridTemplateColumns: '1fr',
        gap: '10px',
        marginBottom: '10px'
    },
    reviewGroup: {
        display: 'flex',
        flexDirection: 'column',
        gap: '4px',
        marginBottom: '8px'
    },
    reviewLabel: {
        fontSize: '11px',
        fontWeight: '600',
        color: '#475569'
    },
    reviewSelect: {
        padding: '8px 10px',
        border: '1px solid #cbd5e1',
        borderRadius: '8px',
        fontSize: '13px',
        background: '#ffffff',
        outline: 'none'
    },
    reviewTextarea: {
        padding: '10px',
        border: '1px solid #cbd5e1',
        borderRadius: '8px',
        fontSize: '13px',
        outline: 'none',
        resize: 'none',
        fontFamily: 'inherit'
    },
    btnSubmitReview: {
        padding: '8px 14px',
        background: '#4f46e5',
        color: '#ffffff',
        border: 'none',
        borderRadius: '8px',
        fontSize: '12px',
        fontWeight: '600',
        cursor: 'pointer',
    },
    reviewsListContainer: {
        display: 'flex',
        flexDirection: 'column',
        gap: '10px',
        maxHeight: '400px',
        overflowY: 'auto'
    },
    loadingReviews: {
        fontSize: '13px',
        color: '#64748b',
        textAlign: 'center'
    },
    emptyReviews: {
        fontSize: '13px',
        color: '#94a3b8',
        textAlign: 'center',
        padding: '2rem'
    },
    reviewItem: {
        background: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: '10px',
        padding: '1rem',
        textAlign: 'left',
        boxShadow: '0 1px 2px rgba(0,0,0,0.01)'
    },
    reviewHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        marginBottom: '4px'
    },
    reviewerName: {
        fontSize: '13px',
        fontWeight: '700',
        color: '#0f172a'
    },
    reviewStars: {
        fontSize: '12px'
    },
    reviewText: {
        fontSize: '13px',
        color: '#475569',
        margin: '0 0 6px',
        lineHeight: '1.4'
    },
    reviewTime: {
        fontSize: '10px',
        color: '#94a3b8'
    }
};