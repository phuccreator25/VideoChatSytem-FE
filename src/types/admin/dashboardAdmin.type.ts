export type DashboardDateRange = {
  fromDate: string; // YYYY-MM-DD
  toDate: string;   // YYYY-MM-DD
}

export type DashboardWidgetKey =
  | "kpis"
  | "engagementVolume"
  | "featureAdoption"
  | "callStatus"
  | "cloudStorage"
  | "recentReports";

export type WidgetState<T> = {
  data: T | null;
  loading: boolean;
  error: string | null;
}

export type KpiMetricTrend = {
  value: number;
  changePercent: number;
}

export type DashboardKpiData = {
  newUsers: KpiMetricTrend & {
    totalUsers: number;
  };
  messageVolume: KpiMetricTrend;
  oneOnOneCalls: KpiMetricTrend & {
    avgDurationSeconds: number;
  };
  pendingReports: {
    total: number;
    accountCount: number;
    messageCount: number;
  };
}

export type EngagementVolumePoint = {
  label: string;
  fullLabel: string;
  messages: number;
  calls: number;
}

export type EngagementVolumeData = {
  granularity: "hour" | "day";
  points: EngagementVolumePoint[];
}

export type FeatureAdoptionData = {
  screenSharing: {
    percentage: number;
    sharedCallsCount: number;
    totalCallsCount: number;
  };
  aiFeatures: {
    chatbotQueriesCount: number;
    transcriptsCreatedCount: number;
  };
}

export type CallStatusCategory = "completed" | "missed" | "failed";

export type CallStatusSegment = {
  key: CallStatusCategory;
  label: string;
  count: number;
  percentage: number;
  color: string;
}

export type CallStatusData = {
  totalCalls: number;
  failedRatePercent: number;
  failedAlertThresholdPercent: number;
  segments: CallStatusSegment[];
}

export type StorageBreakdownItem = {
  key: "image" | "video" | "document";
  label: string;
  usedBytes: number;
  percentage: number;
  color: string;
}

export type CloudStorageData = {
  totalUsedBytes: number;
  totalFilesCount: number;
  breakdown: StorageBreakdownItem[];
}

export type RecentReportTargetType = "account" | "message";

export type RecentReportItem = {
  id: string;
  targetType: RecentReportTargetType;
  targetUser: {
    id: string;
    fullname: string;
    username?: string | null;
    avatar?: string | null;
  };
  reason: string;
  description?: string | null;
  createdAt: string;
}

export type RecentReportsData = {
  totalPending: number;
  items: RecentReportItem[];
}
