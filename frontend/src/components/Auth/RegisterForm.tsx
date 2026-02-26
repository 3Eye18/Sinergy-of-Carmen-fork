import {
  useState,
  useCallback,
  useEffect,
  FC,
  FormEvent,
  ChangeEvent,
} from 'react';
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
 * RegisterForm - Presentational component for registration form
 *
 * This component is responsible for:
 * - Rendering the registration form UI
 * - Managing local form state (input values)
 * - Delegating submission to parent via onSubmit prop
 *
 * It does NOT:
 * - Call any context hooks (useAuth)
 * - Manage loading/error/success state (received from props)
 * - Perform validation (handled by container)
 */

export interface RegisterFormProps {
  /** Callback when form is submitted */
  onSubmit: (
    email: string,
    username: string,
    password: string,
    passwordConfirm: string
  ) => Promise<void>;
  /** Loading state - disables form when true */
  isLoading: boolean;
  /** Error message to display */
  error?: string | null;
  /** Success message to display */
  success?: string | null;
  /** Callback to switch to login tab/form */
  onSwitchToLogin: () => void;
}

export const RegisterForm: FC<RegisterFormProps> = ({
  onSubmit,
  isLoading,
  error,
  success,
  onSwitchToLogin,
}) => {
  // Local form state (only input values)
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirm, setPasswordConfirm] = useState('');

  const handleSubmit = useCallback(
    async (e: FormEvent) => {
      e.preventDefault();

      // Delegate to parent (container handles validation)
      await onSubmit(email, username, password, passwordConfirm);

      // Clear form on success (if success message is shown)
      // This is handled by checking if onSubmit didn't throw
    },
    [email, username, password, passwordConfirm, onSubmit]
  );

  // Clear form when success message appears
  useEffect(() => {
    if (success) {
      setEmail('');
      setUsername('');
      setPassword('');
      setPasswordConfirm('');
    }
  }, [success]);

  return (
    <Box sx={{ width: '100%' }}>
      <Typography component="h1" variant="h4" gutterBottom align="center">
        Sign Up
      </Typography>

      {error && (
        <Alert severity="error" sx={{ width: '100%', mb: 2 }}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ width: '100%', mb: 2 }}>
          {success}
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
          id="email"
          label="Email (Gmail only)"
          name="email"
          type="email"
          autoComplete="email"
          autoFocus
          value={email}
          onChange={(e: ChangeEvent<HTMLInputElement>) =>
            setEmail(e.target.value)
          }
          disabled={isLoading}
          helperText="Must be a valid Gmail address"
        />
        <TextField
          margin="normal"
          required
          fullWidth
          id="username"
          label="Username"
          name="username"
          autoComplete="username"
          value={username}
          onChange={(e: ChangeEvent<HTMLInputElement>) =>
            setUsername(e.target.value)
          }
          disabled={isLoading}
          inputProps={{ minLength: 8, maxLength: 20 }}
          helperText="8-20 characters, no consecutive . or _"
        />
        <TextField
          margin="normal"
          required
          fullWidth
          name="password"
          label="Password"
          type="password"
          id="password"
          autoComplete="new-password"
          value={password}
          onChange={(e: ChangeEvent<HTMLInputElement>) =>
            setPassword(e.target.value)
          }
          disabled={isLoading}
          inputProps={{ minLength: 8 }}
          helperText="At least 8 characters with 1 special character"
        />
        <TextField
          margin="normal"
          required
          fullWidth
          name="passwordConfirm"
          label="Confirm Password"
          type="password"
          id="passwordConfirm"
          autoComplete="new-password"
          value={passwordConfirm}
          onChange={(e: ChangeEvent<HTMLInputElement>) =>
            setPasswordConfirm(e.target.value)
          }
          disabled={isLoading}
          inputProps={{ minLength: 8 }}
        />
        <Button
          type="submit"
          fullWidth
          variant="contained"
          sx={{ mt: 3, mb: 2 }}
          disabled={isLoading}
          startIcon={isLoading ? <CircularProgress size={20} /> : null}
        >
          {isLoading ? 'Signing up...' : 'Sign Up'}
        </Button>

        <Divider sx={{ my: 2 }}>
          <Typography variant="body2" color="text.secondary">
            OR
          </Typography>
        </Divider>

        <Box textAlign="center">
          <Typography variant="body2">
            Already have an account?{' '}
            <Link
              component="button"
              variant="body2"
              onClick={onSwitchToLogin}
              sx={{ textDecoration: 'none' }}
            >
              Log In now
            </Link>
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};
