import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { isSupabaseConfigured, supabase } from '../../utils/supabaseClient';

function AdminLogin() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (event) => {
        event.preventDefault();

        if (!isSupabaseConfigured || !supabase) {
            setError('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.');
            return;
        }

        try {
            setLoading(true);
            setError(null);

            const { data, error: loginError } = await supabase.auth.signInWithPassword({
                email,
                password,
            });

            if (loginError) {
                throw loginError;
            }

            const role = data?.session?.user?.app_metadata?.role;
            if (role !== 'admin') {
                await supabase.auth.signOut();
                throw new Error('Only admins can access this area.');
            }

            navigate('/admin/dashboard');
        } catch (loginError) {
            setError(loginError.message || 'Unable to login');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card">
                <h1>Admin Login</h1>
                <p>Use your admin credentials to manage laptop stock.</p>
                <form onSubmit={handleLogin} className="auth-form">
                    <input
                        type="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        placeholder="Email"
                        required
                    />
                    <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        placeholder="Password"
                        required
                    />
                    <label className="auth-checkbox">
                        <input
                            type="checkbox"
                            checked={showPassword}
                            onChange={(event) => setShowPassword(event.target.checked)}
                        />
                        <span>Show password</span>
                    </label>
                    {error && <p className="status-message status-error">{error}</p>}
                    <button type="submit" className="btn btn-primary" disabled={loading}>
                        {loading ? 'Logging in...' : 'Login'}
                    </button>
                </form>
                <Link to="/" className="auth-link">Back to website</Link>
            </div>
        </div>
    );
}

export default AdminLogin;
