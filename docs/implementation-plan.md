# Implementation Plan: Scaling Hi-5 to a Subscriber-Publisher Model

## **1. Overview**
This document outlines the steps to scale the Hi-5 static website into a dynamic system with:
- **Subscriber Model**: Login-free access for customers to view laptop stock.
- **Publisher Model**: Secure role-based access for admins to manage laptop data.

### **Tech Stack**
| Component       | Technology          | Purpose                                  |
|-----------------|---------------------|------------------------------------------|
| Frontend        | React (Vite)        | UI for customers and admins.             |
| Backend         | Supabase            | Database, authentication, and APIs.      |
| Authentication  | Supabase Auth       | Secure admin login.                      |
| Database        | PostgreSQL (Supabase)| Store laptop data and admin credentials. |
| Storage         | Supabase Storage    | Store laptop images.                     |
| Realtime        | Supabase Realtime   | Live updates for customers.              |

---

## **2. Phase 1: Setup Supabase**

### **2.1. Create a Supabase Project**
1. Go to [Supabase Dashboard](https://app.supabase.com/) and create a new project.
2. Note the **Project URL** and **anon/public API key** (found in `Project Settings > API`).

### **2.2. Configure the Database**

#### **Create Tables**

1. **`laptops` Table**:
   ```sql
   CREATE TABLE laptops (
     id SERIAL PRIMARY KEY,
     name TEXT NOT NULL,
     brand TEXT NOT NULL,
     price NUMERIC NOT NULL,
     stock INTEGER NOT NULL,
     image_url TEXT,
     description TEXT,
     created_at TIMESTAMP DEFAULT NOW(),
     updated_at TIMESTAMP DEFAULT NOW()
   );
   ```

2. **Enable RLS on `laptops` Table**:
   ```sql
   ALTER TABLE laptops ENABLE ROW LEVEL SECURITY;
   ```

3. **Create Policies for `laptops` Table**:
   ```sql
   -- Policy: Allow public read access
   CREATE POLICY "Allow public read access"
   ON laptops
   FOR SELECT
   USING (true);

   -- Policy: Allow admin full access
   CREATE POLICY "Allow admin full access"
   ON laptops
   FOR ALL
   USING (auth.role() = 'authenticated' AND auth.jwt() ->> 'role' = 'admin');
   ```

### **2.3. Enable Authentication**

1. Go to `Authentication > Providers` in Supabase dashboard.
2. Enable **Email/Password** provider.
3. Configure JWT settings:
   - Go to `Authentication > JWT Templates`.
   - Add a custom JWT claim for role:
     ```json
     {
       "role": "admin"
     }
     ```

### **2.4. Set Up Storage (Optional)**

1. Go to `Storage > Buckets` and create a bucket named `laptop-images`.
2. Set the bucket to private initially.
3. Create policies for read/write access.

---

## **3. Phase 2: Frontend Setup**

### **3.1. Install Dependencies**

```bash
npm install @supabase/supabase-js react-router-dom
```

### **3.2. Create Environment Variables**

Create `.env` in the root directory:
```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### **3.3. Initialize Supabase Client**

Create `src/utils/supabaseClient.js`:
```javascript
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
```

---

## **4. Phase 3: Component Changes**

### **4.1. Update Laptops Component** (`src/components/Laptops.jsx`)

Replace static import with API call:

```javascript
import { useEffect, useState } from 'react';
import { supabase } from '../utils/supabaseClient';
import LaptopCard from './LaptopCard';

export default function Laptops() {
  const [laptops, setLaptops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchLaptops();

    // Subscribe to realtime updates
    const subscription = supabase
      .channel('laptops')
      .on('*', (payload) => {
        console.log('Laptop data changed:', payload);
        fetchLaptops(); // Refetch on changes
      })
      .subscribe();

    return () => subscription.unsubscribe();
  }, []);

  const fetchLaptops = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('laptops')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setLaptops(data || []);
    } catch (error) {
      setError(error.message);
      console.error('Error fetching laptops:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div className="laptops-container">
      <h1>Available Laptops</h1>
      <div className="laptop-grid">
        {laptops.map((laptop) => (
          <LaptopCard key={laptop.id} laptop={laptop} />
        ))}
      </div>
    </div>
  );
}
```

### **4.2. Create Admin Login Component** (`src/components/AdminLogin.jsx`)

```javascript
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../utils/supabaseClient';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      setError(null);

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;

      // Verify user has admin role
      const session = data.session;
      const userRole = session.user.user_metadata?.role;

      if (userRole !== 'admin') {
        throw new Error('Only admins can access this area');
      }

      navigate('/admin/dashboard');
    } catch (error) {
      setError(error.message);
      console.error('Login error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <h1>Admin Login</h1>
      <form onSubmit={handleLogin}>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Email"
          required
        />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          required
        />
        {error && <p className="error">{error}</p>}
        <button type="submit" disabled={loading}>
          {loading ? 'Logging in...' : 'Login'}
        </button>
      </form>
    </div>
  );
}
```

### **4.3. Create Admin Dashboard Component** (`src/components/AdminDashboard.jsx`)

```javascript
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../utils/supabaseClient';

export default function AdminDashboard() {
  const [laptops, setLaptops] = useState([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    brand: '',
    price: '',
    stock: '',
    description: '',
    image_url: '',
  });
  const [editingId, setEditingId] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    fetchLaptops();
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) {
      navigate('/admin/login');
    }
  };

  const fetchLaptops = async () => {
    try {
      const { data, error } = await supabase
        .from('laptops')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setLaptops(data || []);
    } catch (error) {
      console.error('Error fetching laptops:', error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleAddLaptop = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);

      if (editingId) {
        // Update existing laptop
        const { error } = await supabase
          .from('laptops')
          .update(formData)
          .eq('id', editingId);

        if (error) throw error;
        setEditingId(null);
      } else {
        // Add new laptop
        const { error } = await supabase
          .from('laptops')
          .insert([formData]);

        if (error) throw error;
      }

      // Reset form
      setFormData({
        name: '',
        brand: '',
        price: '',
        stock: '',
        description: '',
        image_url: '',
      });

      fetchLaptops();
    } catch (error) {
      console.error('Error saving laptop:', error);
      alert('Error saving laptop: ' + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEditLaptop = (laptop) => {
    setFormData(laptop);
    setEditingId(laptop.id);
  };

  const handleDeleteLaptop = async (id) => {
    if (!confirm('Are you sure you want to delete this laptop?')) return;

    try {
      const { error } = await supabase
        .from('laptops')
        .delete()
        .eq('id', id);

      if (error) throw error;
      fetchLaptops();
    } catch (error) {
      console.error('Error deleting laptop:', error);
      alert('Error deleting laptop: ' + error.message);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  return (
    <div className="admin-dashboard">
      <header>
        <h1>Admin Dashboard</h1>
        <button onClick={handleLogout}>Logout</button>
      </header>

      <section className="form-section">
        <h2>{editingId ? 'Edit Laptop' : 'Add New Laptop'}</h2>
        <form onSubmit={handleAddLaptop}>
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
            placeholder="Price"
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
          <textarea
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            placeholder="Description"
          />
          <input
            type="text"
            name="image_url"
            value={formData.image_url}
            onChange={handleInputChange}
            placeholder="Image URL"
          />
          <button type="submit" disabled={loading}>
            {loading ? 'Saving...' : editingId ? 'Update Laptop' : 'Add Laptop'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={() => {
                setEditingId(null);
                setFormData({
                  name: '',
                  brand: '',
                  price: '',
                  stock: '',
                  description: '',
                  image_url: '',
                });
              }}
            >
              Cancel
            </button>
          )}
        </form>
      </section>

      <section className="laptops-list">
        <h2>Current Laptops</h2>
        <table>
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
                <td>${laptop.price}</td>
                <td>{laptop.stock}</td>
                <td>
                  <button onClick={() => handleEditLaptop(laptop)}>Edit</button>
                  <button onClick={() => handleDeleteLaptop(laptop.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
```

### **4.4. Create Protected Route Component** (`src/components/ProtectedRoute.jsx`)

```javascript
import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { supabase } from '../utils/supabaseClient';

export default function ProtectedRoute({ children }) {
  const [isAuthenticated, setIsAuthenticated] = useState(null);

  useEffect(() => {
    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setIsAuthenticated(!!session);
    };

    checkAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, session) => {
        setIsAuthenticated(!!session);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  if (isAuthenticated === null) {
    return <div>Loading...</div>;
  }

  return isAuthenticated ? children : <Navigate to="/admin/login" />;
}
```

### **4.5. Update App.jsx**

```javascript
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Hero from './components/Hero';
import Services from './components/Services';
import Laptops from './components/Laptops';
import Contact from './components/Contact';
import AdminLogin from './components/AdminLogin';
import AdminDashboard from './components/AdminDashboard';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Hero />} />
        <Route path="/services" element={<Services />} />
        <Route path="/laptops" element={<Laptops />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;
```

---

## **5. Phase 4: Testing**

### **5.1. Test Customer Flow**
- Visit `/laptops` → Verify laptops load from database.
- Check realtime updates by adding a laptop via admin dashboard.

### **5.2. Test Admin Flow**
- Visit `/admin/login` → Log in with admin credentials.
- Add/Update/Delete laptops.
- Verify changes appear on `/laptops`.

### **5.3. Test Security**
- Try accessing `/admin/dashboard` without login → Should redirect to login.
- Verify unauthenticated users cannot modify data.

---

## **6. Deployment**

### **6.1. Frontend Deployment**
- Deploy to Vercel, Netlify, or GitHub Pages.
- Add environment variables in deployment platform.

### **6.2. Supabase Configuration**
- Enable CORS: `Project Settings > API > CORS`.
- Add your frontend URL to allowed origins.

---

## **7. Migration Strategy**

### **7.1. Migrate Existing Data**
1. Export data from `src/data/laptops.js`.
2. Insert into Supabase `laptops` table using Supabase dashboard or API.

### **7.2. Create Admin Accounts**
- Use Supabase Auth dashboard to create admin user accounts.
- Ensure users have the `admin` role in their JWT claims.

---

## **8. Future Enhancements**

1. **Image Upload**: Implement image upload to Supabase Storage.
2. **Stock Notifications**: Send email alerts when stock is low.
3. **Analytics**: Track laptop views and purchases.
4. **Search & Filters**: Add search and filtering for laptops.
5. **Pagination**: Implement pagination for laptop listings.

---

## **9. Troubleshooting**

| Issue | Solution |
|-------|----------|
| CORS Errors | Configure CORS in Supabase `Project Settings > API`. |
| Authentication Fails | Verify JWT claims include `role: admin`. |
| Realtime Not Working | Ensure Realtime is enabled in Supabase project. |
| RLS Policy Errors | Check that policies allow appropriate access. |

---

## **10. Quick Start Commands**

```bash
# Install dependencies
npm install @supabase/supabase-js react-router-dom

# Run development server
npm run dev

# Build for production
npm run build
```

---

**End of Implementation Plan**
