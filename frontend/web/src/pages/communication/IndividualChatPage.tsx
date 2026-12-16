import React from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { BackButton } from '@/components/common/BackButton';
import { ChatInterface } from '@/components/communication/ChatInterface';
import { useApp } from '@/context/AppContext';

export const IndividualChatPage: React.FC = () => {
  const { conversationId } = useParams<{ conversationId: string }>();
  const { currentUser } = useApp();
  const location = useLocation();

  const role: 'freelancer' | 'client' | 'admin' = location.pathname.startsWith('/freelancer')
    ? 'freelancer'
    : location.pathname.startsWith('/client')
    ? 'client'
    : (currentUser.role.toLowerCase() as 'freelancer' | 'client' | 'admin');

  return (
    <DashboardLayout role={role} userName={currentUser.name}>
      <div className="space-y-4">
        <BackButton />
        <ChatInterface initialConversationId={conversationId} />
      </div>
    </DashboardLayout>
  );
};
