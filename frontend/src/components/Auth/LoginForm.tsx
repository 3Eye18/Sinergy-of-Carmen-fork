import { useState, useCallback } from 'react';
import {
  TextField,
  Button,
  Typography,
  Alert,
  Box,
  Link,
  CircularProgress,
  Divider,
} from '@mui/material';

/**
 * LoginForm - Presentational component for login form
 *
 * This component is responsible for:
 * - Rendering the login form UI
 * - Managing local form state (input values)
 * - Basic client-side validation (empty fields)
 * - Delegating submission to parent via onSubmit prop
 *
 * It does NOT:
 * - Call any context hooks (useAuth)
 * - Handle navigation (useNavigate)
 * - Manage loading/error state (received from props)
 */

export interface LoginFormProps {
  /** Callback when form is submitted with valid data */
  onSubmit: (identity: string, password: string) => Promise<void>;
  /** Loading state - disables form when true */
  isLoading: boolean;
  /** Error message to display */
  error?: string | null;
  /** Callback to switch to register tab/form */
  onSwitchToRegister: () => void;
}

export const LoginForm: React.FC<LoginFormProps> = ({
  onSubmit,
  isLoading,
  error,
  onSwitchToRegister,
}) => {
  // Local form state (only input values)
  const [identity, setIdentity] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  // Combined error (local validation + prop error)
  const displayError = localError || error;

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setLocalError(null);

      // Basic client-side validation
      if (!identity.trim()) {
        setLocalError('Please enter your email');
        return;
      }

      if (!password) {
        setLocalError('Please enter your password');
        return;
      }

      // Delegate to parent
      await onSubmit(identity, password);
    },
    [identity, password, onSubmit]
  );

  return (
    <Box sx={{ width: '100%' }}>
      <Typography component="h1" variant="h4" gutterBottom align="center">
        Log In
      </Typography>

      {displayError && (
        <Alert severity="error" sx={{ width: '100%', mb: 2 }}>
          {displayError}
        </Alert>
      )}

      <Box
        component="form"
        onSubmit={handleSubmit}
        sx={{ width: '100%', mt: 1 }}
      >
        <TextField
          margin="normal"
          required
          fullWidth
          id="identity"
          label="Email"
          name="identity"
          type="email"
          autoComplete="email"
          autoFocus
          value={identity}
          onChange={(e) => setIdentity(e.target.value)}
          disabled={isLoading}
        />
        <TextField
          margin="normal"
          required
          fullWidth
          name="password"
          label="Password"
          type="password"
          id="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          disabled={isLoading}
        />
        <Button
          type="submit"
          fullWidth
          variant="contained"
          sx={{ mt: 3, mb: 2 }}
          disabled={isLoading}
          startIcon={isLoading ? <CircularProgress size={20} /> : null}
        >
          {isLoading ? 'Logging in...' : 'Login'}
        </Button>

        <Divider sx={{ my: 2 }}>
          <Typography variant="body2" color="text.secondary">
            OR
          </Typography>
        </Divider>

        <Box textAlign="center">
          <Typography variant="body2">
            Don't have an account?{' '}
            <Link
              component="button"
              variant="body2"
              onClick={onSwitchToRegister}
              sx={{ textDecoration: 'none' }}
            >
              Sign up now
            </Link>
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};
