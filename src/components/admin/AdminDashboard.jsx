import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { isSupabaseConfigured, supabase } from '../../utils/supabaseClient';

const STORAGE_BUCKET = 'laptop-images';
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

const emptyForm = {
    name: '',
    brand: '',
    price: '',
    stock: '',
    description: '',
    image_url: '',
};

function getUserRole(session) {
    return session?.user?.app_metadata?.role || null;
}

function extractGoogleDriveFileId(rawUrl) {
    if (!rawUrl) {
        return null;
    }

    try {
        const url = new URL(rawUrl.trim());
        const filePathMatch = url.pathname.match(/\/file\/d\/([^/]+)/);
        if (filePathMatch?.[1]) {
            return filePathMatch[1];
        }

        const queryId = url.searchParams.get('id');
        return queryId || null;
    } catch (_error) {
        return null;
    }
}

function AdminDashboard() {
    const [laptops, setLaptops] = useState([]);
    const [loading, setLoading] = useState(false);
    const [uploadingImage, setUploadingImage] = useState(false);
    const [checkingAuth, setCheckingAuth] = useState(true);
    const [error, setError] = useState(null);
    const [notice, setNotice] = useState(null);
    const [googleDriveUrl, setGoogleDriveUrl] = useState('');
    const [formData, setFormData] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const boot = async () => {
            if (!isSupabaseConfigured || !supabase) {
                setError('Supabase is not configured. Add environment variables before using the admin dashboard.');
                setCheckingAuth(false);
                return;
            }

            const { data, error: sessionError } = await supabase.auth.getSession();
            if (sessionError) {
                setError(sessionError.message);
                setCheckingAuth(false);
                return;
            }

            const role = getUserRole(data.session);
            if (!data.session || role !== 'admin') {
                navigate('/admin/login');
                return;
            }

            setCheckingAuth(false);
            fetchLaptops();
        };

        boot();
    }, [navigate]);

    const fetchLaptops = async () => {
        if (!supabase) {
            return;
        }

        try {
            setLoading(true);
            setError(null);
            const { data, error: fetchError } = await supabase
                .from('laptops')
                .select('*')
                .order('created_at', { ascending: false });

            if (fetchError) {
                throw fetchError;
            }

            setLaptops(data || []);
        } catch (fetchError) {
            setError(fetchError.message || 'Unable to fetch laptops');
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (event) => {
        const { name, value } = event.target;
        setFormData((previousData) => ({
            ...previousData,
            [name]: value,
        }));
    };

    const resetForm = () => {
        setFormData(emptyForm);
        setEditingId(null);
        setGoogleDriveUrl('');
        setNotice(null);
    };

    const handleUseGoogleDriveLink = () => {
        const trimmedDriveUrl = googleDriveUrl.trim();
        if (!trimmedDriveUrl) {
            setError('Please paste a Google Drive link first.');
            return;
        }

        const fileId = extractGoogleDriveFileId(trimmedDriveUrl);
        if (!fileId) {
            setError('Could not read file ID from this Drive link. Use a share link like /file/d/<id>/view.');
            return;
        }

        const directDriveUrl = `https://drive.google.com/uc?export=view&id=${fileId}`;
        setFormData((previousData) => ({
            ...previousData,
            image_url: directDriveUrl,
        }));
        setError(null);
        setNotice('Google Drive link attached. Ensure the file is shared as "Anyone with the link can view".');
    };

    const handleImageUpload = async (event) => {
        const file = event.target.files?.[0];
        event.target.value = '';

        if (!file) {
            return;
        }

        if (!supabase) {
            setError('Supabase is not configured.');
            return;
        }

        if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
            setError('Please upload a JPG, PNG, or WebP image.');
            return;
        }

        if (file.size > MAX_IMAGE_SIZE_BYTES) {
            setError('Image size must be 5 MB or less.');
            return;
        }

        try {
            setUploadingImage(true);
            setError(null);
            setNotice(null);

            const fileExt = file.name.includes('.') ? file.name.split('.').pop().toLowerCase() : 'jpg';
            const fileBase = file.name
                .replace(/\.[^/.]+$/, '')
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, '-')
                .replace(/(^-|-$)/g, '')
                .slice(0, 40) || 'laptop-image';

            const filePath = `uploads/${Date.now()}-${fileBase}.${fileExt}`;

            const { error: uploadError } = await supabase.storage
                .from(STORAGE_BUCKET)
                .upload(filePath, file, { cacheControl: '3600', upsert: false });

            if (uploadError) {
                throw uploadError;
            }

            const { data: publicUrlData } = supabase.storage
                .from(STORAGE_BUCKET)
                .getPublicUrl(filePath);

            setFormData((previousData) => ({
                ...previousData,
                image_url: publicUrlData.publicUrl,
            }));
            setNotice('Image uploaded successfully.');
        } catch (uploadError) {
            setError(
                `${uploadError.message}. Make sure bucket "${STORAGE_BUCKET}" exists, is public, and allows authenticated uploads.`,
            );
        } finally {
            setUploadingImage(false);
        }
    };

    const handleSaveLaptop = async (event) => {
        event.preventDefault();
        if (!supabase) {
            return;
        }

        const payload = {
            name: formData.name.trim(),
            brand: formData.brand.trim(),
            price: Number(formData.price),
            stock: Number(formData.stock),
            description: formData.description.trim() || null,
            image_url: formData.image_url.trim() || null,
        };

        if (!payload.name || !payload.brand || Number.isNaN(payload.price) || Number.isNaN(payload.stock)) {
            setError('Please provide valid name, brand, price, and stock values.');
            return;
        }

        try {
            setLoading(true);
            setError(null);

            if (editingId) {
                const { error: updateError } = await supabase
                    .from('laptops')
                    .update(payload)
                    .eq('id', editingId);

                if (updateError) {
                    throw updateError;
                }
            } else {
                const { error: insertError } = await supabase
                    .from('laptops')
                    .insert([payload]);

                if (insertError) {
                    throw insertError;
                }
            }

            resetForm();
            setNotice(editingId ? 'Laptop updated successfully.' : 'Laptop added successfully.');
            await fetchLaptops();
        } catch (saveError) {
            setError(saveError.message || 'Unable to save laptop');
        } finally {
            setLoading(false);
        }
    };

    const handleEditLaptop = (laptop) => {
        setEditingId(laptop.id);
        setFormData({
            name: laptop.name || '',
            brand: laptop.brand || '',
            price: laptop.price ?? '',
            stock: laptop.stock ?? '',
            description: laptop.description || '',
            image_url: laptop.image_url || '',
        });
        setGoogleDriveUrl('');
        setNotice('Editing existing laptop.');
    };

    const handleDeleteLaptop = async (id) => {
        if (!supabase) {
            return;
        }

        if (!window.confirm('Delete this laptop from inventory?')) {
            return;
        }

        try {
            setLoading(true);
            setError(null);
            const { error: deleteError } = await supabase
                .from('laptops')
                .delete()
                .eq('id', id);

            if (deleteError) {
                throw deleteError;
            }

            await fetchLaptops();
        } catch (deleteErr) {
            setError(deleteErr.message || 'Unable to delete laptop');
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = async () => {
        if (supabase) {
            await supabase.auth.signOut();
        }
        navigate('/admin/login');
    };

    if (checkingAuth) {
        return <div className="auth-page"><div className="auth-card"><p>Checking access...</p></div></div>;
    }

    return (
        <div className="admin-dashboard">
            <header className="admin-header">
                <h1>Admin Dashboard</h1>
                <button type="button" className="btn btn-outline" onClick={handleLogout}>Logout</button>
            </header>

            {error && <div className="status-message status-error">{error}</div>}
            {notice && <div className="status-message status-notice">{notice}</div>}

            <section className="admin-panel">
                <h2>{editingId ? 'Edit Laptop' : 'Add New Laptop'}</h2>
                <form onSubmit={handleSaveLaptop} className="admin-form">
                    <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        placeholder="Laptop Name"
                        required
                    />
                    <input
                        type="text"
                        name="brand"
                        value={formData.brand}
                        onChange={handleInputChange}
                        placeholder="Brand"
                        required
                    />
                    <input
                        type="number"
                        name="price"
                        value={formData.price}
                        onChange={handleInputChange}
                        placeholder="Price (INR)"
                        required
                    />
                    <input
                        type="number"
                        name="stock"
                        value={formData.stock}
                        onChange={handleInputChange}
                        placeholder="Stock Count"
                        required
                    />
                    <input
                        type="url"
                        name="image_url"
                        value={formData.image_url}
                        onChange={handleInputChange}
                        placeholder="Image URL (optional)"
                    />
                    <div className="image-tools">
                        <div className="image-upload-row">
                            <input
                                type="file"
                                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                                onChange={handleImageUpload}
                                disabled={loading || uploadingImage}
                            />
                            <span className="helper-text">
                                {uploadingImage ? 'Uploading image...' : 'Upload JPG, PNG, or WebP (max 5 MB)'}
                            </span>
                        </div>
                        <div className="image-drive-row">
                            <input
                                type="url"
                                value={googleDriveUrl}
                                onChange={(event) => setGoogleDriveUrl(event.target.value)}
                                placeholder="Google Drive share link (optional)"
                            />
                            <button
                                type="button"
                                className="btn btn-outline"
                                onClick={handleUseGoogleDriveLink}
                            >
                                Use Drive Link
                            </button>
                        </div>
                        {formData.image_url && (
                            <div className="image-preview-wrap">
                                <img src={formData.image_url} alt="Laptop preview" className="image-preview" />
                            </div>
                        )}
                    </div>
                    <textarea
                        name="description"
                        value={formData.description}
                        onChange={handleInputChange}
                        placeholder="Description (optional)"
                        rows={3}
                    />
                    <div className="admin-actions">
                        <button type="submit" className="btn btn-primary" disabled={loading || uploadingImage}>
                            {loading ? 'Saving...' : editingId ? 'Update Laptop' : 'Add Laptop'}
                        </button>
                        {editingId && (
                            <button type="button" className="btn btn-secondary" onClick={resetForm}>
                                Cancel Edit
                            </button>
                        )}
                    </div>
                </form>
            </section>

            <section className="admin-panel">
                <h2>Current Inventory</h2>
                <div className="table-wrap">
                    <table className="admin-table">
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Brand</th>
                                <th>Price</th>
                                <th>Stock</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {laptops.map((laptop) => (
                                <tr key={laptop.id}>
                                    <td>{laptop.name}</td>
                                    <td>{laptop.brand}</td>
                                    <td>₹{Number(laptop.price).toLocaleString('en-IN')}</td>
                                    <td>{laptop.stock}</td>
                                    <td className="row-actions">
                                        <button type="button" className="btn btn-outline" onClick={() => handleEditLaptop(laptop)}>Edit</button>
                                        <button type="button" className="btn btn-secondary" onClick={() => handleDeleteLaptop(laptop.id)}>Delete</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {!loading && laptops.length === 0 && (
                        <p className="status-message">No laptops found in the database.</p>
                    )}
                </div>
            </section>
        </div>
    );
}

export default AdminDashboard;
