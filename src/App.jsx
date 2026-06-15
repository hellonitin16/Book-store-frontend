import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Books from './pages/Books';
import BookDetails from './pages/BookDetails';
import BookForm from './pages/BookForm';
import Authors from './pages/Authors';
import Purchases from './pages/Purchases';
import Cart from './pages/Cart';
import Profile from './pages/Profile';

function PrivateRoute({ children, allowedRoles }) {
  const token = localStorage.getItem('token');
  if (!token) return <Navigate to="/login" />;

  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(window.atob(base64).split('').map(function(c) {
        return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
    const user = JSON.parse(jsonPayload);

    if (allowedRoles && !allowedRoles.includes(user.role)) {
      return <Navigate to="/books" />;
    }
  } catch (e) {
    return <Navigate to="/login" />;
  }

  return children;
}

function Layout({ children }) {
  return (
    <div style={{ minHeight: '100vh', background: '#f8fafc', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        {children}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/books" element={<PrivateRoute><Layout><Books /></Layout></PrivateRoute>} />
        <Route path="/books/new" element={<PrivateRoute allowedRoles={['author']}><Layout><BookForm /></Layout></PrivateRoute>} />
        <Route path="/books/:id" element={<PrivateRoute><Layout><BookDetails /></Layout></PrivateRoute>} />
        <Route path="/books/:id/edit" element={<PrivateRoute allowedRoles={['author']}><Layout><BookForm /></Layout></PrivateRoute>} />
        <Route path="/authors" element={<PrivateRoute allowedRoles={['user']}><Layout><Authors /></Layout></PrivateRoute>} />
        <Route path="/purchases" element={<PrivateRoute allowedRoles={['user']}><Layout><Purchases /></Layout></PrivateRoute>} />
        <Route path="/cart" element={<PrivateRoute allowedRoles={['user']}><Layout><Cart /></Layout></PrivateRoute>} />
        <Route path="/profile" element={<PrivateRoute><Layout><Profile /></Layout></PrivateRoute>} />
        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </BrowserRouter>
  );
}