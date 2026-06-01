import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { isSupabaseConfigured, supabase } from '../../utils/supabaseClient';

function getUserRole(session) {
    return session?.user?.app_metadata?.role || session?.user?.user_metadata?.role || null;
}

function ProtectedRoute({ children }) {
    const [authState, setAuthState] = useState('checking');

    useEffect(() => {
        let isMounted = true;

        const checkAuth = async () => {
            if (!isSupabaseConfigured || !supabase) {
                if (isMounted) {
                    setAuthState('denied');
                }
                return;
            }

            const { data } = await supabase.auth.getSession();
            const role = getUserRole(data.session);
            if (isMounted) {
                setAuthState(data.session && role === 'admin' ? 'allowed' : 'denied');
            }
        };

        checkAuth();

        if (!supabase) {
            return () => {
                isMounted = false;
            };
        }

        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            const role = getUserRole(session);
            setAuthState(session && role === 'admin' ? 'allowed' : 'denied');
        });

        return () => {
            isMounted = false;
            subscription.unsubscribe();
        };
    }, []);

    if (authState === 'checking') {
        return <div className="status-message">Checking admin session...</div>;
    }

    if (authState === 'denied') {
        return <Navigate to="/admin/login" replace />;
    }

    return children;
}

export default ProtectedRoute;
