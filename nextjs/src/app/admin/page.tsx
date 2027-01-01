'use client';

import { Suspense, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Box,
  Container,
  Typography,
  Tabs,
  Tab,
  CircularProgress,
} from '@mui/material';
import { useAuth } from '@/contexts';
import ReferencesManager from '@/components/cv/components/admin/ReferencesManager';
import ShareLinksManager from '@/components/admin/ShareLinksManager';
import ContactSettingsManager from '@/components/admin/ContactSettingsManager';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel = ({ children, value, index }: TabPanelProps) => (
  <Box
    role="tabpanel"
    hidden={value !== index}
    sx={{ py: 3 }}
  >
    {value === index && children}
  </Box>
);

const TAB_KEYS = ['share-links', 'references', 'contact'] as const;
type TabKey = typeof TAB_KEYS[number];

const LoadingFallback = () => (
  <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
    <CircularProgress />
  </Box>
);

const AdminDashboardContent = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isAdmin, loading } = useAuth();

  // Get tab from URL, default to 0 (share-links)
  const tabParam = searchParams.get('tab') as TabKey | null;
  const tabValue = tabParam ? TAB_KEYS.indexOf(tabParam) : 0;
  const currentTabIndex = tabValue >= 0 ? tabValue : 0;

  const handleTabChange = (_: React.SyntheticEvent, newValue: number) => {
    const newTab = TAB_KEYS[newValue];
    router.push(`/admin?tab=${newTab}`, { scroll: false });
  };

  useEffect(() => {
    if (!loading && !isAdmin) {
      router.push('/');
    }
  }, [loading, isAdmin, router]);

  if (loading) {
    return <LoadingFallback />;
  }

  if (!isAdmin) {
    return null;
  }

  return (
    <Container component="main" maxWidth="lg" sx={{ minHeight: '100vh', py: { xs: 3, md: 5 } }}>
      <Typography variant="h4" component="h1" sx={{ mb: 3, letterSpacing: '0.05em' }}>
        Admin Dashboard
      </Typography>

      <Tabs
        value={currentTabIndex}
        onChange={handleTabChange}
        variant="scrollable"
        sx={{ borderBottom: 1, borderColor: 'divider' }}
      >
        <Tab label="Share Links" />
        <Tab label="References" />
        <Tab label="Contact Info" />
      </Tabs>

      <TabPanel value={currentTabIndex} index={0}>
        <ShareLinksManager />
      </TabPanel>

      <TabPanel value={currentTabIndex} index={1}>
        <ReferencesManager />
      </TabPanel>

      <TabPanel value={currentTabIndex} index={2}>
        <ContactSettingsManager />
      </TabPanel>
    </Container>
  );
};

const AdminDashboard = () => (
  <Suspense fallback={<LoadingFallback />}>
    <AdminDashboardContent />
  </Suspense>
);

export default AdminDashboard;
