import { EnergyLink, MessagePage } from '@/components/common';

export default function AuthErrorPage() {
  return (
    <MessagePage
      title={['Authentication', 'Error']}
      text="There was a problem signing you in. Please try again."
    >
      <EnergyLink href="/working-life/cv">Back to CV</EnergyLink>
    </MessagePage>
  );
}
