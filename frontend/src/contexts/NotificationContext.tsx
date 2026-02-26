import {
  createContext,
  useContext,
  useCallback,
  useState,
  ReactNode,
} from 'react';
import { Snackbar, Alert, AlertColor } from '@mui/material';

interface Notification {
  id: string;
  message: string;
  severity: AlertColor;
  duration?: number;
  action?: ReactNode;
}

interface NotificationContextType {
  showNotification: (notification: Omit<Notification, 'id'>) => void;
  showSuccess: (message: string, options?: Partial<Notification>) => void;
  showError: (message: string, options?: Partial<Notification>) => void;
  showWarning: (message: string, options?: Partial<Notification>) => void;
  showInfo: (message: string, options?: Partial<Notification>) => void;
  hideNotification: (id: string) => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(
  undefined
);

interface NotificationProviderProps {
  children: ReactNode;
}

export function NotificationProvider({ children }: NotificationProviderProps) {
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const showNotification = useCallback(
    (notification: Omit<Notification, 'id'>) => {
      const id = Math.random().toString(36).substr(2, 9);
      const newNotification: Notification = {
        id,
        duration: 6000, // Default 6 seconds
        ...notification,
      };

      setNotifications((prev) => [...prev, newNotification]);

      // Auto-hide after duration
      if (newNotification.duration && newNotification.duration > 0) {
        setTimeout(() => {
          hideNotification(id);
        }, newNotification.duration);
      }
    },
    []
  );

  const hideNotification = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.filter((notification) => notification.id !== id)
    );
  }, []);

  const showSuccess = useCallback(
    (message: string, options?: Partial<Notification>) => {
      showNotification({
        message,
        severity: 'success',
        ...options,
      });
    },
    [showNotification]
  );

  const showError = useCallback(
    (message: string, options?: Partial<Notification>) => {
      showNotification({
        message,
        severity: 'error',
        duration: 8000, // Longer duration for errors
        ...options,
      });
    },
    [showNotification]
  );

  const showWarning = useCallback(
    (message: string, options?: Partial<Notification>) => {
      showNotification({
        message,
        severity: 'warning',
        ...options,
      });
    },
    [showNotification]
  );

  const showInfo = useCallback(
    (message: string, options?: Partial<Notification>) => {
      showNotification({
        message,
        severity: 'info',
        ...options,
      });
    },
    [showNotification]
  );

  const contextValue: NotificationContextType = {
    showNotification,
    showSuccess,
    showError,
    showWarning,
    showInfo,
    hideNotification,
  };

  return (
    <NotificationContext.Provider value={contextValue}>
      {children}

      {/* Render notifications */}
      {notifications.map((notification, index) => (
        <Snackbar
          key={notification.id}
          open={true}
          autoHideDuration={notification.duration}
          onClose={() => hideNotification(notification.id)}
          anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
          sx={{ mt: index * 6 }} // Stack notifications
        >
          <Alert
            onClose={() => hideNotification(notification.id)}
            severity={notification.severity}
            variant="filled"
            sx={{ width: '100%' }}
            action={notification.action}
          >
            {notification.message}
          </Alert>
        </Snackbar>
      ))}
    </NotificationContext.Provider>
  );
}

export function useNotification() {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error(
      'useNotification must be used within a NotificationProvider'
    );
  }
  return context;
}

export default NotificationProvider;
