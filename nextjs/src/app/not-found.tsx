import { BackLink, MessagePage } from '@/components/common';

export default function NotFound() {
  return (
    <MessagePage title={['Page', 'Not Found']}>
      <BackLink href="/">Back to the homepage</BackLink>
    </MessagePage>
  );
}
