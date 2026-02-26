import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import AnimatedSection from '@/components/AnimatedSection';
import SEO from '@/components/SEO';
import { useTranslation } from '@/hooks';

export default function Ego() {
  const { t } = useTranslation();

  return (
    <>
      <SEO
        title={t('seo.ego.title')}
        description={t('seo.ego.description')}
        path="/ego"
      />
      <Box sx={{ padding: 3 }}>
        <AnimatedSection direction="fade" delay={0.1}>
          <Typography variant="h4" component="h1" gutterBottom>
            {t('ego.title')}
          </Typography>
        </AnimatedSection>

        <AnimatedSection direction="up" delay={0.2}>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
            {t('ego.subtitle')}
          </Typography>
        </AnimatedSection>
      </Box>
    </>
  );
}
