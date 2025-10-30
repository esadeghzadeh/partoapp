import { useState, useEffect } from 'react';

interface User {
  id: string;
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  phone?: string;
  email?: string;
  dateOfBirth?: Date | string;
  gender?: string;
  address?: string;
  emergencyContact?: string;
  bloodType?: string;
  allergies?: string;
  medications?: string;
  medicalHistory?: string;
  profileImageUrl?: string;
  userType?: string;
  approvalStatus?: string;
  isApproved?: boolean;
}

export function useAuth() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const authToken = localStorage.getItem('authToken');
        if (!authToken) {
          setUser(null);
          setIsAuthenticated(false);
          setIsLoading(false);
          return;
        }

        const response = await fetch('/api/auth/user', {
          headers: {
            'Authorization': `Bearer ${authToken}`
          }
        });
        
        if (response.ok) {
          const userData = await response.json();
          setUser(userData);
          setIsAuthenticated(true);
        } else {
          // Clear invalid token
          localStorage.removeItem('authToken');
          localStorage.removeItem('currentUser');
          localStorage.removeItem('isAuthenticated');
          setUser(null);
          setIsAuthenticated(false);
        }
      } catch (error) {
        console.error('Error checking auth:', error);
        setUser(null);
        setIsAuthenticated(false);
      } finally {
        setIsLoading(false);
      }
    };

    checkAuth();

    // Create custom event for manual refresh
    const handleAuthRefresh = () => {
      setIsLoading(true);
      checkAuth();
    };

    window.addEventListener('authRefresh', handleAuthRefresh);
    return () => window.removeEventListener('authRefresh', handleAuthRefresh);
  }, []);

  return {
    isAuthenticated,
    user,
    isLoading,
    refreshAuth: () => {
      setIsLoading(true);
      const checkAuth = async () => {
        try {
          const authToken = localStorage.getItem('authToken');
          if (!authToken) {
            setUser(null);
            setIsAuthenticated(false);
            setIsLoading(false);
            return;
          }

          const response = await fetch('/api/auth/user', {
            headers: {
              'Authorization': `Bearer ${authToken}`
            }
          });
          
          if (response.ok) {
            const userData = await response.json();
            setUser(userData);
            setIsAuthenticated(true);
          } else {
            // Clear invalid token
            localStorage.removeItem('authToken');
            localStorage.removeItem('currentUser');
            localStorage.removeItem('isAuthenticated');
            setUser(null);
            setIsAuthenticated(false);
          }
        } catch (error) {
          console.error('Error checking auth:', error);
          setUser(null);
          setIsAuthenticated(false);
        } finally {
          setIsLoading(false);
        }
      };
      checkAuth();
    }
  };
}