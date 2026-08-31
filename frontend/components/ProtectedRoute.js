import { useContext, useEffect } from 'react';
import { useRouter } from 'next/router';
import { AuthContext } from '../context/AuthContext';

export default function ProtectedRoute({ children, adminOnly = false }) {
  const { isAuthenticated, user, loading } = useContext(AuthContext);
  const router = useRouter();

  const role = user?.role?.toUpperCase();

  const isAdmin =
    role === 'ROLE_ADMIN' ||
    role === 'ADMIN';

  useEffect(() => {
    if (loading) return;

    // User is not logged in
    if (!isAuthenticated) {
      router.replace('/login');
      return;
    }

    // Admin-only page
    if (adminOnly && !isAdmin) {
      router.replace('/');
      return;
    }

    // Normal user page
    if (!adminOnly && isAdmin) {
      router.replace('/admin');
    }
  }, [loading, isAuthenticated, isAdmin, adminOnly, router]);

  // Don't render protected content while authentication is being checked
  if (
    loading ||
    !isAuthenticated ||
    (adminOnly && !isAdmin) ||
    (!adminOnly && isAdmin)
  ) {
    return (
      <div
        className="container"
        style={{
          minHeight: '60vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
        }}
      >
        <div>
          <h2>Checking authentication...</h2>
          <p>Please wait.</p>
        </div>
      </div>
    );
  }

  return children;
}