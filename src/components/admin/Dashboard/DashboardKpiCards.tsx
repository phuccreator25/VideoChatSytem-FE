import Box from "@mui/material/Box";
import Grid from "@mui/material/Grid";
import Paper from "@mui/material/Paper";
import Skeleton from "@mui/material/Skeleton";
import Typography from "@mui/material/Typography";
import PeopleAltOutlinedIcon from "@mui/icons-material/PeopleAltOutlined";
import ChatBubbleOutlineRoundedIcon from "@mui/icons-material/ChatBubbleOutlineRounded";
import CallOutlinedIcon from "@mui/icons-material/CallOutlined";
import ReportProblemOutlinedIcon from "@mui/icons-material/ReportProblemOutlined";
import TrendingUpRoundedIcon from "@mui/icons-material/TrendingUpRounded";
import TrendingDownRoundedIcon from "@mui/icons-material/TrendingDownRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import CheckCircleOutlineRoundedIcon from "@mui/icons-material/CheckCircleOutlineRounded";
import type {
  DashboardKpiData,
  WidgetState,
} from "../../../types/admin/dashboardAdmin.type";
import { WidgetStateWrapper } from "./WidgetStateWrapper";

interface DashboardKpiCardsProps {
  state: WidgetState<DashboardKpiData>;
  onRetry: () => void;
  onClickUsers: () => void;
  onClickCalls: () => void;
  onClickReports: () => void;
}

const formatCompactNumber = (num: number): string => {
  if (num >= 1_000_000) {
    return `${(num / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  }
  if (num >= 10_000) {
    return `${(num / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  }
  return num.toLocaleString("en-US");
};

const formatDuration = (seconds: number): string => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}m ${secs}s`;
};

function TrendBadge({ percent }: { percent: number }) {
  const isPositive = percent >= 0;
  return (
    <Box
      sx={{
        display: "inline-flex",
        alignItems: "center",
        gap: 0.4,
        px: 1,
        py: 0.35,
        borderRadius: "999px",
        bgcolor: isPositive ? "#ECFDF5" : "#FEF2F2",
        color: isPositive ? "#059669" : "#DC2626",
        fontSize: "0.75rem",
        fontWeight: 700,
      }}
    >
      {isPositive ? (
        <TrendingUpRoundedIcon sx={{ fontSize: 15 }} />
      ) : (
        <TrendingDownRoundedIcon sx={{ fontSize: 15 }} />
      )}
      {isPositive ? "+" : ""}
      {percent.toFixed(1)}%
    </Box>
  );
}

export function DashboardKpiCards({
  state,
  onRetry,
  onClickUsers,
  onClickCalls,
  onClickReports,
}: DashboardKpiCardsProps) {
  if (state.loading) {
    return (
      <Grid container spacing={3}>
        {[1, 2, 3, 4].map((item) => (
          <Grid key={item} size={{ xs: 12, sm: 6, lg: 3 }}>
            <Paper
              elevation={0}
              sx={{
                p: 2.5,
                borderRadius: "12px",
                border: "1px solid #E2E8F0",
                bgcolor: "#FFFFFF",
                height: 156,
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <Skeleton variant="text" width="55%" height={22} />
              <Skeleton variant="text" width="45%" height={40} />
              <Skeleton variant="text" width="75%" height={18} />
            </Paper>
          </Grid>
        ))}
      </Grid>
    );
  }

  if (state.error || !state.data) {
    return (
      <WidgetStateWrapper
        loading={false}
        error={state.error ?? "KPI data unavailable"}
        onRetry={onRetry}
        minHeight={156}
      >
        <></>
      </WidgetStateWrapper>
    );
  }

  const { newUsers, messageVolume, oneOnOneCalls, pendingReports } = state.data;
  const hasPendingReports = pendingReports.total > 0;

  const baseCardSx = {
    p: 2.5,
    borderRadius: "12px",
    border: "1px solid #E2E8F0",
    bgcolor: "#FFFFFF",
    height: "100%",
    minHeight: 156,
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    transition: "transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease",
  };

  const clickableCardSx = {
    ...baseCardSx,
    cursor: "pointer",
    "&:hover": {
      transform: "translateY(-2px)",
      boxShadow: "0 10px 25px -5px rgba(15, 23, 42, 0.08)",
      borderColor: "#CBD5E1",
    },
  };

  return (
    <Grid container spacing={3}>
      {/* Card 1: Người dùng mới */}
      <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
        <Paper elevation={0} sx={clickableCardSx} onClick={onClickUsers}>
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <Typography sx={{ fontSize: "0.875rem", fontWeight: 600, color: "#64748B" }}>
              New Users
            </Typography>
            <Box
              sx={{
                width: 34,
                height: 34,
                borderRadius: "9px",
                bgcolor: "#F5F3FF",
                color: "#7C3AED",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <PeopleAltOutlinedIcon fontSize="small" />
            </Box>
          </Box>

          <Box sx={{ display: "flex", alignItems: "baseline", gap: 1.25, my: 1 }}>
            <Typography sx={{ fontSize: "1.75rem", fontWeight: 800, color: "#0F172A", lineHeight: 1.1 }}>
              {newUsers.value.toLocaleString("en-US")}
            </Typography>
            <TrendBadge percent={newUsers.changePercent} />
          </Box>

          <Typography sx={{ fontSize: "0.78rem", color: "#64748B" }}>
            Total system users:{" "}
            <Box component="span" sx={{ fontWeight: 600, color: "#334155" }}>
              {newUsers.totalUsers.toLocaleString("en-US")}
            </Box>
          </Typography>
        </Paper>
      </Grid>

      {/* Card 2: Lưu lượng tin nhắn */}
      <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
        <Paper elevation={0} sx={baseCardSx}>
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <Typography sx={{ fontSize: "0.875rem", fontWeight: 600, color: "#64748B" }}>
              Message Volume
            </Typography>
            <Box
              sx={{
                width: 34,
                height: 34,
                borderRadius: "9px",
                bgcolor: "#ECFEFF",
                color: "#0891B2",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <ChatBubbleOutlineRoundedIcon fontSize="small" />
            </Box>
          </Box>

          <Box sx={{ display: "flex", alignItems: "baseline", gap: 1.25, my: 1 }}>
            <Typography sx={{ fontSize: "1.75rem", fontWeight: 800, color: "#0F172A", lineHeight: 1.1 }}>
              {formatCompactNumber(messageVolume.value)}
            </Typography>
            <TrendBadge percent={messageVolume.changePercent} />
          </Box>

          <Typography sx={{ fontSize: "0.78rem", color: "#64748B" }}>
            Compare with previous period
          </Typography>
        </Paper>
      </Grid>

      {/* Card 3: Cuộc gọi 1-1 */}
      <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
        <Paper elevation={0} sx={clickableCardSx} onClick={onClickCalls}>
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <Typography sx={{ fontSize: "0.875rem", fontWeight: 600, color: "#64748B" }}>
              1-on-1 Calls
            </Typography>
            <Box
              sx={{
                width: 34,
                height: 34,
                borderRadius: "9px",
                bgcolor: "#EFF6FF",
                color: "#2563EB",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <CallOutlinedIcon fontSize="small" />
            </Box>
          </Box>

          <Box sx={{ display: "flex", alignItems: "baseline", gap: 1.25, my: 1 }}>
            <Typography sx={{ fontSize: "1.75rem", fontWeight: 800, color: "#0F172A", lineHeight: 1.1 }}>
              {oneOnOneCalls.value.toLocaleString("en-US")}
            </Typography>
            <TrendBadge percent={oneOnOneCalls.changePercent} />
          </Box>

          <Typography sx={{ fontSize: "0.78rem", color: "#64748B" }}>
            Avg:{" "}
            <Box component="span" sx={{ fontWeight: 600, color: "#334155" }}>
              {formatDuration(oneOnOneCalls.avgDurationSeconds)}
            </Box>{" "}
            / call
          </Typography>
        </Paper>
      </Grid>

      {/* Card 4: Báo cáo chờ xử lý */}
      <Grid size={{ xs: 12, sm: 6, lg: 3 }}>
        <Paper
          elevation={0}
          onClick={onClickReports}
          sx={{
            ...clickableCardSx,
            borderLeft: hasPendingReports
              ? "4px solid #EF4444"
              : "4px solid #10B981",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <Typography sx={{ fontSize: "0.875rem", fontWeight: 600, color: "#64748B" }}>
              Pending Reports
            </Typography>
            <Box
              sx={{
                width: 34,
                height: 34,
                borderRadius: "9px",
                bgcolor: hasPendingReports ? "#FEF2F2" : "#ECFDF5",
                color: hasPendingReports ? "#EF4444" : "#10B981",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {hasPendingReports ? (
                <ReportProblemOutlinedIcon fontSize="small" />
              ) : (
                <CheckCircleOutlineRoundedIcon fontSize="small" />
              )}
            </Box>
          </Box>

          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", my: 1 }}>
            <Typography
              sx={{
                fontSize: "1.75rem",
                fontWeight: 800,
                color: hasPendingReports ? "#DC2626" : "#059669",
                lineHeight: 1.1,
              }}
            >
              {pendingReports.total}
            </Typography>

            <Box
              sx={{
                display: "inline-flex",
                alignItems: "center",
                gap: 0.5,
                fontSize: "0.78rem",
                fontWeight: 700,
                color: hasPendingReports ? "#DC2626" : "#059669",
              }}
            >
              Review now
              <ArrowForwardRoundedIcon sx={{ fontSize: 15 }} />
            </Box>
          </Box>

          <Typography sx={{ fontSize: "0.78rem", color: "#64748B" }}>
            Account:{" "}
            <Box component="span" sx={{ fontWeight: 600, color: "#334155" }}>
              {pendingReports.accountCount}
            </Box>{" "}
            | Message:{" "}
            <Box component="span" sx={{ fontWeight: 600, color: "#334155" }}>
              {pendingReports.messageCount}
            </Box>
          </Typography>
        </Paper>
      </Grid>
    </Grid>
  );
}
