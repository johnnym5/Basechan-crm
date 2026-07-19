'use client';

import * as React from 'react';
import { useDashboardStore } from '@/stores/useDashboardStore';
import { useUIStore } from '@/stores/useUIStore';
import { useLeadStore } from '@/stores/useLeadStore';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { Activity } from '@/types/activity';
import { Badge } from '@/components/ui/badge';

function timeAgo(isoDate: string): string {
  const date = new Date(isoDate);
  const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);

  let interval = seconds / 31536000;
  if (interval > 1) return Math.floor(interval) + ' years ago';
  interval = seconds / 2592000;
  if (interval > 1) return Math.floor(interval) + ' months ago';
  interval = seconds / 86400;
  if (interval > 1) return Math.floor(interval) + ' days ago';
  interval = seconds / 3600;
  if (interval > 1) return Math.floor(interval) + ' hours ago';
  interval = seconds / 60;
  if (interval > 1) return Math.floor(interval) + ' minutes ago';
  return Math.floor(seconds) + ' seconds ago';
}

const ActivityItem = ({ activity }: { activity: Activity }) => {
  const { openModal } = useUIStore();
  const { leads } = useLeadStore();

  const handleLeadClick = () => {
    const lead = leads.find(l => l.id === activity.leadId);
    if (lead) {
      openModal('student-profile', { lead });
    } else {
      console.warn(
        `Lead with ID ${activity.leadId} not found for activity feed click.`,
      );
    }
  };

  const renderDetails = () => {
    const leadNameElement = (
      <button
        onClick={handleLeadClick}
        className="font-medium text-primary hover:underline"
      >
        {activity.leadName}
      </button>
    );

    if (activity.type === 'status_change') {
      return (
        <>
          changed status from <Badge variant="secondary">{activity.details.from}</Badge> to{' '}
          <Badge variant="secondary">{activity.details.to}</Badge> for {leadNameElement}
        </>
      );
    }
    if (activity.details.content) {
      return (
        <>
          logged a {activity.type} for {leadNameElement}:{' '}
          <span className="italic text-muted-foreground">
            "{activity.details.content.substring(0, 50)}
            {activity.details.content.length > 50 ? '...' : ''}"
          </span>
        </>
      );
    }
    return <>created lead {leadNameElement}</>;
  };

  return (
    <div className="flex items-start gap-4">
      <Avatar className="h-9 w-9">
        <AvatarFallback>{activity.userName.charAt(0)}</AvatarFallback>
      </Avatar>
      <div className="flex-1">
        <p className="text-sm">
          <span className="font-medium">{activity.userName}</span> {renderDetails()}.
        </p>
        <p className="text-xs text-muted-foreground">
          {timeAgo(activity.timestamp)}
        </p>
      </div>
    </div>
  );
};

export function RecentActivity() {
  const { recentActivities, isLoading } = useDashboardStore();
  const { leads, fetchLeads } = useLeadStore();

  React.useEffect(() => {
    // Ensure leads are available in the store to make them clickable
    if (leads.length === 0) {
      fetchLeads();
    }
  }, [leads.length, fetchLeads]);

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>Recent Activity</CardTitle>
        <CardDescription>Latest updates across your sales pipeline.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-6">
          {isLoading &&
            [...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center space-x-4">
                <Skeleton className="h-9 w-9 rounded-full" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-[250px]" />
                  <Skeleton className="h-4 w-[200px]" />
                </div>
              </div>
            ))}
          {!isLoading && recentActivities.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-4">
              No recent activity to show.
            </p>
          )}
          {!isLoading &&
            recentActivities.map(activity => (
              <ActivityItem key={activity.id} activity={activity} />
            ))}
        </div>
      </CardContent>
    </Card>
  );
}