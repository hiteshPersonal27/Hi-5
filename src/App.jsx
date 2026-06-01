import { BrowserRouter as Router, NavLink, Navigate, Route, Routes } from 'react-router-dom';
import Hero from './components/Hero';
import Services from './components/Services';
import Laptops from './components/Laptops';
import Contact from './components/Contact';
import WhatsAppButton from './components/WhatsAppButton';
import AdminLogin from './components/admin/AdminLogin';
import AdminDashboard from './components/admin/AdminDashboard';
import ProtectedRoute from './components/admin/ProtectedRoute';
import config from './config';

function PublicLayout({ children }) {
    return (
        <div className="app">
            <nav className="navbar">
                <div className="nav-brand">{config.shopName}</div>
                <ul className="nav-links">
                    <li><NavLink to="/">Home</NavLink></li>
                    <li><NavLink to="/services">Services</NavLink></li>
                    <li><NavLink to="/laptops">Laptops</NavLink></li>
                    <li><NavLink to="/contact">Contact</NavLink></li>
                    <li><NavLink to="/admin/login">Admin</NavLink></li>
                </ul>
                <button className="mobile-menu-btn" aria-label="Toggle menu">
                    ☰
                </button>
            </nav>

            <main>{children}</main>

            <footer className="footer">
                <div className="footer-content">
                    <p>&copy; 2026 {config.shopName}. All rights reserved.</p>
                    <p>Crafted with ❤️ for quality tech solutions</p>
                </div>
            </footer>

            <WhatsAppButton />
        </div>
    );
}

function HomePage() {
    return (
        <>
            <Hero />
            <Services />
            <Laptops />
            <Contact />
        </>
    );
}

function App() {
    return (
        <Router>
            <Routes>
                <Route
                    path="/"
                    element={(
                        <PublicLayout>
                            <HomePage />
                        </PublicLayout>
                    )}
                />
                <Route
                    path="/services"
                    element={(
                        <PublicLayout>
                            <Services />
                        </PublicLayout>
                    )}
                />
                <Route
                    path="/laptops"
                    element={(
                        <PublicLayout>
                            <Laptops />
                        </PublicLayout>
                    )}
                />
                <Route
                    path="/contact"
                    element={(
                        <PublicLayout>
                            <Contact />
                        </PublicLayout>
                    )}
                />
                <Route path="/admin/login" element={<AdminLogin />} />
                <Route
                    path="/admin/dashboard"
                    element={(
                        <ProtectedRoute>
                            <AdminDashboard />
                        </ProtectedRoute>
                    )}
                />
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </Router>
    );
}

export default App;
