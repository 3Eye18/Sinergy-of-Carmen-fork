import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Avatar from '@mui/material/Avatar';
import Chip from '@mui/material/Chip';
import GroupIcon from '@mui/icons-material/Group';
import DeveloperModeIcon from '@mui/icons-material/DeveloperMode';
import DesignServicesIcon from '@mui/icons-material/DesignServices';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';
import AnimatedSection from '@/components/AnimatedSection';
import SEO from '@/components/SEO';
import { useTranslation } from '@/hooks';

export default function SiteTeam() {
  const { t } = useTranslation();

  const teamMembers = [
    { name: 'Yho', role: 'Project Lead', department: 'Engineering' },
    {
      name: 'Straybullet',
      role: 'Backend Developer',
      department: 'Engineering',
    },
    { name: 'Bebe', role: 'Development', department: 'Engineering' },
    { name: 'Yho', role: 'Design', department: 'Creative' },
    { name: 'Unknown', role: 'Community', department: 'Support' },
    { name: 'QA Tester', role: 'Testing', department: 'Quality Assurance' },
    { name: 'Bebe', role: 'Content', department: 'Creative' },
  ];

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'Development':
        return <DeveloperModeIcon />;
      case 'Design':
        return <DesignServicesIcon />;
      case 'Community':
        return <SupportAgentIcon />;
      default:
        return <GroupIcon />;
    }
  };

  const getRoleColor = (
    role: string
  ):
    | 'default'
    | 'primary'
    | 'secondary'
    | 'error'
    | 'info'
    | 'success'
    | 'warning' => {
    switch (role) {
      case 'Project Lead':
        return 'primary';
      case 'Development':
        return 'success';
      case 'Backend Developer':
        return 'success';
      case 'Design':
        return 'secondary';
      case 'Community':
        return 'info';
      case 'Testing':
        return 'warning';
      case 'Content':
        return 'error';
      default:
        return 'default';
    }
  };

  return (
    <>
      <SEO
        title={t('seo.site_team.title')}
        description={t('seo.site_team.description')}
        path="/site-team"
      />
      <Box sx={{ padding: 3 }}>
        <AnimatedSection direction="fade" delay={0.1}>
          <Typography variant="h4" component="h1" gutterBottom>
            {t('site_team.title')}
          </Typography>
        </AnimatedSection>

        <AnimatedSection direction="up" delay={0.2}>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
            {t('site_team.subtitle')}
          </Typography>
        </AnimatedSection>

        <Grid container spacing={3}>
          <Grid size={{ xs: 12, md: 12 }}>
            <AnimatedSection direction="right" delay={0.3}>
              <Card>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <GroupIcon
                      sx={{ fontSize: 24, color: 'primary.main', mr: 1 }}
                    />
                    <Typography variant="h6">
                      {t('site_team.about_our_team')}
                    </Typography>
                  </Box>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mb: 2 }}
                  >
                    {t('site_team.about_our_team_text_1')}
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mb: 2 }}
                  >
                    {t('site_team.about_our_team_text_2')}
                  </Typography>
                </CardContent>
              </Card>
            </AnimatedSection>
          </Grid>
          <Grid size={{ xs: 12, md: 12 }}>
            <AnimatedSection direction="up" delay={0.4}>
              <Typography variant="h5" gutterBottom sx={{ mb: 3 }}>
                {t('site_team.our_team')}
              </Typography>
            </AnimatedSection>
            <Grid container spacing={2}>
              {teamMembers.map((member, index) => (
                <Grid size={{ xs: 12, sm: 12, md: 6 }} key={index}>
                  <AnimatedSection direction="up" delay={0.5 + index * 0.1}>
                    <Card>
                      <CardContent>
                        <Box
                          sx={{ display: 'flex', alignItems: 'center', mb: 2 }}
                        >
                          <Avatar sx={{ bgcolor: 'primary.main', mr: 2 }}>
                            {getRoleIcon(member.role)}
                          </Avatar>
                          <Box>
                            <Typography variant="h6">{member.name}</Typography>
                            <Typography variant="body2" color="text.secondary">
                              {member.department}
                            </Typography>
                          </Box>
                        </Box>
                        <Chip
                          label={member.role}
                          color={getRoleColor(member.role)}
                          size="small"
                        />
                      </CardContent>
                    </Card>
                  </AnimatedSection>
                </Grid>
              ))}
            </Grid>
          </Grid>
        </Grid>
      </Box>
    </>
  );
}
