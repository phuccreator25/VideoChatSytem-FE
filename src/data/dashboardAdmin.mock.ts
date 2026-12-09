import type {
  CallStatusData,
  CloudStorageData,
  DashboardDateRange,
  DashboardKpiData,
  EngagementVolumeData,
  EngagementVolumePoint,
  FeatureAdoptionData,
  RecentReportsData,
} from "../types/admin/dashboardAdmin.type";

const GB = 1024 * 1024 * 1024;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

const getDaysCount = ({ fromDate, toDate }: DashboardDateRange): number => {
  const start = new Date(`${fromDate}T00:00:00`).getTime();
  const end = new Date(`${toDate}T00:00:00`).getTime();
  if (Number.isNaN(start) || Number.isNaN(end) || end < start) return 1;
  return Math.floor((end - start) / MS_PER_DAY) + 1;
};

const formatDateShort = (date: Date): string => {
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${day}/${month}`;
};

const formatDateFull = (date: Date): string => {
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${day}/${month}/${date.getFullYear()}`;
};

export const getKpisMockByRange = (
  range: DashboardDateRange
): DashboardKpiData => {
  const days = getDaysCount(range);
  return {
    newUsers: {
      value: Math.round(175 * days),
      changePercent: days === 1 ? 9.4 : days <= 7 ? 14.2 : 21.8,
      totalUsers: 45200,
    },
    messageVolume: {
      value: Math.round(12200 * days),
      changePercent: days === 1 ? 12.6 : days <= 7 ? 8.5 : 15.3,
    },
    oneOnOneCalls: {
      value: Math.round(445 * days),
      changePercent: days === 1 ? -1.8 : days <= 7 ? -2.1 : 6.4,
      avgDurationSeconds: days === 1 ? 695 : 750,
    },
    pendingReports: {
      total: 14,
      accountCount: 5,
      messageCount: 9,
    },
  };
};

export const getEngagementVolumeMockByRange = (
  range: DashboardDateRange
): EngagementVolumeData => {
  const days = getDaysCount(range);

  if (days === 1) {
    const hours = ["00:00", "03:00", "06:00", "09:00", "12:00", "15:00", "18:00", "21:00"];
    const weights = [0.03, 0.02, 0.05, 0.16, 0.14, 0.19, 0.22, 0.19];
    const points: EngagementVolumePoint[] = hours.map((hour, idx) => ({
      label: hour,
      fullLabel: `${range.fromDate} ${hour}`,
      messages: Math.round(14500 * weights[idx]),
      calls: Math.round(460 * weights[idx]),
    }));
    return { granularity: "hour", points };
  }

  const startMs = new Date(`${range.fromDate}T00:00:00`).getTime();
  const maxPoints = 12;
  const step = Math.max(1, Math.ceil(days / maxPoints));
  const points: EngagementVolumePoint[] = [];

  for (let offset = 0; offset < days; offset += step) {
    const current = new Date(startMs + offset * MS_PER_DAY);
    const wave = ((offset % 5) - 2) * 0.08;
    points.push({
      label: formatDateShort(current),
      fullLabel: formatDateFull(current),
      messages: Math.round(12200 * step * (1 + wave)),
      calls: Math.round(445 * step * (1 + wave * 0.8)),
    });
  }

  return { granularity: "day", points };
};

export const getFeatureAdoptionMockByRange = (
  range: DashboardDateRange
): FeatureAdoptionData => {
  const days = getDaysCount(range);
  const totalCallsCount = Math.round(445 * days);
  const percentage = days === 1 ? 31 : days <= 7 ? 28 : 26;
  const sharedCallsCount = Math.round((totalCallsCount * percentage) / 100);

  return {
    screenSharing: {
      percentage,
      sharedCallsCount,
      totalCallsCount,
    },
    aiFeatures: {
      chatbotQueriesCount: Math.round(610 * days),
      transcriptsCreatedCount: Math.round(305 * days),
    },
  };
};

export const getCallStatusMockByRange = (
  range: DashboardDateRange
): CallStatusData => {
  const days = getDaysCount(range);
  const totalCalls = Math.round(445 * days);
  const failedRatePercent = days === 1 ? 6.4 : days <= 7 ? 3.5 : 5.8;
  const missedRatePercent = 13.5;

  const failedCount = Math.round((totalCalls * failedRatePercent) / 100);
  const missedCount = Math.round((totalCalls * missedRatePercent) / 100);
  const completedCount = Math.max(0, totalCalls - failedCount - missedCount);
  const completedRatePercent = Number(
    (100 - failedRatePercent - missedRatePercent).toFixed(1)
  );

  return {
    totalCalls,
    failedRatePercent,
    failedAlertThresholdPercent: 5,
    segments: [
      {
        key: "completed",
        label: "Thành công (Completed)",
        count: completedCount,
        percentage: completedRatePercent,
        color: "#10B981",
      },
      {
        key: "missed",
        label: "Nhỡ / Không bắt máy (Missed)",
        count: missedCount,
        percentage: missedRatePercent,
        color: "#F59E0B",
      },
      {
        key: "failed",
        label: "Lỗi kết nối STUN/TURN (Failed)",
        count: failedCount,
        percentage: failedRatePercent,
        color: "#EF4444",
      },
    ],
  };
};

export const CLOUD_STORAGE_MOCK: CloudStorageData = {
  totalUsedBytes: Math.round(720.4 * GB),
  totalFilesCount: 184920,
  breakdown: [
    {
      key: "video",
      label: "Video",
      usedBytes: Math.round(430.2 * GB),
      percentage: 59.7,
      color: "#7C3AED",
    },
    {
      key: "image",
      label: "Hình ảnh",
      usedBytes: Math.round(210.5 * GB),
      percentage: 29.2,
      color: "#3B82F6",
    },
    {
      key: "document",
      label: "Tài liệu / Khác",
      usedBytes: Math.round(79.7 * GB),
      percentage: 11.1,
      color: "#06B6D4",
    },
  ],
};

export const RECENT_REPORTS_MOCK: RecentReportsData = {
  totalPending: 14,
  items: [
    {
      id: "rep_001",
      targetType: "message",
      targetUser: {
        id: "usr_101",
        fullname: "Nguyễn Minh Tuấn",
        username: "tuannm98",
        avatar: null,
      },
      reason: "Gửi tin nhắn spam và liên kết lừa đảo hàng loạt trong nhóm chat",
      createdAt: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
    },
    {
      id: "rep_002",
      targetType: "account",
      targetUser: {
        id: "usr_204",
        fullname: "Trần Thảo Vy",
        username: "vytran_official",
        avatar: null,
      },
      reason: "Giả mạo tài khoản người khác để trục lợi cá nhân",
      createdAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
    },
    {
      id: "rep_003",
      targetType: "message",
      targetUser: {
        id: "usr_319",
        fullname: "Lê Hoàng Nam",
        username: "namlh.dev",
        avatar: null,
      },
      reason: "Ngôn từ xúc phạm, quấy rối người tham gia cuộc gọi",
      createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: "rep_004",
      targetType: "account",
      targetUser: {
        id: "usr_412",
        fullname: "Phạm Quốc Bảo",
        username: "baopq22",
        avatar: null,
      },
      reason: "Tài khoản phát tán nội dung nhạy cảm không phù hợp",
      createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    },
    {
      id: "rep_005",
      targetType: "message",
      targetUser: {
        id: "usr_528",
        fullname: "Đỗ Lan Anh",
        username: "lananh_do",
        avatar: null,
      },
      reason: "Chia sẻ tệp tin chứa mã độc nghi ngờ qua khung chat",
      createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    },
  ],
};
