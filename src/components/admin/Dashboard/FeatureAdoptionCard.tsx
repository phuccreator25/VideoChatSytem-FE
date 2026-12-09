import Box from "@mui/material/Box";
import Divider from "@mui/material/Divider";
import LinearProgress from "@mui/material/LinearProgress";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import ScreenShareOutlinedIcon from "@mui/icons-material/ScreenShareOutlined";
import SmartToyOutlinedIcon from "@mui/icons-material/SmartToyOutlined";
import DescriptionOutlinedIcon from "@mui/icons-material/DescriptionOutlined";
import type {
  FeatureAdoptionData,
  WidgetState,
} from "../../../types/admin/dashboardAdmin.type";
import { WidgetStateWrapper } from "./WidgetStateWrapper";

interface FeatureAdoptionCardProps {
  state: WidgetState<FeatureAdoptionData>;
  onRetry: () => void;
}

export function FeatureAdoptionCard({
  state,
  onRetry,
}: FeatureAdoptionCardProps) {
  const isEmpty = !state.loading && !state.error && !state.data;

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
          justifyContent: "space-between",
        }}
      >
        <Box>
          <Typography sx={{ fontSize: "1rem", fontWeight: 700, color: "#0F172A" }}>
            Feature Adoption
          </Typography>
          <Typography sx={{ fontSize: "0.78rem", color: "#64748B", mt: 0.25, mb: 1 }}>
            Usage rate of advanced features in the selected period
          </Typography>
        </Box>

        {/* Block 1: Screen Sharing */}
        <Box
          sx={{
            p: 2,
            borderRadius: "10px",
            bgcolor: "#F8FAFC",
            border: "1px solid #E2E8F0",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.5 }}>
            <Box
              sx={{
                width: 32,
                height: 32,
                borderRadius: "8px",
                bgcolor: "#F5F3FF",
                color: "#7C3AED",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <ScreenShareOutlinedIcon fontSize="small" />
            </Box>
            <Typography sx={{ fontSize: "0.875rem", fontWeight: 700, color: "#0F172A" }}>
              Screen Sharing
            </Typography>
          </Box>

          <Box
            sx={{
              display: "flex",
              alignItems: "baseline",
              justifyContent: "space-between",
              mb: 1,
            }}
          >
            <Typography sx={{ fontSize: "1.5rem", fontWeight: 800, color: "#7C3AED" }}>
              {state.data?.screenSharing.percentage ?? 0}%
            </Typography>
            <Typography sx={{ fontSize: "0.8rem", fontWeight: 600, color: "#334155" }}>
              {(state.data?.screenSharing.sharedCallsCount ?? 0).toLocaleString("en-US")} calls
            </Typography>
          </Box>

          <LinearProgress
            variant="determinate"
            value={Math.min(100, state.data?.screenSharing.percentage ?? 0)}
            sx={{
              height: 8,
              borderRadius: 999,
              bgcolor: "#E2E8F0",
              "& .MuiLinearProgress-bar": {
                borderRadius: 999,
                bgcolor: "#7C3AED",
              },
            }}
          />
          <Typography sx={{ fontSize: "0.75rem", color: "#64748B", mt: 1 }}>
            Out of {(state.data?.screenSharing.totalCallsCount ?? 0).toLocaleString("en-US")} total calls
          </Typography>
        </Box>

        <Divider sx={{ borderColor: "#F1F5F9" }} />

        {/* Block 2: AI Chatbot & Transcript */}
        <Box>
          <Typography sx={{ fontSize: "0.875rem", fontWeight: 700, color: "#0F172A", mb: 1.5, mt: 1.5 }}>
            AI Chatbot &amp; Transcript (RAG)
          </Typography>

          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
              gap: 1.5,
            }}
          >
            <Box
              sx={{
                p: 1.75,
                borderRadius: "10px",
                bgcolor: "#ECFEFF",
                border: "1px solid #CFFAFE",
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, mb: 0.75 }}>
                <SmartToyOutlinedIcon sx={{ fontSize: 18, color: "#0891B2" }} />
                <Typography sx={{ fontSize: "0.75rem", fontWeight: 600, color: "#0E7490" }}>
                  Chatbot Queries
                </Typography>
              </Box>
              <Typography sx={{ fontSize: "1.35rem", fontWeight: 800, color: "#0F172A" }}>
                {(state.data?.aiFeatures.chatbotQueriesCount ?? 0).toLocaleString("en-US")}
              </Typography>
              <Typography sx={{ fontSize: "0.72rem", color: "#64748B", mt: 0.25 }}>
                Total queries
              </Typography>
            </Box>

            <Box
              sx={{
                p: 1.75,
                borderRadius: "10px",
                bgcolor: "#EFF6FF",
                border: "1px solid #DBEAFE",
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, mb: 0.75 }}>
                <DescriptionOutlinedIcon sx={{ fontSize: 18, color: "#2563EB" }} />
                <Typography sx={{ fontSize: "0.75rem", fontWeight: 600, color: "#1D4ED8" }}>
                  Transcripts Created
                </Typography>
              </Box>
              <Typography sx={{ fontSize: "1.35rem", fontWeight: 800, color: "#0F172A" }}>
                {(state.data?.aiFeatures.transcriptsCreatedCount ?? 0).toLocaleString("en-US")}
              </Typography>
              <Typography sx={{ fontSize: "0.72rem", color: "#64748B", mt: 0.25 }}>
                Generated records
              </Typography>
            </Box>
          </Box>
        </Box>
      </Paper>
    </WidgetStateWrapper>
  );
}
