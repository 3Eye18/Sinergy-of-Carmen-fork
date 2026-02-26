import { useParams, useNavigate } from 'react-router';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import Grid from '@mui/material/Grid';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import CircularProgress from '@mui/material/CircularProgress';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import AnimatedSection from '@/components/AnimatedSection';
import SEO from '@/components/SEO';
import IdentityImage from '@/components/Identity/IdentityImage';
import { useTranslation } from '@/hooks';
import { useIdentityById } from '@/hooks/api';
import { getIdentityProfileUrl, getIdentitySkillUrls } from '@/utils';

export default function IdentityDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { data: identity, isLoading, isError } = useIdentityById(id || '');

  if (isLoading) {
    return (
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          minHeight: '50vh',
        }}
      >
        <CircularProgress />
        <Typography sx={{ ml: 2 }}>{t('identities.detail.loading')}</Typography>
      </Box>
    );
  }

  if (isError || !identity) {
    return (
      <Box sx={{ padding: 3, textAlign: 'center' }}>
        <Typography variant="h5" color="error" gutterBottom>
          {t('identities.detail.error')}
        </Typography>
        <Button
          variant="contained"
          startIcon={<ArrowBackIcon />}
          onClick={() => navigate('/identities')}
          sx={{ mt: 2 }}
        >
          {t('identities.detail.back_to_list')}
        </Button>
      </Box>
    );
  }

  return (
    <>
      <SEO
        title={`${identity.data.prof.name} - Identity Details`}
        description={identity.data.prof.desc}
        path={`/identities/${id}`}
      />
      <Box sx={{ padding: 3 }}>
        {/* Back Button */}
        <AnimatedSection direction="fade" delay={0.1}>
          <Button
            startIcon={<ArrowBackIcon />}
            onClick={() => navigate('/identities')}
            sx={{ mb: 2 }}
          >
            {t('identities.detail.back_to_list')}
          </Button>
        </AnimatedSection>

        {/* Profile Image */}
        <AnimatedSection direction="up" delay={0.15}>
          <Box sx={{ display: 'flex', justifyContent: 'center', mb: 3 }}>
            <Box
              sx={{
                width: { xs: '100%', sm: 400, md: 500 },
                height: { xs: 300, sm: 400, md: 500 },
              }}
            >
              <IdentityImage
                src={getIdentityProfileUrl(identity)}
                alt={identity.data.prof.name}
                width="100%"
                height="100%"
                borderRadius={2}
                objectFit="contain"
                sx={{
                  boxShadow: 3,
                  bgcolor: 'background.paper',
                }}
              />
            </Box>
          </Box>
        </AnimatedSection>

        {/* Header */}
        <AnimatedSection direction="up" delay={0.2}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                flexWrap: 'wrap',
              }}
            >
              <Box sx={{ flex: 1 }}>
                <Typography variant="h4" component="h1" gutterBottom>
                  {identity.data.prof.name}
                </Typography>
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  {identity.data.prof.title}
                </Typography>
                <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 2 }}>
                  <Chip
                    label={`${t('identities.id_label', { id: identity.data.id })}`}
                  />
                  <Chip
                    label={`${t('identities.rarity_label')}: ${'⭐'.repeat(identity.data.rarity)}`}
                    color="primary"
                  />
                  <Chip
                    label={t('identities.detail.season', {
                      season: identity.data.season_id,
                    })}
                  />
                  <Chip label={identity.data.attr.attr_id} color="secondary" />
                </Box>
              </Box>
            </Box>
          </Paper>
        </AnimatedSection>

        {/* Profile */}
        <AnimatedSection direction="up" delay={0.3}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h5" gutterBottom>
              {t('identities.detail.profile')}
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <Typography variant="body1" paragraph>
              {identity.data.prof.desc}
            </Typography>
          </Paper>
        </AnimatedSection>

        {/* Stats */}
        <AnimatedSection direction="up" delay={0.4}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h5" gutterBottom>
              {t('identities.detail.stats')}
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Box>
                  <Typography variant="subtitle2" color="text.secondary">
                    {t('identities.detail.hp')}
                  </Typography>
                  <Typography variant="h6">
                    {identity.data.hp_base} (+{identity.data.hp_inc}/level)
                  </Typography>
                </Box>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Box>
                  <Typography variant="subtitle2" color="text.secondary">
                    {t('identities.detail.defense')}
                  </Typography>
                  <Typography variant="h6">
                    {identity.data.def_base} (+{identity.data.def_inc}/level)
                  </Typography>
                </Box>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Box>
                  <Typography variant="subtitle2" color="text.secondary">
                    {t('identities.detail.speed')}
                  </Typography>
                  <Typography variant="h6">
                    {identity.data.spd_min?.join('-') || 'N/A'} ~{' '}
                    {identity.data.spd_max?.join('-') || 'N/A'}
                  </Typography>
                </Box>
              </Grid>
              <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                <Box>
                  <Typography variant="subtitle2" color="text.secondary">
                    {t('identities.detail.stagger')}
                  </Typography>
                  <Typography variant="h6">
                    {identity.data.stagger?.join(' / ') || 'N/A'}
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </Paper>
        </AnimatedSection>

        {/* Skills */}
        <AnimatedSection direction="up" delay={0.5}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h5" gutterBottom>
              {t('identities.detail.skills')}
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <Grid container spacing={2}>
              {getIdentitySkillUrls(identity).map((skillImageUrl, index) => (
                <Grid size={{ xs: 12, sm: 6, md: 4 }} key={index}>
                  <Paper variant="outlined" sx={{ p: 2 }}>
                    <IdentityImage
                      src={skillImageUrl}
                      alt={`Skill ${index + 1}`}
                      height={150}
                      objectFit="contain"
                      sx={{ mb: 1 }}
                    />
                    <Typography
                      variant="subtitle1"
                      fontWeight="bold"
                      align="center"
                    >
                      Skill {index + 1}
                    </Typography>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          </Paper>
        </AnimatedSection>

        {/* Passives */}
        {identity.data.passives &&
          Object.keys(identity.data.passives).length > 0 && (
            <AnimatedSection direction="up" delay={0.6}>
              <Paper sx={{ p: 3, mb: 3 }}>
                <Typography variant="h5" gutterBottom>
                  {t('identities.detail.passives')}
                </Typography>
                <Divider sx={{ mb: 2 }} />
                <Grid container spacing={2}>
                  {Object.entries(identity.data.passives).map(
                    ([key, _passive], index) => (
                      <Grid size={{ xs: 12, md: 6 }} key={index}>
                        <Paper variant="outlined" sx={{ p: 2 }}>
                          <Typography
                            variant="subtitle2"
                            color="text.secondary"
                          >
                            {key}
                          </Typography>
                          {/* Add passive details */}
                        </Paper>
                      </Grid>
                    )
                  )}
                </Grid>
              </Paper>
            </AnimatedSection>
          )}

        {/* Support Passives */}
        {identity.data.supports &&
          Object.keys(identity.data.supports).length > 0 && (
            <AnimatedSection direction="up" delay={0.7}>
              <Paper sx={{ p: 3, mb: 3 }}>
                <Typography variant="h5" gutterBottom>
                  {t('identities.detail.support_passives')}
                </Typography>
                <Divider sx={{ mb: 2 }} />
                <Grid container spacing={2}>
                  {Object.entries(identity.data.supports).map(
                    ([key, _support], index) => (
                      <Grid size={{ xs: 12, md: 6 }} key={index}>
                        <Paper variant="outlined" sx={{ p: 2 }}>
                          <Typography
                            variant="subtitle2"
                            color="text.secondary"
                          >
                            {key}
                          </Typography>
                          {/* Add support details */}
                        </Paper>
                      </Grid>
                    )
                  )}
                </Grid>
              </Paper>
            </AnimatedSection>
          )}

        {/* Resistances */}
        <AnimatedSection direction="up" delay={0.8}>
          <Paper sx={{ p: 3, mb: 3 }}>
            <Typography variant="h5" gutterBottom>
              {t('identities.detail.resistances')}
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              {identity.data.res?.map((_resistance: unknown, index: number) => (
                <Chip
                  key={index}
                  label={`Resistance ${index + 1}`}
                  size="small"
                />
              ))}
            </Box>
          </Paper>
        </AnimatedSection>

        {/* Groups */}
        {identity.data.groups && identity.data.groups.length > 0 && (
          <AnimatedSection direction="up" delay={0.9}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h5" gutterBottom>
                {t('identities.detail.groups')}
              </Typography>
              <Divider sx={{ mb: 2 }} />
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                {identity.data.groups?.map((_group: unknown, index: number) => (
                  <Chip
                    key={index}
                    label={`Group ${index + 1}`}
                    variant="outlined"
                  />
                ))}
              </Box>
            </Paper>
          </AnimatedSection>
        )}
      </Box>
    </>
  );
}
