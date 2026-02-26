import { motion, Variants } from 'framer-motion';
import { ReactNode, memo, useMemo } from 'react';
import { useInView } from '@/hooks/useInView';
import { useLoading } from '@/contexts/LoadingContext';

interface AnimatedSectionProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  duration?: number;
  direction?: 'up' | 'down' | 'left' | 'right' | 'fade';
  distance?: number;
  triggerOnce?: boolean;
}

const getVariants = (direction: string, distance: number): Variants => {
  const baseVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
  };

  switch (direction) {
    case 'up':
      return {
        ...baseVariants,
        hidden: { ...baseVariants.hidden, y: distance },
        visible: { ...baseVariants.visible, y: 0 },
      };
    case 'down':
      return {
        ...baseVariants,
        hidden: { ...baseVariants.hidden, y: -distance },
        visible: { ...baseVariants.visible, y: 0 },
      };
    case 'left':
      return {
        ...baseVariants,
        hidden: { ...baseVariants.hidden, x: distance },
        visible: { ...baseVariants.visible, x: 0 },
      };
    case 'right':
      return {
        ...baseVariants,
        hidden: { ...baseVariants.hidden, x: -distance },
        visible: { ...baseVariants.visible, x: 0 },
      };
    case 'fade':
    default:
      return baseVariants;
  }
};

const AnimatedSection = memo(function AnimatedSection({
  children,
  className,
  delay = 0,
  duration = 0.6,
  direction = 'up',
  distance = 50,
  triggerOnce = true,
}: AnimatedSectionProps) {
  const { isLoading } = useLoading();
  const { ref, isInView } = useInView<HTMLDivElement>({
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px',
    triggerOnce,
  });

  const variants = useMemo(
    () => getVariants(direction, distance),
    [direction, distance]
  );

  // Only animate when not loading and element in view
  const shouldAnimate = useMemo(
    () => !isLoading && isInView,
    [isLoading, isInView]
  );

  return (
    <motion.div
      ref={ref}
      className={className}
      variants={variants}
      initial="hidden"
      animate={shouldAnimate ? 'visible' : 'hidden'}
      transition={{
        delay,
        duration,
        ease: 'easeOut',
      }}
    >
      {children}
    </motion.div>
  );
});

export default AnimatedSection;
