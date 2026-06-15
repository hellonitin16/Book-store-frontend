import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import API from '../api/axios';
import { ArrowLeft } from '@phosphor-icons/react';

export default function BookForm() {
    const navigate = useNavigate();
    const { id } = useParams(); // if present, we're editing
    const isEditing = !!id;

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
    const [loading, setLoading] = useState(isEditing);

    useEffect(() => {
        if (isEditing) {
            loadBook();
        }
    }, [id]);

    const showAlert = (msg, type = 'error') => {
        setAlert({ msg, type });
        setTimeout(() => setAlert({ msg: '', type: '' }), 4000);
    };

    const loadBook = async () => {
        try {
            const res = await API.get(`/books/${id}`);
            const book = res.data;
            setForm({
                book_name: book.book_name,
                price: book.price,
                photo_url: book.photo_url || '',
                tags: book.tags ? book.tags.join(', ') : '',
                number_of_pages: book.number_of_pages || '',
                age_group: book.age_group || '',
                language: book.language || ''
            });
        } catch (e) {
            showAlert('Failed to load book data.');
        } finally {
            setLoading(false);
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
            if (isEditing) {
                await API.put(`/books/${id}`, payload);
                showAlert('Book successfully updated!', 'success');
            } else {
                await API.post('/books', payload);
                showAlert('Book successfully added!', 'success');
            }
            setTimeout(() => navigate('/books'), 1000);
        } catch (e) {
            showAlert(e.response?.data?.message || e.response?.data?.error || 'Something went wrong.');
        }
    };

    if (loading) {
        return (
            <div style={styles.page} className="app-container animate-fade-in">
                <div className="skeleton" style={{ width: '100px', height: '14px', marginBottom: '2rem', display: 'block' }}></div>
                <div style={styles.formCard}>
                    <div className="skeleton" style={{ width: '200px', height: '20px', marginBottom: '1.5rem', display: 'block' }}></div>
                    <div style={styles.formGrid}>
                        {[1, 2, 3, 4, 5, 6].map(i => (
                            <div key={i} style={styles.formGroup}>
                                <div className="skeleton" style={{ width: '80px', height: '10px', marginBottom: '8px', display: 'block' }}></div>
                                <div className="skeleton" style={{ width: '100%', height: '36px', borderRadius: '8px', display: 'block' }}></div>
                            </div>
                        ))}
                    </div>
                </div>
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

            <div style={styles.formCard}>
                <h2 style={styles.formTitle}>{isEditing ? 'Modify Publication Metadata' : 'Publish New Book'}</h2>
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
                            {isEditing ? 'Save Changes' : 'Publish'}
                        </button>
                        <button style={styles.btnSecondary} type="button" onClick={() => navigate('/books')}>
                            Cancel
                        </button>
                    </div>
                </form>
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
    formCard: {
        background: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: '20px',
        maxWidth: '700px',
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.02)',
        padding: '2.5rem 2rem',
        boxSizing: 'border-box',
    },
    formTitle: {
        fontSize: '22px',
        fontWeight: '800',
        color: '#030056',
        fontFamily: 'Lora, Georgia, serif',
        marginBottom: '1.5rem',
        marginTop: 0,
    },
    formElement: {
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
    },
    formGrid: {
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '1rem',
        textAlign: 'left',
    },
    formGroup: {
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
    },
    formLabel: {
        fontSize: '11px',
        fontWeight: '700',
        color: '#475569',
    },
    formInput: {
        padding: '10px 12px',
        border: '1px solid #cbd5e1',
        borderRadius: '8px',
        fontSize: '13px',
        outline: 'none',
        transition: 'all 0.15s ease',
        width: '100%',
        boxSizing: 'border-box',
        background: '#ffffff',
    },
    formActions: {
        display: 'flex',
        gap: '10px',
        marginTop: '0.5rem',
    },
    btnPrimary: {
        padding: '10px 20px',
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
    btnSecondary: {
        padding: '10px 20px',
        background: '#ffffff',
        color: '#475569',
        border: '1px solid #cbd5e1',
        borderRadius: '10px',
        fontSize: '14px',
        fontWeight: '600',
        cursor: 'pointer',
        transition: 'all 0.2s',
    },
};
