import React, { useMemo, memo } from 'react';
import { Link } from 'react-router';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Typography from '@mui/material/Typography';
import Box from '@mui/material/Box';
import { styled } from '@mui/material/styles';
import type { CardProps } from '@mui/material/Card';
import IdentityImage from './IdentityImage';
import type { Identity } from '@/types';
import borderImage0 from '@/assets/img/identity-border/Uptie_4_Frame_0.png';
import borderImage00 from '@/assets/img/identity-border/Uptie_4_Frame_00.png';
import borderImage000 from '@/assets/img/identity-border/Uptie_4_Frame_000.png';

const BORDER_IMAGE_MAP: Record<number, string> = {
  1: borderImage0,
  2: borderImage00,
  3: borderImage000,
};

const getBorderImage = (rarity: number): string => {
  return BORDER_IMAGE_MAP[rarity] || borderImage0;
};

interface IdentityCardProps {
  identity: Identity;
  identityId: string;
  profileImageUrl: string;
  cardStyle?: React.ComponentType<CardProps>;
}

const StyledCard = styled(Card)<CardProps>(({ theme }) => ({
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  transition: 'transform 0.2s, box-shadow 0.2s',
  cursor: 'pointer',
  borderRadius: 0,
  border: 'none',
  boxShadow: 'none',
  background: 'transparent',
  '&:hover': {
    transform: 'translateY(-4px)',
    boxShadow: theme.shadows[4],
  },
}));

const StyledCardContent = styled(CardContent)({
  flexGrow: 1,
  padding: '8px 8px 0 !important',
  paddingBottom: '0 !important',
  '&.MuiCardContent-root': {
    paddingBottom: '0 !important',
  },
});

const IdentityCard = memo(
  function IdentityCard({
    identity,
    identityId,
    profileImageUrl,
    cardStyle,
  }: IdentityCardProps) {
    const CardComponent = cardStyle || StyledCard;

    const borderImage = useMemo(
      () => getBorderImage(identity.data.rarity),
      [identity.data.rarity]
    );

    return (
      <Link
        to={`/identities/${identityId}`}
        style={{ textDecoration: 'none', display: 'block', height: '100%' }}
      >
        <CardComponent className={`id-rare-${identity.data.rarity}`}>
          {/* Profile Image with Border Overlay */}
          <Box
            sx={{
              position: 'relative',
              width: '100%',
              overflow: 'hidden',
            }}
            className={`id-rare-${identity.data.rarity}`}
          >
            {/* Content Image - contain */}
            <Box
              sx={{
                margin: '2px 5px 0px 5px',
                borderRadius: '0',
                position: 'relative',
                overflow: 'hidden',
                zIndex: 0,
              }}
            >
              <IdentityImage
                src={profileImageUrl}
                alt={identity.data.prof.name}
                width="100%"
                objectFit="cover"
                sx={{
                  display: 'block',
                }}
              />
            </Box>
            {/* Border Overlay */}
            <Box
              component="img"
              src={borderImage}
              alt=""
              className={`id-rare-${identity.data.rarity}`}
              sx={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                pointerEvents: 'none',
                zIndex: 1,
              }}
            />
          </Box>

          <StyledCardContent>
            <Typography
              variant="body2"
              color="text.secondary"
              gutterBottom
              align="center"
            >
              {identity.data.prof.title}
            </Typography>
          </StyledCardContent>
        </CardComponent>
      </Link>
    );
  },
  (prevProps, nextProps) => {
    return (
      prevProps.identityId === nextProps.identityId &&
      prevProps.profileImageUrl === nextProps.profileImageUrl &&
      prevProps.identity.data.rarity === nextProps.identity.data.rarity &&
      prevProps.identity.data.prof.title === nextProps.identity.data.prof.title
    );
  }
);

export default IdentityCard;
export { StyledCard };
