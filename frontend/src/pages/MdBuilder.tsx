import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import AnimatedSection from '@/components/AnimatedSection';
import SEO from '@/components/SEO';
import { useTranslation } from '@/hooks';

export default function MdBuilder() {
  const { t } = useTranslation();

  return (
    <>
      <SEO
        title={t('seo.md_builder.title')}
        description={t('seo.md_builder.description')}
        path="/md-builder"
      />
      <Box sx={{ padding: 3 }}>
        <AnimatedSection direction="fade" delay={0.1}>
          <Typography variant="h4" component="h1" gutterBottom>
            {t('md_builder.title')}
          </Typography>
        </AnimatedSection>

        <AnimatedSection direction="up" delay={0.2}>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
            {t('md_builder.subtitle')}
          </Typography>
        </AnimatedSection>
      </Box>
    </>
  );
}
