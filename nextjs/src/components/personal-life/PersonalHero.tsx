import { PageHero } from '@/components/common';

const PersonalHero = () => (
  <PageHero
    title={['Personal', 'Life']}
    lead="Beyond the Professional World"
    text="Life is about balance, growth, and pursuing passions that fuel the soul. From extreme sports to quiet moments with family, every experience shapes who we are."
    image={{
      src: '/personal-life/hero-background-ai.png',
      alt: 'An adult and a child shooting with bows on a meadow in the mountains',
      position: { xs: '40% 50%', md: '8% 50%' },
      note: 'Background image AI-enhanced',
    }}
    // Leaves room for the header and the contact details on the first screen.
    minHeight="clamp(460px, calc(100svh - 64px - 96px), 860px)"
  />
);

export default PersonalHero;
