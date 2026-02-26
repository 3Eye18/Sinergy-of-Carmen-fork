import { useMemo, useRef, useEffect } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Grid from '@mui/material/Grid';
import CircularProgress from '@mui/material/CircularProgress';
import { useInView } from '@/hooks/useInView';
import { useIdentitiesByName } from '@/hooks/api';
import IdentityCard from './IdentityCard';
import type { Identity, Page } from '@/types';
import { getIdentityId } from '@/types';
import { getIdentityProfileUrl } from '@/utils';

interface IdentitySectionProps {
  name: string;
}

export function IdentitySection({ name }: IdentitySectionProps) {
  const { ref, hasBeenInView } = useInView({
    threshold: 0.1,
    rootMargin: '200px',
  });

  const loadMoreRef = useRef<HTMLDivElement>(null);

  const {
    data,
    isLoading,
    isError,
    error,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useIdentitiesByName(name, {
    enabled: hasBeenInView,
  });

  const identities = useMemo(() => {
    if (!data) return [];
    return data.pages.flatMap((page: Page<Identity>) => page.items);
  }, [data]);

  // Intersection Observer for load more
  useEffect(() => {
    if (!loadMoreRef.current || !hasNextPage || isFetchingNextPage) return;

    const currentRef = loadMoreRef.current;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { threshold: 0.1 }
    );

    observer.observe(currentRef);

    return () => {
      observer.unobserve(currentRef);
    };
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  return (
    <Box ref={ref} sx={{ mb: 6 }}>
      {/* Section Header */}
      <Typography variant="h5" component="h2" gutterBottom sx={{ mb: 3 }}>
        {name}
      </Typography>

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
            {error?.message || 'Failed to load identities'}
          </Typography>
        </Box>
      )}

      {/* Identities Grid */}
      {!isLoading && !isError && (
        <>
          <Grid container spacing={3}>
            {identities.map((identity: Identity, index: number) => {
              const identityId = getIdentityId(identity);
              const profileImageUrl = getIdentityProfileUrl(identity);
              const uniqueKey =
                identityId || `${identity.data?.unit_id || index}`;

              return (
                <Grid size={{ xs: 6, sm: 4, md: 3, lg: 2 }} key={uniqueKey}>
                  <IdentityCard
                    identity={identity}
                    identityId={identityId}
                    profileImageUrl={profileImageUrl}
                  />
                </Grid>
              );
            })}
          </Grid>

          {/* Empty State */}
          {identities.length === 0 && !isLoading && (
            <Box sx={{ py: 4, textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                No identities found for {name}
              </Typography>
            </Box>
          )}
        </>
      )}

      {/* Load More Trigger */}
      {hasNextPage && !isLoading && (
        <Box
          ref={loadMoreRef}
          sx={{
            display: 'flex',
            justifyContent: 'center',
            py: 4,
          }}
        >
          {isFetchingNextPage && <CircularProgress />}
        </Box>
      )}
    </Box>
  );
}
