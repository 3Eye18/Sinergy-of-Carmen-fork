import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import { useNavigate } from 'react-router';
import HomeIcon from '@mui/icons-material/Home';
import AnimatedSection from '@/components/AnimatedSection';
import SEO from '@/components/SEO';

export default function NotFound() {
  const navigate = useNavigate();

  const handleGoHome = () => {
    navigate('/');
  };

  return (
    <>
      <SEO
        title="Page Not Found - Sinergy of Carmen"
        description="The page you are looking for does not exist."
        path="/404"
        noIndex={true}
      />
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          padding: 3,
          textAlign: 'center',
        }}
      >
        <AnimatedSection direction="fade" delay={0.1}>
          <Typography variant="h1" component="h1" gutterBottom color="primary">
            404
          </Typography>
        </AnimatedSection>

        <AnimatedSection direction="up" delay={0.2}>
          <Typography variant="h4" component="h2" gutterBottom>
            Page Not Found
          </Typography>
        </AnimatedSection>

        <AnimatedSection direction="up" delay={0.3}>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
            The page you're looking for doesn't exist.
          </Typography>
        </AnimatedSection>

        <AnimatedSection direction="up" delay={0.4}>
          <Button
            variant="contained"
            startIcon={<HomeIcon />}
            onClick={handleGoHome}
            size="large"
          >
            Go Home
          </Button>
        </AnimatedSection>
      </Box>
    </>
  );
}
