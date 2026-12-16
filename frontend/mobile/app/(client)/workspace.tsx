import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import { WorkspaceModule } from '../../components/WorkspaceModule';

export default function ClientWorkspaceScreen() {
  const { contractId } = useLocalSearchParams<{ contractId?: string }>();
  return <WorkspaceModule contractIdParam={contractId} role="client" />;
}
