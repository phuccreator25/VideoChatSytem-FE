import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import { DashboardHeader } from "../../components/admin/Dashboard/DashboardHeader";
import { DashboardKpiCards } from "../../components/admin/Dashboard/DashboardKpiCards";
import { EngagementVolumeChart } from "../../components/admin/Dashboard/EngagementVolumeChart";
import { FeatureAdoptionCard } from "../../components/admin/Dashboard/FeatureAdoptionCard";
import { CallStatusDonutCard } from "../../components/admin/Dashboard/CallStatusDonutCard";
import { CloudStorageCard } from "../../components/admin/Dashboard/CloudStorageCard";
import RecentReportsTable from "../../components/admin/Dashboard/RecentReportsTable";
import { useDashboardAdmin } from "../../hooks/admin/dashboardAdmin.hook";

export function DashboardAdminPage() {
  const { ui, data, handler } = useDashboardAdmin();

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
      {/* Tầng 1: Top Header & Global Controls (12 cột) */}
      <DashboardHeader
        dateRange={ui.dateRange}
        lastUpdated={ui.lastUpdated}
        isRefreshing={ui.isRefreshing}
        onChangeDateRange={handler.onChangeDateRange}
        onRefresh={handler.onRefresh}
      />

      {/* Tầng 2: KPI Summary Cards (4 thẻ ngang — mỗi thẻ 3 cột) */}
      <DashboardKpiCards
        state={data.kpis}
        onRetry={() => handler.onRetryWidget("kpis")}
        onClickUsers={handler.onNavigateUsers}
        onClickCalls={() => handler.onNavigateCalls()}
        onClickReports={handler.onNavigateReports}
      />

      {/* Tầng 3: Engagement & Feature Adoption (8 cột / 4 cột) */}
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, lg: 8 }}>
          <EngagementVolumeChart
            state={data.engagementVolume}
            onRetry={() => handler.onRetryWidget("engagementVolume")}
          />
        </Grid>
        <Grid size={{ xs: 12, lg: 4 }}>
          <FeatureAdoptionCard
            state={data.featureAdoption}
            onRetry={() => handler.onRetryWidget("featureAdoption")}
          />
        </Grid>
      </Grid>

      {/* Tầng 4: Operational Health & Storage (5 cột / 7 cột) */}
      <Grid container spacing={3}>
        <Grid size={{ xs: 12, lg: 5 }}>
          <CallStatusDonutCard
            state={data.callStatus}
            onRetry={() => handler.onRetryWidget("callStatus")}
            onSelectStatus={handler.onNavigateCalls}
          />
        </Grid>
        <Grid size={{ xs: 12, lg: 7 }}>
          <CloudStorageCard
            state={data.cloudStorage}
            onRetry={() => handler.onRetryWidget("cloudStorage")}
          />
        </Grid>
      </Grid>

      {/* Tầng 5: Moderation Queue — Báo cáo vi phạm mới nhất (12 cột) */}
      <Grid container spacing={3}>
        <Grid size={{ xs: 12 }}>
          <RecentReportsTable
            state={data.recentReports}
            onRetry={() => handler.onRetryWidget("recentReports")}
            onViewAll={handler.onNavigateReports}
            onViewDetail={(report) => handler.onViewReportDetail(report.id)}
          />
        </Grid>
      </Grid>
    </Box>
  );
}

export default DashboardAdminPage;
