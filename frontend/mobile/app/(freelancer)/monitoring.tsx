import React from 'react';
import { useLocalSearchParams } from 'expo-router';
import { MonitoringMobileModule } from '../../components/MonitoringMobileModule';

export default function FreelancerMonitoringScreen() {
  const { projectId } = useLocalSearchParams<{ projectId?: string }>();
  return <MonitoringMobileModule role="freelancer" projectIdParam={projectId} />;
}
