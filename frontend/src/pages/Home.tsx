import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import AnimatedSection from '@/components/AnimatedSection';
import SEO from '@/components/SEO';
import { useLoading } from '@/contexts/LoadingContext';
import { useTranslation } from '@/hooks';

export default function Home() {
  const { isLoading } = useLoading();
  const { t } = useTranslation();

  return (
    <>
      <SEO
        title={t('seo.home.title')}
        description={t('seo.home.description')}
        path="/"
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
        {isLoading ? (
          // Fallback content when loading
          <>
            <Typography variant="h4" component="h1" gutterBottom>
              {t('home.title')}
            </Typography>
            <Typography variant="body1" color="text.secondary">
              {t('home.subtitle')}
            </Typography>
          </>
        ) : (
          // Animated content after loading
          <>
            <AnimatedSection direction="fade" delay={0.2}>
              <Typography variant="h4" component="h1" gutterBottom>
                {t('home.title')}
              </Typography>
            </AnimatedSection>

            <AnimatedSection direction="up" delay={0.4}>
              <Typography variant="body1" color="text.secondary">
                {t('home.subtitle')}
              </Typography>
            </AnimatedSection>
          </>
        )}
      </Box>
    </>
  );
}
