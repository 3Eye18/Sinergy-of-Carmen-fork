import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  ReactNode,
  FC,
} from 'react';

/**
 * AuthContext using secure HTTP-only cookies
 *
 * Security features:
 * - HttpOnly cookies: Tokens cannot be accessed via JavaScript (XSS protection)
 * - Secure flag: Cookies only sent over HTTPS in production
 * - SameSite: CSRF protection
 * - Automatic token refresh before expiry
 *
 * Note: Since cookies are HttpOnly, we cannot read them directly.
 * Authentication state is determined by calling /api/auth/me
 */

export interface User {
  id: string;
  email: string;
  emailVisibility?: boolean;
  username?: string;
  verified: boolean;
  created: string;
  updated: string;
  name?: string;
  avatar?: string;
  defaultAvatar?: string;
}

interface LoginResponse {
  message: string;
  username: string;
}

interface ErrorResponse {
  message?: string;
}

interface AuthContextType {
  user: User | null;
  username: string | null;
  register: (
    email: string,
    username: string,
    password: string,
    passwordConfirm: string
  ) => Promise<void>;
  login: (identity: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshToken: () => Promise<boolean>;
  setUser: (user: User) => void;
  updateAvatar: (avatarUrl: string) => Promise<void>;
  isLoading: boolean;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: FC<AuthProviderProps> = ({
  children,
}: AuthProviderProps) => {
  const [user, setUser] = useState<User | null>(null);
  const [username, setUsername] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const isAuthenticated = !!user;

  const API_BASE_URL = useMemo(() => {
    const backendHost = import.meta.env.VITE_BACKEND_HOST;
    const backendPort = import.meta.env.VITE_BACKEND_PORT;
    const host = backendHost === '0.0.0.0' ? 'localhost' : backendHost;
    return (
      import.meta.env.VITE_API_BASE_URL ||
      `${import.meta.env.VITE_API_PROTOCOL || 'http'}://${host}:${backendPort}`
    );
  }, []);

  const authFetch = useCallback(
    async (endpoint: string, options: RequestInit = {}) => {
      return fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
      });
    },
    [API_BASE_URL]
  );

  const checkAuthStatus = useCallback(async (): Promise<boolean> => {
    const endpoint = '/api/auth/me';

    try {
      const response = await authFetch(endpoint);

      if (response.ok) {
        const userData = await response.json();
        setUser(userData);
        setUsername(userData.username || null);
        return true;
      } else {
        if (response.status !== 401) {
          const errorText = await response.text();
          console.error('[AuthContext] Auth check failed:', {
            status: response.status,
            statusText: response.statusText,
            body: errorText,
          });
        }
        setUser(null);
        setUsername(null);
        return false;
      }
    } catch (error) {
      if (
        error instanceof TypeError &&
        error.message.includes('Failed to fetch')
      ) {
        console.error('[AuthContext] Network error during auth check:', error);
      }
      setUser(null);
      setUsername(null);
      return false;
    }
  }, [authFetch, API_BASE_URL]);

  const refreshToken = useCallback(async (): Promise<boolean> => {
    const endpoint = '/api/auth/refresh';

    try {
      const response = await authFetch(endpoint, {
        method: 'POST',
      });

      if (response.ok) {
        return await checkAuthStatus();
      } else {
        if (response.status !== 401) {
          const errorText = await response.text();
          console.error('[AuthContext] Token refresh failed:', {
            status: response.status,
            statusText: response.statusText,
            body: errorText,
          });
        }
        setUser(null);
        setUsername(null);
        return false;
      }
    } catch (error) {
      if (
        error instanceof TypeError &&
        error.message.includes('Failed to fetch')
      ) {
        console.error(
          '[AuthContext] Network error during token refresh:',
          error
        );
      }
      setUser(null);
      setUsername(null);
      return false;
    }
  }, [authFetch, checkAuthStatus, API_BASE_URL]);

  useEffect(() => {
    const initAuth = async () => {
      setIsLoading(true);
      const hasLoggedInBefore =
        sessionStorage.getItem('has_logged_in') === 'true';

      if (hasLoggedInBefore) {
        const isAuthed = await checkAuthStatus();
        if (!isAuthed) {
          await refreshToken();
        }
      } else {
        setUser(null);
        setUsername(null);
      }

      setIsLoading(false);
    };

    initAuth();
  }, [checkAuthStatus, refreshToken]);

  useEffect(() => {
    if (!isAuthenticated) return;

    const accessTokenExpiryMinutes = parseInt(
      import.meta.env.VITE_JWT_ACCESS_TOKEN_EXPIRY_MINUTES || '15',
      10
    );

    const MIN_REFRESH_INTERVAL = 30 * 1000;
    const calculatedInterval = (accessTokenExpiryMinutes - 2) * 60 * 1000;
    const refreshInterval = Math.max(calculatedInterval, MIN_REFRESH_INTERVAL);

    const intervalId = setInterval(() => {
      refreshToken();
    }, refreshInterval);

    return () => clearInterval(intervalId);
  }, [isAuthenticated, refreshToken]);

  const login = async (identity: string, password: string) => {
    const response = await authFetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identity, password }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Login failed');
    }

    const data: LoginResponse = await response.json();
    setUsername(data.username);
    sessionStorage.setItem('has_logged_in', 'true');

    await new Promise((resolve) => setTimeout(resolve, 500));
    await checkAuthStatus();
  };

  const register = async (
    email: string,
    username: string,
    password: string,
    passwordConfirm: string
  ) => {
    const response = await authFetch('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        email,
        username,
        password,
        password_confirm: passwordConfirm,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error((data as ErrorResponse).message || 'Registration failed');
    }
  };

  const logout = async () => {
    try {
      await authFetch('/api/auth/logout', {
        method: 'POST',
      });
    } catch (error) {
      console.error('Logout request failed:', error);
    } finally {
      setUser(null);
      setUsername(null);
      sessionStorage.removeItem('has_logged_in');
    }
  };

  const setUserState = (newUser: User) => {
    setUser(newUser);
    setUsername(newUser.username || null);
  };

  const updateAvatar = async (avatarUrl: string) => {
    const response = await authFetch('/api/auth/avatar', {
      method: 'POST',
      body: JSON.stringify({ avatar: avatarUrl }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Update avatar failed');
    }
    const updatedUser = await response.json();
    setUser(updatedUser);
  };

  const value: AuthContextType = {
    user,
    username,
    register,
    login,
    logout,
    refreshToken,
    setUser: setUserState,
    updateAvatar,
    isLoading,
    isAuthenticated,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
