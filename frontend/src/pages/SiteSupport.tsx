import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import Grid from '@mui/material/Grid';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';
import BugReportIcon from '@mui/icons-material/BugReport';
import HelpIcon from '@mui/icons-material/Help';
import ContactSupportIcon from '@mui/icons-material/ContactSupport';
import AnimatedSection from '@/components/AnimatedSection';
import SEO from '@/components/SEO';
import { useTranslation } from '@/hooks';

export default function SiteSupport() {
  const { t } = useTranslation();

  return (
    <>
      <SEO
        title={t('seo.site_support.title')}
        description={t('seo.site_support.description')}
        path="/site-support"
      />
      <Box sx={{ padding: 3 }}>
        <AnimatedSection direction="fade" delay={0.1}>
          <Typography variant="h4" component="h1" gutterBottom>
            {t('site_support.title')}
          </Typography>
        </AnimatedSection>

        <AnimatedSection direction="up" delay={0.2}>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
            {t('site_support.subtitle')}
          </Typography>
        </AnimatedSection>

        <Grid container spacing={3}>
          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <AnimatedSection direction="up" delay={0.3}>
              <Paper sx={{ p: 3, textAlign: 'center', height: '100%' }}>
                <SupportAgentIcon
                  sx={{ fontSize: 48, color: 'primary.main', mb: 2 }}
                />
                <Typography variant="h6" gutterBottom>
                  {t('site_support.customer_support')}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {t('site_support.customer_support_description')}
                </Typography>
              </Paper>
            </AnimatedSection>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <AnimatedSection direction="up" delay={0.4}>
              <Paper sx={{ p: 3, textAlign: 'center', height: '100%' }}>
                <BugReportIcon
                  sx={{ fontSize: 48, color: 'error.main', mb: 2 }}
                />
                <Typography variant="h6" gutterBottom>
                  {t('site_support.report_bugs')}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {t('site_support.report_bugs_description')}
                </Typography>
              </Paper>
            </AnimatedSection>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <AnimatedSection direction="up" delay={0.5}>
              <Paper sx={{ p: 3, textAlign: 'center', height: '100%' }}>
                <HelpIcon sx={{ fontSize: 48, color: 'info.main', mb: 2 }} />
                <Typography variant="h6" gutterBottom>
                  {t('site_support.faq')}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {t('site_support.faq_description')}
                </Typography>
              </Paper>
            </AnimatedSection>
          </Grid>

          <Grid size={{ xs: 12, sm: 6, md: 3 }}>
            <AnimatedSection direction="up" delay={0.6}>
              <Paper sx={{ p: 3, textAlign: 'center', height: '100%' }}>
                <ContactSupportIcon
                  sx={{ fontSize: 48, color: 'success.main', mb: 2 }}
                />
                <Typography variant="h6" gutterBottom>
                  {t('site_support.contact_us')}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {t('site_support.contact_us_description')}
                </Typography>
              </Paper>
            </AnimatedSection>
          </Grid>
        </Grid>
      </Box>
    </>
  );
}
