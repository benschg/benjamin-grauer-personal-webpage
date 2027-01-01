import { BackLink, MessagePage } from '@/components/common';

export default function ProjectNotFound() {
  return (
    <MessagePage title={['Project', 'Not Found']}>
      <BackLink href="/portfolio">Back to Portfolio</BackLink>
    </MessagePage>
  );
}
