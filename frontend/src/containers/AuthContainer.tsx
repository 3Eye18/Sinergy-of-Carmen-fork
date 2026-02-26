import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router';
import { Box, Tabs, Tab, Paper } from '@mui/material';
import { useAuth } from '@/contexts/AuthContext';
import { LoginForm } from '@/components/Auth/LoginForm';
import { RegisterForm } from '@/components/Auth/RegisterForm';
import {
  validateUsername,
  validatePassword,
  validatePasswordMatch,
} from '@/utils/validation';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`auth-tabpanel-${index}`}
      aria-labelledby={`auth-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

function a11yProps(index: number) {
  return {
    id: `auth-tab-${index}`,
    'aria-controls': `auth-tabpanel-${index}`,
  };
}

/**
 * AuthContainer - Container component for authentication
 *
 * Responsibilities:
 * - Connect to AuthContext for login/register functions
 * - Manage error, loading, and success states
 * - Handle navigation after successful auth
 * - Validate form inputs before submission
 * - Pass data and callbacks to presentational components
 */
export const AuthContainer: React.FC = () => {
  const { login, register, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();

  // Tab state
  const [activeTab, setActiveTab] = useState(1); // Default to Login tab

  // Login state
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginLoading, setLoginLoading] = useState(false);

  // Register state
  const [registerError, setRegisterError] = useState<string | null>(null);
  const [registerSuccess, setRegisterSuccess] = useState<string | null>(null);
  const [registerLoading, setRegisterLoading] = useState(false);

  /**
   * Handle login form submission
   */
  const handleLogin = useCallback(
    async (identity: string, password: string) => {
      setLoginError(null);
      setLoginLoading(true);

      try {
        await login(identity, password);
        navigate('/');
      } catch (err) {
        setLoginError(err instanceof Error ? err.message : 'Login failed');
      } finally {
        setLoginLoading(false);
      }
    },
    [login, navigate]
  );

  /**
   * Handle register form submission
   */
  const handleRegister = useCallback(
    async (
      email: string,
      username: string,
      password: string,
      passwordConfirm: string
    ) => {
      setRegisterError(null);
      setRegisterSuccess(null);

      // Validate username
      const usernameError = validateUsername(username);
      if (usernameError) {
        setRegisterError(usernameError);
        return;
      }

      // Validate password
      const passwordError = validatePassword(password);
      if (passwordError) {
        setRegisterError(passwordError);
        return;
      }

      // Validate password match
      const matchError = validatePasswordMatch(password, passwordConfirm);
      if (matchError) {
        setRegisterError(matchError);
        return;
      }

      setRegisterLoading(true);

      try {
        await register(email, username, password, passwordConfirm);
        setRegisterSuccess(
          'Registration successful! Please check your email to verify your account before logging in.'
        );
      } catch (err) {
        setRegisterError(
          err instanceof Error ? err.message : 'Registration failed'
        );
      } finally {
        setRegisterLoading(false);
      }
    },
    [register]
  );

  /**
   * Handle tab change
   */
  const handleTabChange = useCallback(
    (_event: React.SyntheticEvent, newValue: number) => {
      setActiveTab(newValue);
      // Clear errors when switching tabs
      setLoginError(null);
      setRegisterError(null);
      setRegisterSuccess(null);
    },
    []
  );

  /**
   * Switch to register tab
   */
  const handleSwitchToRegister = useCallback(() => {
    setActiveTab(0);
  }, []);

  /**
   * Switch to login tab
   */
  const handleSwitchToLogin = useCallback(() => {
    setActiveTab(1);
  }, []);

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'background.default',
        padding: 2,
      }}
    >
      <Paper
        elevation={8}
        sx={{
          width: '100%',
          maxWidth: 600,
          overflow: 'hidden',
        }}
      >
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs
            value={activeTab}
            onChange={handleTabChange}
            aria-label="auth tabs"
            variant="fullWidth"
          >
            <Tab label="Sign Up" {...a11yProps(0)} />
            <Tab label="Log In" {...a11yProps(1)} />
          </Tabs>
        </Box>

        <TabPanel value={activeTab} index={0}>
          <RegisterForm
            onSubmit={handleRegister}
            isLoading={registerLoading || authLoading}
            error={registerError}
            success={registerSuccess}
            onSwitchToLogin={handleSwitchToLogin}
          />
        </TabPanel>

        <TabPanel value={activeTab} index={1}>
          <LoginForm
            onSubmit={handleLogin}
            isLoading={loginLoading || authLoading}
            error={loginError}
            onSwitchToRegister={handleSwitchToRegister}
          />
        </TabPanel>
      </Paper>
    </Box>
  );
};

export default AuthContainer;
