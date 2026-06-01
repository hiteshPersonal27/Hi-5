import { useEffect, useState } from 'react';
import LaptopCard from './LaptopCard';
import laptopsData from '../data/laptops';
import { isSupabaseConfigured, supabase } from '../utils/supabaseClient';

/**
 * Laptops Component
 * Displays all laptops in a grid layout
 * Handles empty state gracefully
 */
function Laptops() {
    const isDevelopment = import.meta.env.DEV;
    const [laptops, setLaptops] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [notice, setNotice] = useState(null);

    useEffect(() => {
        let isMounted = true;

        const fetchLaptops = async () => {
            if (!isSupabaseConfigured || !supabase) {
                if (isMounted) {
                    if (isDevelopment) {
                        setNotice('Supabase is not configured yet. Showing local laptop data.');
                        setLaptops(laptopsData);
                    } else {
                        setNotice('Inventory is temporarily unavailable. Please contact us on WhatsApp for the latest stock.');
                        setLaptops([]);
                    }
                    setLoading(false);
                }
                return;
            }

            try {
                setLoading(true);
                const { data, error: fetchError } = await supabase
                    .from('laptops')
                    .select('*')
                    .order('created_at', { ascending: false });

                if (fetchError) {
                    throw fetchError;
                }

                if (isMounted) {
                    setLaptops(data || []);
                    setError(null);
                    setNotice(null);
                }
            } catch (fetchError) {
                console.error('Error fetching laptops:', fetchError);

                if (isMounted) {
                    if (isDevelopment) {
                        setError(fetchError.message || 'Failed to fetch laptops');
                        setNotice('Showing local backup data because live inventory is unavailable.');
                        setLaptops(laptopsData);
                    } else {
                        setError(null);
                        setNotice('Inventory is temporarily unavailable. Please contact us on WhatsApp for the latest stock.');
                        setLaptops([]);
                    }
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        fetchLaptops();

        if (!isSupabaseConfigured || !supabase) {
            return () => {
                isMounted = false;
            };
        }

        const channel = supabase
            .channel('laptops-changes')
            .on(
                'postgres_changes',
                { event: '*', schema: 'public', table: 'laptops' },
                () => {
                    fetchLaptops();
                },
            )
            .subscribe();

        return () => {
            isMounted = false;
            supabase.removeChannel(channel);
        };
    }, []);

    return (
        <section className="laptops" id="laptops">
            <div className="section-header">
                <h2 className="section-title">Laptops for Sale</h2>
                <p className="section-subtitle">Quality laptops at the best prices - New, Imported & Pre-owned</p>
            </div>

            {loading && (
                <div className="status-message">Loading laptops...</div>
            )}

            {!loading && error && (
                <div className="status-message status-error">
                    Error: {error}
                </div>
            )}

            {!loading && notice && (
                <div className="status-message status-notice">
                    {notice}
                </div>
            )}

            {!loading && laptops.length === 0 ? (
                /* Empty State */
                <div className="empty-state">
                    <span className="empty-icon">📦</span>
                    <h3>No Laptops Available</h3>
                    <p>Check back soon or contact us on WhatsApp for latest arrivals!</p>
                </div>
            ) : null}

            {!loading && laptops.length > 0 ? (
                /* Laptop Grid */
                <div className="laptops-grid">
                    {laptops.map((laptop) => (
                        <LaptopCard key={laptop.id} laptop={laptop} />
                    ))}
                </div>
            ) : null}
        </section>
    );
}

export default Laptops;
