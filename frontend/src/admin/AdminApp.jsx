import { useEffect } from 'react';
import { useData } from '../context/DataContext';
import AdminAuth from './AdminAuth';
import AdminDashboard from './AdminDashboard';
import './admin.css';

export default function AdminApp({ onNavigateHome }) {
  const { currentUser } = useData();

  useEffect(() => {
    document.title = 'Divinity Pictures | Admin Portal';
    return () => {
      document.title = 'Divinity Pictures';
    };
  }, []);

  return (
    <div className="admin-portal-root">
      {!currentUser ? (
        <AdminAuth onNavigateHome={onNavigateHome} />
      ) : (
        <AdminDashboard onNavigateHome={onNavigateHome} />
      )}
    </div>
  );
}
