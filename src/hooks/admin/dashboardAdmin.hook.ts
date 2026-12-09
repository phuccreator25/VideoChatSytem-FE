import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import dashboardAdminAPIs from "../../api/admin/dashboardAdmin.api";
import type {
  CallStatusCategory,
  CallStatusData,
  CloudStorageData,
  DashboardDateRange,
  DashboardKpiData,
  DashboardWidgetKey,
  EngagementVolumeData,
  FeatureAdoptionData,
  RecentReportsData,
  WidgetState,
} from "../../types/admin/dashboardAdmin.type";

const DATE_DEPENDENT_KEYS: DashboardWidgetKey[] = [
  "kpis",
  "engagementVolume",
  "featureAdoption",
  "callStatus",
];

const STATIC_KEYS: DashboardWidgetKey[] = [
  "cloudStorage",
  "recentReports",
];

const toInputDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const getDefaultDateRange = (): DashboardDateRange => {
  const today = new Date();
  const sevenDaysAgo = new Date(today);
  sevenDaysAgo.setDate(today.getDate() - 6);
  return {
    fromDate: toInputDate(sevenDaysAgo),
    toDate: toInputDate(today),
  };
};

const createInitialWidgetState = <T,>(): WidgetState<T> => ({
  data: null,
  loading: true,
  error: null,
});

export function useDashboardAdmin() {
  const navigate = useNavigate();

  const [dateRange, setDateRange] = useState<DashboardDateRange>(
    getDefaultDateRange
  );
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  const [kpis, setKpis] = useState<WidgetState<DashboardKpiData>>(
    createInitialWidgetState
  );
  const [engagementVolume, setEngagementVolume] = useState<
    WidgetState<EngagementVolumeData>
  >(createInitialWidgetState);
  const [featureAdoption, setFeatureAdoption] = useState<
    WidgetState<FeatureAdoptionData>
  >(createInitialWidgetState);
  const [callStatus, setCallStatus] = useState<WidgetState<CallStatusData>>(
    createInitialWidgetState
  );
  const [cloudStorage, setCloudStorage] = useState<
    WidgetState<CloudStorageData>
  >(createInitialWidgetState);
  const [recentReports, setRecentReports] = useState<
    WidgetState<RecentReportsData>
  >(createInitialWidgetState);

  const isMountedRef = useRef(true);
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // call API
  const fetchWidget = useCallback(
    async (
      key: DashboardWidgetKey,
      range: DashboardDateRange,
      forceRefresh = false
    ) => {

      const setLoadingState = (errorMessage: string | null = null) => {
        const updater = <T,>(prev: WidgetState<T>): WidgetState<T> => ({ // Khởi tạo 1 format chung cho các API
          ...prev,
          loading: true,
          error: errorMessage,
        });
        console.log('updater: ', updater);

        switch (key) {
          case "kpis":
            setKpis(updater);
            break;
          case "engagementVolume":
            setEngagementVolume(updater);
            break;
          case "featureAdoption":
            setFeatureAdoption(updater);
            break;
          case "callStatus":
            setCallStatus(updater);
            break;
          case "cloudStorage":
            setCloudStorage(updater);
            break;
          case "recentReports":
            setRecentReports(updater);
            break;
        }
      };

      if (!isMountedRef.current) return; // nếu khong mount thì dừng khong call API
      setLoadingState(null); // bật loading true mõi khi thay đổi date

      try {
        switch (key) {
          case "kpis": {
            const res = await dashboardAdminAPIs.getKpis(range, forceRefresh);
            if (isMountedRef.current)
              setKpis({ data: res.data.data, loading: false, error: null });
            break;
          }
          case "engagementVolume": {
            const res = await dashboardAdminAPIs.getEngagementVolume(
              range,
              forceRefresh
            );
            if (isMountedRef.current)
              setEngagementVolume({ data: res.data.data, loading: false, error: null });
            break;
          }
          case "featureAdoption": {
            const res = await dashboardAdminAPIs.getFeatureAdoption(
              range,
              forceRefresh
            );
            if (isMountedRef.current)
              setFeatureAdoption({ data: res.data.data, loading: false, error: null });
            break;
          }
          case "callStatus": {
            const res = await dashboardAdminAPIs.getCallStatus(
              range,
              forceRefresh
            );
            if (isMountedRef.current)
              setCallStatus({ data: res.data.data, loading: false, error: null });
            break;
          }
          case "cloudStorage": {
            const res = await dashboardAdminAPIs.getCloudStorage(forceRefresh);
            if (isMountedRef.current)
              setCloudStorage({ data: res.data.data, loading: false, error: null });
            break;
          }
          case "recentReports": {
            const res = await dashboardAdminAPIs.getRecentReports(10);
            if (isMountedRef.current)
              setRecentReports({ data: res.data.data, loading: false, error: null });
            break;
          }
        }
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Failed to load data. Please try again.";
        if (!isMountedRef.current) return;

        const failUpdater = <T,>(prev: WidgetState<T>): WidgetState<T> => ({
          ...prev,
          loading: false,
          error: message,
        });
        switch (key) {
          case "kpis":
            setKpis(failUpdater);
            break;
          case "engagementVolume":
            setEngagementVolume(failUpdater);
            break;
          case "featureAdoption":
            setFeatureAdoption(failUpdater);
            break;
          case "callStatus":
            setCallStatus(failUpdater);
            break;
          case "cloudStorage":
            setCloudStorage(failUpdater);
            break;
          case "recentReports":
            setRecentReports(failUpdater);
            break;
        }
      }
    },
    []
  );

  const fetchWidgetsByKeys = useCallback(
    async (
      keys: DashboardWidgetKey[],
      range: DashboardDateRange,
      forceRefresh = false
    ) => {
      await Promise.resolve();
      if (!isMountedRef.current) return;
      setIsRefreshing(true);
      await Promise.allSettled(
        keys.map((key) => fetchWidget(key, range, forceRefresh))
      );
      if (isMountedRef.current) {
        setLastUpdated(new Date());
        setIsRefreshing(false);
      }
    },
    [fetchWidget]
  );

  // Chỉ tải 1 lần khi mount cho các widget tĩnh (không phụ thuộc khoảng ngày)
  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchWidgetsByKeys(STATIC_KEYS, getDefaultDateRange());
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchWidgetsByKeys]);

  // Tự động tải lại các widget phụ thuộc khoảng ngày khi dateRange thay đổi
  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchWidgetsByKeys(DATE_DEPENDENT_KEYS, dateRange);
    }, 0);
    return () => clearTimeout(timer);
  }, [dateRange, fetchWidgetsByKeys]);

  const onChangeDateRange = useCallback((nextRange: DashboardDateRange) => {
    if (!nextRange.fromDate || !nextRange.toDate) return;
    if (nextRange.fromDate > nextRange.toDate) return;
    setDateRange(nextRange);
  }, []);

  // reload data
  const onRefresh = useCallback(() => {
    if (isRefreshing) return;
    void fetchWidgetsByKeys(
      [...DATE_DEPENDENT_KEYS, ...STATIC_KEYS],
      dateRange,
      true
    );
  }, [fetchWidgetsByKeys, isRefreshing, dateRange]);

  const onRetryWidget = useCallback(
    (key: DashboardWidgetKey) => {
      void fetchWidget(key, dateRange, true);
    },
    [fetchWidget, dateRange]
  );

  //điều hướng
  const onNavigateUsers = useCallback(() => {
    const params = new URLSearchParams({
      startDate: dateRange.fromDate,
      endDate: dateRange.toDate,
    });
    navigate(`/admin/users?${params.toString()}`);
  }, [navigate, dateRange]);

  const onNavigateCalls = useCallback(
    (status?: CallStatusCategory) => {
      const params = new URLSearchParams({
        startDate: dateRange.fromDate,
        endDate: dateRange.toDate,
      });
      if (status) {
        params.set("status", status);
      }
      navigate(`/admin/calls?${params.toString()}`);
    },
    [navigate, dateRange]
  );

  const onNavigateReports = useCallback(() => {
    navigate("/admin/reports?status=pending");
  }, [navigate]);

  const onViewReportDetail = useCallback(
    (reportId: string) => {
      navigate(`/admin/reports?status=pending&reportId=${reportId}`);
    },
    [navigate]
  );

  return {
    ui: {
      dateRange,
      lastUpdated,
      isRefreshing,
    },
    data: {
      kpis,
      engagementVolume,
      featureAdoption,
      callStatus,
      cloudStorage,
      recentReports,
    },
    handler: {
      onChangeDateRange,
      onRefresh,
      onRetryWidget,
      onNavigateUsers,
      onNavigateCalls,
      onNavigateReports,
      onViewReportDetail,
    },
  };
}
