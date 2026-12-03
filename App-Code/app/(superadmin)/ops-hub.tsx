import React from 'react';
import { SafeAreaWrapper } from '@/components/layout';
import { H4ManagementHub, BranchSelector } from '@/features/superadmin';
import { Link } from 'expo-router';
import { theme } from '@/design-system/theme';

export default function OpsHubScreen() {
  return (
    <SafeAreaWrapper scrollable>
      <BranchSelector />
      <Link href="/reminders" style={{ color: theme.colors.text, fontWeight: '700', padding: 16 }}>Reminders</Link>
      <H4ManagementHub />
    </SafeAreaWrapper>
  );
}
