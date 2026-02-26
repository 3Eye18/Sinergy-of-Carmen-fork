import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import CircularProgress from '@mui/material/CircularProgress';
import AnimatedSection from '@/components/AnimatedSection';
import SEO from '@/components/SEO';
import { IdentitySection } from '@/components/Identity/IdentitySection';
import { useTranslation } from '@/hooks';
import { useIdentitiesSections } from '@/hooks/api';

export default function Identities() {
  const { t } = useTranslation();

  // Fetch unique names từ API sections (có cache 1 ngày)
  const {
    data: uniqueNames,
    isLoading,
    isError,
    error,
  } = useIdentitiesSections();

  // Ensure uniqueNames is always an array
  const names = uniqueNames || [];

  return (
    <>
      <SEO
        title={t('seo.identities.title')}
        description={t('seo.identities.description')}
        path="/identities"
      />
      <Box sx={{ padding: 3 }}>
        <AnimatedSection direction="fade" delay={0.1}>
          <Typography variant="h4" component="h1" gutterBottom>
            {t('identities.title')}
          </Typography>
        </AnimatedSection>

        <AnimatedSection direction="up" delay={0.2}>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
            {t('identities.subtitle')}
          </Typography>
        </AnimatedSection>

        {/* Loading State */}
        {isLoading && (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress />
          </Box>
        )}

        {/* Error State */}
        {isError && (
          <Box sx={{ py: 4 }}>
            <Typography color="error" align="center">
              {t('identities.error_loading', {
                error: error?.message || 'Unknown error',
              })}
            </Typography>
          </Box>
        )}

        {/* Identity Sections Grouped by Name */}
        {!isLoading && !isError && (
          <>
            {names.length === 0 ? (
              <Box sx={{ py: 8, textAlign: 'center' }}>
                <Typography variant="h6" color="text.secondary">
                  {t('identities.no_results')}
                </Typography>
              </Box>
            ) : (
              names.map((name: string) => (
                <IdentitySection key={name} name={name} />
              ))
            )}
          </>
        )}
      </Box>
    </>
  );
}
