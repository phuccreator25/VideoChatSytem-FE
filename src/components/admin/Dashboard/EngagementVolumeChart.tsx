import { useState } from "react";
import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type {
  EngagementVolumeData,
  WidgetState,
} from "../../../types/admin/dashboardAdmin.type";
import { WidgetStateWrapper } from "./WidgetStateWrapper";

interface EngagementVolumeChartProps {
  state: WidgetState<EngagementVolumeData>;
  onRetry: () => void;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    dataKey?: string;
    value?: number;
    color?: string;
    name?: string;
    payload?: { fullLabel?: string };
  }>;
}

function VolumeTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const fullLabel = payload[0]?.payload?.fullLabel ?? "";

  return (
    <Paper
      elevation={3}
      sx={{
        p: 1.5,
        borderRadius: "10px",
        border: "1px solid #E2E8F0",
        bgcolor: "#FFFFFF",
        minWidth: 180,
      }}
    >
      <Typography sx={{ fontSize: "0.78rem", fontWeight: 700, color: "#0F172A", mb: 0.75 }}>
        {fullLabel}
      </Typography>
      {payload.map((entry) => (
        <Box
          key={entry.dataKey}
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2,
            py: 0.25,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
            <Box
              sx={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                bgcolor: entry.color,
              }}
            />
            <Typography sx={{ fontSize: "0.78rem", color: "#64748B" }}>
              {entry.name}
            </Typography>
          </Box>
          <Typography sx={{ fontSize: "0.8rem", fontWeight: 700, color: "#0F172A" }}>
            {(entry.value ?? 0).toLocaleString("en-US")}
          </Typography>
        </Box>
      ))}
    </Paper>
  );
}

export function EngagementVolumeChart({
  state,
  onRetry,
}: EngagementVolumeChartProps) {
  const [showMessages, setShowMessages] = useState(true);
  const [showCalls, setShowCalls] = useState(true);

  const isEmpty = !state.loading && !state.error && (state.data?.points.length ?? 0) === 0;

  return (
    <WidgetStateWrapper
      loading={state.loading}
      error={state.error}
      isEmpty={isEmpty}
      onRetry={onRetry}
      minHeight={360}
      skeletonHeight={270}
    >
      <Paper
        elevation={0}
        sx={{
          p: 3,
          borderRadius: "12px",
          border: "1px solid #E2E8F0",
          bgcolor: "#FFFFFF",
          height: "100%",
          minHeight: 360,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 1.5,
            mb: 2.5,
          }}
        >
          <Box>
            <Typography sx={{ fontSize: "1rem", fontWeight: 700, color: "#0F172A" }}>
              Engagement Volume (Chat &amp; Calls)
            </Typography>
            <Typography sx={{ fontSize: "0.78rem", color: "#64748B", mt: 0.25 }}>
              Compare message volume and 1-on-1 calls over time
            </Typography>
          </Box>

          {/* Interactive Legend */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
            <Box
              onClick={() => setShowMessages((prev) => !prev)}
              sx={{
                display: "inline-flex",
                alignItems: "center",
                gap: 0.75,
                px: 1.25,
                py: 0.5,
                borderRadius: "8px",
                border: "1px solid #E2E8F0",
                cursor: "pointer",
                opacity: showMessages ? 1 : 0.45,
                bgcolor: showMessages ? "#F5F3FF" : "#F8FAFC",
                transition: "opacity 0.15s ease",
              }}
            >
              <Box sx={{ width: 10, height: 10, borderRadius: "3px", bgcolor: "#7C3AED" }} />
              <Typography sx={{ fontSize: "0.78rem", fontWeight: 600, color: "#0F172A" }}>
                Messages
              </Typography>
            </Box>

            <Box
              onClick={() => setShowCalls((prev) => !prev)}
              sx={{
                display: "inline-flex",
                alignItems: "center",
                gap: 0.75,
                px: 1.25,
                py: 0.5,
                borderRadius: "8px",
                border: "1px solid #E2E8F0",
                cursor: "pointer",
                opacity: showCalls ? 1 : 0.45,
                bgcolor: showCalls ? "#ECFEFF" : "#F8FAFC",
                transition: "opacity 0.15s ease",
              }}
            >
              <Box sx={{ width: 10, height: 3, borderRadius: "2px", bgcolor: "#06B6D4" }} />
              <Typography sx={{ fontSize: "0.78rem", fontWeight: 600, color: "#0F172A" }}>
                1-on-1 Calls
              </Typography>
            </Box>
          </Box>
        </Box>

        <Box sx={{ width: "100%", height: 270 }}>
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={state.data?.points ?? []}
              margin={{ top: 8, right: 8, left: -10, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 12, fill: "#64748B" }}
                axisLine={{ stroke: "#E2E8F0" }}
                tickLine={false}
              />
              <YAxis
                yAxisId="left"
                tick={{ fontSize: 12, fill: "#64748B" }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v: number) =>
                  v >= 1000 ? `${(v / 1000).toFixed(0)}k` : String(v)
                }
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                tick={{ fontSize: 12, fill: "#64748B" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<VolumeTooltip />} />

              {showMessages && (
                <Bar
                  yAxisId="left"
                  dataKey="messages"
                  name="Messages"
                  fill="#7C3AED"
                  fillOpacity={0.85}
                  radius={[6, 6, 0, 0]}
                  maxBarSize={36}
                />
              )}

              {showCalls && (
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="calls"
                  name="1-on-1 Calls"
                  stroke="#06B6D4"
                  strokeWidth={2.5}
                  dot={{ r: 3.5, fill: "#06B6D4", strokeWidth: 2, stroke: "#FFFFFF" }}
                  activeDot={{ r: 5.5 }}
                />
              )}
            </ComposedChart>
          </ResponsiveContainer>
        </Box>
      </Paper>
    </WidgetStateWrapper>
  );
}
