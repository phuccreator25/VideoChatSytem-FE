import axiosInterceptorAdmin from "../../config/axiosInterceptorAdmin";
import type {
  DashboardDateRange,
} from "../../types/admin/dashboardAdmin.type";

const dashboardAdminAPIs = {
  getKpis: (dateRange: DashboardDateRange, forceRefresh?: boolean) =>
    axiosInterceptorAdmin.get(`/admin/dashboard/kpis`, {
      params: {
        ...dateRange,
        ...(forceRefresh !== undefined && { forceRefresh }),
      },
    }),

  getEngagementVolume: (
    dateRange: DashboardDateRange,
    forceRefresh?: boolean
  ) =>
    axiosInterceptorAdmin.get(
      `/admin/dashboard/engagement-volume`,
      {
        params: {
          ...dateRange,
          ...(forceRefresh !== undefined && { forceRefresh }),
        },
      }
    ),

  getFeatureAdoption: (
    dateRange: DashboardDateRange,
    forceRefresh?: boolean
  ) =>
    axiosInterceptorAdmin.get(
      `/admin/dashboard/feature-adoption`,
      {
        params: {
          ...dateRange,
          ...(forceRefresh !== undefined && { forceRefresh }),
        },
      }
    ),

  getCallStatus: (dateRange: DashboardDateRange, forceRefresh?: boolean) =>
    axiosInterceptorAdmin.get(
      `/admin/dashboard/call-status`,
      {
        params: {
          ...dateRange,
          ...(forceRefresh !== undefined && { forceRefresh }),
        },
      }
    ),

  getCloudStorage: (forceRefresh?: boolean) =>
    axiosInterceptorAdmin.get(
      `/admin/dashboard/cloud-storage`,
      {
        params: {
          ...(forceRefresh !== undefined && { forceRefresh }),
        },
      }
    ),

  getRecentReports: (limit = 10) =>
    axiosInterceptorAdmin.get(
      `/admin/dashboard/recent-reports`,
      {
        params: {
          limit,
        },
      }
    ),
};

export default dashboardAdminAPIs;