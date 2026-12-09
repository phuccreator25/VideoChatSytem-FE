import type { ReactNode } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Paper from "@mui/material/Paper";
import Skeleton from "@mui/material/Skeleton";
import Typography from "@mui/material/Typography";
import ErrorOutlineRoundedIcon from "@mui/icons-material/ErrorOutlineRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import InboxOutlinedIcon from "@mui/icons-material/InboxOutlined";

interface WidgetStateWrapperProps {
  loading: boolean;
  error: string | null;
  isEmpty?: boolean;
  emptyMessage?: string;
  emptyIcon?: ReactNode;
  onRetry?: () => void;
  minHeight?: number | string;
  skeletonHeight?: number;
  children: ReactNode;
  noPaper?: boolean;
}

export function WidgetStateWrapper({
  loading,
  error,
  isEmpty = false,
  emptyMessage = "No data available for this period",
  emptyIcon,
  onRetry,
  minHeight = 220,
  skeletonHeight = 160,
  children,
  noPaper = false,
}: WidgetStateWrapperProps) {
  const wrapContent = (content: ReactNode) => {
    if (noPaper) return content;
    return (
      <Paper
        elevation={0}
        sx={{
          p: 3,
          borderRadius: "12px",
          border: "1px solid #E2E8F0",
          bgcolor: "#FFFFFF",
          height: "100%",
          minHeight,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        {content}
      </Paper>
    );
  };

  if (loading) {
    return wrapContent(
      <Box sx={{ width: "100%", display: "flex", flexDirection: "column", gap: 1.5 }}>
        <Skeleton variant="text" width="42%" height={26} />
        <Skeleton
          variant="rounded"
          width="100%"
          height={skeletonHeight}
          sx={{ borderRadius: "10px" }}
        />
      </Box>
    );
  }

  if (error) {
    return wrapContent(
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          gap: 1.5,
          py: 3,
        }}
      >
        <Box
          sx={{
            width: 44,
            height: 44,
            borderRadius: "50%",
            bgcolor: "#FEF2F2",
            color: "#EF4444",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <ErrorOutlineRoundedIcon />
        </Box>
        <Typography sx={{ fontSize: "0.875rem", fontWeight: 600, color: "#0F172A" }}>
          Failed to load data
        </Typography>
        <Typography sx={{ fontSize: "0.8rem", color: "#64748B", maxWidth: 320 }}>
          {error}
        </Typography>
        {onRetry && (
          <Button
            size="small"
            variant="outlined"
            startIcon={<RefreshRoundedIcon fontSize="small" />}
            onClick={onRetry}
            sx={{
              mt: 0.5,
              borderColor: "#CBD5E1",
              color: "#0F172A",
              "&:hover": { borderColor: "#94A3B8", bgcolor: "#F8FAFC" },
            }}
          >
            Retry
          </Button>
        )}
      </Box>
    );
  }

  if (isEmpty) {
    return wrapContent(
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
          gap: 1.25,
          py: 4,
        }}
      >
        {emptyIcon ?? (
          <Box
            sx={{
              width: 44,
              height: 44,
              borderRadius: "50%",
              bgcolor: "#F1F5F9",
              color: "#64748B",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <InboxOutlinedIcon />
          </Box>
        )}
        <Typography sx={{ fontSize: "0.875rem", fontWeight: 500, color: "#64748B" }}>
          {emptyMessage}
        </Typography>
      </Box>
    );
  }

  return <>{children}</>;
}
