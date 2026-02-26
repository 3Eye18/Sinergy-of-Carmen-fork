import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import AnimatedSection from '@/components/AnimatedSection';
import SEO from '@/components/SEO';
import { useTranslation } from '@/hooks';

export default function Statuses() {
  const { t } = useTranslation();

  return (
    <>
      <SEO
        title={t('seo.statuses.title')}
        description={t('seo.statuses.description')}
        path="/statuses"
      />
      <Box sx={{ padding: 3 }}>
        <AnimatedSection direction="fade" delay={0.1}>
          <Typography variant="h4" component="h1" gutterBottom>
            {t('statuses.title')}
          </Typography>
        </AnimatedSection>

        <AnimatedSection direction="up" delay={0.2}>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
            {t('statuses.subtitle')}
          </Typography>
        </AnimatedSection>
      </Box>
    </>
  );
}
