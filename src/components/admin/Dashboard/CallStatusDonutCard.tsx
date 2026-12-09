import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import type {
  CallStatusCategory,
  CallStatusData,
  WidgetState,
} from "../../../types/admin/dashboardAdmin.type";
import { WidgetStateWrapper } from "./WidgetStateWrapper";

interface CallStatusDonutCardProps {
  state: WidgetState<CallStatusData>;
  onRetry: () => void;
  onSelectStatus: (status?: CallStatusCategory) => void;
}

export function CallStatusDonutCard({
  state,
  onRetry,
  onSelectStatus,
}: CallStatusDonutCardProps) {
  const isEmpty =
    !state.loading &&
    !state.error &&
    (!state.data || state.data.totalCalls === 0);

  const data = state.data;
  const showTurnAlert =
    data !== null &&
    data.failedRatePercent > data.failedAlertThresholdPercent;

  return (
    <WidgetStateWrapper
      loading={state.loading}
      error={state.error}
      isEmpty={isEmpty}
      onRetry={onRetry}
      minHeight={340}
      skeletonHeight={240}
    >
      <Paper
        elevation={0}
        sx={{
          p: 3,
          borderRadius: "12px",
          border: "1px solid #E2E8F0",
          bgcolor: "#FFFFFF",
          height: "100%",
          minHeight: 340,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          gap: 2,
        }}
      >
        <Box
          onClick={() => onSelectStatus(undefined)}
          sx={{ cursor: "pointer" }}
        >
          <Typography sx={{ fontSize: "1rem", fontWeight: 700, color: "#0F172A" }}>
            Call Status
          </Typography>
          <Typography sx={{ fontSize: "0.78rem", color: "#64748B", mt: 0.25 }}>
            Click to view details
          </Typography>
        </Box>

        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            alignItems: "center",
            gap: 2.5,
          }}
        >
          <Box sx={{ position: "relative", width: 175, height: 175, flexShrink: 0 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data?.segments ?? []}
                  dataKey="count"
                  nameKey="label"
                  cx="50%"
                  cy="50%"
                  innerRadius={54}
                  outerRadius={78}
                  paddingAngle={3}
                  stroke="none"
                  onClick={(entry) => {
                    if (entry?.key) {
                      onSelectStatus(entry.key as CallStatusCategory);
                    }
                  }}
                  style={{ cursor: "pointer" }}
                >
                  {(data?.segments ?? []).map((seg) => (
                    <Cell key={seg.key} fill={seg.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) => [
                    Number(value ?? 0).toLocaleString("en-US"),
                    "Calls",
                  ]}
                />
              </PieChart>
            </ResponsiveContainer>

            <Box
              onClick={() => onSelectStatus(undefined)}
              sx={{
                position: "absolute",
                inset: 0,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                pointerEvents: "none",
              }}
            >
              <Typography sx={{ fontSize: "1.25rem", fontWeight: 800, color: "#0F172A", lineHeight: 1.1 }}>
                {(data?.totalCalls ?? 0).toLocaleString("en-US")}
              </Typography>
              <Typography sx={{ fontSize: "0.72rem", color: "#64748B" }}>
                Total calls
              </Typography>
            </Box>
          </Box>

          <Box sx={{ flex: 1, width: "100%", display: "flex", flexDirection: "column", gap: 1.25 }}>
            {(data?.segments ?? []).map((seg) => (
              <Box
                key={seg.key}
                onClick={() => onSelectStatus(seg.key)}
                sx={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  p: 1,
                  borderRadius: "8px",
                  cursor: "pointer",
                  "&:hover": { bgcolor: "#F8FAFC" },
                }}
              >
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, minWidth: 0 }}>
                  <Box
                    sx={{
                      width: 10,
                      height: 10,
                      borderRadius: "50%",
                      bgcolor: seg.color,
                      flexShrink: 0,
                    }}
                  />
                  <Typography
                    sx={{
                      fontSize: "0.8rem",
                      fontWeight: 600,
                      color: "#334155",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {seg.label}
                  </Typography>
                </Box>

                <Typography sx={{ fontSize: "0.8rem", fontWeight: 700, color: "#0F172A", ml: 1, flexShrink: 0 }}>
                  {seg.count.toLocaleString("en-US")} ({seg.percentage}%)
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>

        {showTurnAlert && (
          <Alert
            severity="error"
            icon={<WarningAmberRoundedIcon fontSize="small" />}
            onClick={() => onSelectStatus("failed")}
            sx={{
              cursor: "pointer",
              borderRadius: "10px",
              py: 0.5,
              fontSize: "0.78rem",
              fontWeight: 600,
            }}
          >
            Abnormally high connection failure rate ({data?.failedRatePercent}%), check TURN service
          </Alert>
        )}
      </Paper>
    </WidgetStateWrapper>
  );
}
