import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Paper from '@mui/material/Paper';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Button from '@mui/material/Button';
import InfoIcon from '@mui/icons-material/Info';
import GamepadIcon from '@mui/icons-material/Gamepad';
import GroupIcon from '@mui/icons-material/Group';
import StarIcon from '@mui/icons-material/Star';
import AnimatedSection from '@/components/AnimatedSection';
import SEO from '@/components/SEO';
import { useTranslation } from '@/hooks';

export default function AboutTheGame() {
  const { t } = useTranslation();

  return (
    <>
      <SEO
        title={t('seo.about_game.title')}
        description={t('seo.about_game.description')}
        path="/about-the-game"
      />
      <Box sx={{ padding: 3 }}>
        <AnimatedSection direction="fade" delay={0.1}>
          <Typography variant="h4" component="h1" gutterBottom>
            {t('about_game.title')}
          </Typography>
        </AnimatedSection>

        <AnimatedSection direction="up" delay={0.2}>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
            {t('about_game.subtitle')}
          </Typography>
        </AnimatedSection>

        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 8 }}>
            <AnimatedSection direction="right" delay={0.3}>
              <Paper sx={{ p: 3, mb: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <InfoIcon
                    sx={{ fontSize: 32, color: 'primary.main', mr: 1 }}
                  />
                  <Typography variant="h5">
                    {t('about_game.game_overview')}
                  </Typography>
                </Box>
                <Typography variant="body1" sx={{ mb: 2 }}>
                  {t('about_game.game_overview_text_1')}
                </Typography>
                <Typography variant="body1" sx={{ mb: 3 }}>
                  {t('about_game.game_overview_text_2')}
                </Typography>
                <Button variant="contained" size="large">
                  {t('about_game.start_playing')}
                </Button>
              </Paper>
            </AnimatedSection>

            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <AnimatedSection direction="up" delay={0.4}>
                  <Card>
                    <CardContent>
                      <Box
                        sx={{ display: 'flex', alignItems: 'center', mb: 1 }}
                      >
                        <GamepadIcon
                          sx={{ fontSize: 24, color: 'primary.main', mr: 1 }}
                        />
                        <Typography variant="h6">
                          {t('about_game.gameplay')}
                        </Typography>
                      </Box>
                      <Typography variant="body2" color="text.secondary">
                        {t('about_game.gameplay_description')}
                      </Typography>
                    </CardContent>
                  </Card>
                </AnimatedSection>
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <AnimatedSection direction="up" delay={0.5}>
                  <Card>
                    <CardContent>
                      <Box
                        sx={{ display: 'flex', alignItems: 'center', mb: 1 }}
                      >
                        <GroupIcon
                          sx={{ fontSize: 24, color: 'success.main', mr: 1 }}
                        />
                        <Typography variant="h6">
                          {t('about_game.characters')}
                        </Typography>
                      </Box>
                      <Typography variant="body2" color="text.secondary">
                        {t('about_game.characters_description')}
                      </Typography>
                    </CardContent>
                  </Card>
                </AnimatedSection>
              </Grid>
            </Grid>
          </Grid>

          <Grid size={{ xs: 12, md: 4 }}>
            <AnimatedSection direction="left" delay={0.6}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <StarIcon
                      sx={{ fontSize: 24, color: 'warning.main', mr: 1 }}
                    />
                    <Typography variant="h6">
                      {t('about_game.key_features')}
                    </Typography>
                  </Box>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    • {t('about_game.feature_1')}
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    • {t('about_game.feature_2')}
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    • {t('about_game.feature_3')}
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    • {t('about_game.feature_4')}
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    • {t('about_game.feature_5')}
                  </Typography>
                  <Typography variant="body2" sx={{ mb: 2 }}>
                    • {t('about_game.feature_6')}
                  </Typography>
                </CardContent>
              </Card>
            </AnimatedSection>
          </Grid>
        </Grid>
      </Box>
    </>
  );
}
