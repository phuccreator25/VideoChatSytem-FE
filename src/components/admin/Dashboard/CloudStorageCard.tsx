import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import CloudQueueRoundedIcon from "@mui/icons-material/CloudQueueRounded";
import type {
  CloudStorageData,
  WidgetState,
} from "../../../types/admin/dashboardAdmin.type";
import { WidgetStateWrapper } from "./WidgetStateWrapper";

interface CloudStorageCardProps {
  state: WidgetState<CloudStorageData>;
  onRetry: () => void;
}

const formatStorageSize = (bytes: number): string => {
  const gb = 1024 * 1024 * 1024;
  const mb = 1024 * 1024;
  if (bytes >= gb) {
    return `${(bytes / gb).toFixed(1)} GB`;
  }
  return `${(bytes / mb).toFixed(1)} MB`;
};

export function CloudStorageCard({ state, onRetry }: CloudStorageCardProps) {
  const isEmpty =
    !state.loading &&
    !state.error &&
    (!state.data || state.data.totalUsedBytes === 0);

  const data = state.data;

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
          gap: 2.5,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 2 }}>
          <Box>
            <Typography sx={{ fontSize: "1rem", fontWeight: 700, color: "#0F172A" }}>
              Cloud Storage Usage
            </Typography>
            <Typography sx={{ fontSize: "0.78rem", color: "#64748B", mt: 0.25 }}>
              Total stored attachments categorized by file type
            </Typography>
          </Box>

          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: "10px",
              bgcolor: "#EFF6FF",
              color: "#2563EB",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
            }}
          >
            <CloudQueueRoundedIcon />
          </Box>
        </Box>

        {/* Tổng đã dùng (không hiển thị hạn mức) */}
        <Box sx={{ display: "flex", alignItems: "baseline", gap: 1.5 }}>
          <Typography sx={{ fontSize: "2rem", fontWeight: 800, color: "#0F172A", lineHeight: 1.1 }}>
            {formatStorageSize(data?.totalUsedBytes ?? 0)}
          </Typography>
          <Typography sx={{ fontSize: "0.825rem", color: "#64748B", fontWeight: 500 }}>
            ({(data?.totalFilesCount ?? 0).toLocaleString("en-US")} files)
          </Typography>
        </Box>

        {/* Stacked Bar theo loại file */}
        <Box>
          <Box
            sx={{
              width: "100%",
              height: 18,
              borderRadius: "999px",
              overflow: "hidden",
              display: "flex",
              bgcolor: "#F1F5F9",
              gap: "2px",
            }}
          >
            {(data?.breakdown ?? []).map((item) => (
              <Box
                key={item.key}
                sx={{
                  width: `${item.percentage}%`,
                  bgcolor: item.color,
                  height: "100%",
                  transition: "width 0.3s ease",
                }}
              />
            ))}
          </Box>

          {/* Breakdown Legend */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "repeat(3, minmax(0, 1fr))" },
              gap: 1.5,
              mt: 2.5,
            }}
          >
            {(data?.breakdown ?? []).map((item) => (
              <Box
                key={item.key}
                sx={{
                  p: 1.5,
                  borderRadius: "10px",
                  bgcolor: "#F8FAFC",
                  border: "1px solid #E2E8F0",
                }}
              >
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, mb: 0.5 }}>
                  <Box
                    sx={{
                      width: 10,
                      height: 10,
                      borderRadius: "3px",
                      bgcolor: item.color,
                      flexShrink: 0,
                    }}
                  />
                  <Typography sx={{ fontSize: "0.78rem", fontWeight: 600, color: "#475569" }}>
                    {item.label}
                  </Typography>
                </Box>
                <Typography sx={{ fontSize: "1rem", fontWeight: 700, color: "#0F172A" }}>
                  {formatStorageSize(item.usedBytes)}
                </Typography>
                <Typography sx={{ fontSize: "0.75rem", color: "#64748B" }}>
                  {item.percentage}% of total storage
                </Typography>
              </Box>
            ))}
          </Box>
        </Box>
      </Paper>
    </WidgetStateWrapper>
  );
}
