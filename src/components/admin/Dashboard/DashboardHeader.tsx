import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import { keyframes } from "@emotion/react";
import type { DashboardDateRange } from "../../../types/admin/dashboardAdmin.type";

const spinAnimation = keyframes`
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
`;

type DashboardHeaderProps = {
  dateRange: DashboardDateRange;
  lastUpdated: Date | null;
  isRefreshing: boolean;
  onChangeDateRange: (next: DashboardDateRange) => void;
  onRefresh: () => void;
}

const formatTime = (date: Date | null) => {
  if (!date) return "--:--:--";
  return date.toLocaleTimeString("vi-VN", {
    hour12: false,
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
};

const dateInputSx = {
  width: 152,
  "& .MuiOutlinedInput-root": {
    height: 36,
    borderRadius: "8px",
    bgcolor: "#F8FAFC",
    fontSize: "0.8125rem",
    fontWeight: 600,
    color: "#0F172A",
    "& input": {
      colorScheme: "light", 
    },
    "& input::-webkit-calendar-picker-indicator": {
      filter: "invert(0)", 
      opacity: 1,
      cursor: "pointer",
    },
    "& fieldset": {
      borderColor: "#E2E8F0",
    },
    "&:hover fieldset": {
      borderColor: "#CBD5E1",
    },
    "&.Mui-focused fieldset": {
      borderColor: "#7C3AED",
      borderWidth: "1.5px",
    },
  },
  "& .MuiInputLabel-root": {
    fontSize: "0.78rem",
    fontWeight: 600,
    color: "#64748B",
    "&.Mui-focused": {
      color: "#7C3AED",
    },
  },
};

export function DashboardHeader({
  dateRange,
  lastUpdated,
  isRefreshing,
  onChangeDateRange,
  onRefresh,
}: DashboardHeaderProps) {
  const handleFromDateChange = (value: string) => {
    if (!value) return;
    const nextToDate = value > dateRange.toDate ? value : dateRange.toDate;
    onChangeDateRange({ fromDate: value, toDate: nextToDate });
  };

  const handleToDateChange = (value: string) => {
    if (!value) return;
    const nextFromDate = value < dateRange.fromDate ? value : dateRange.fromDate;
    onChangeDateRange({ fromDate: nextFromDate, toDate: value });
  };

  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: { xs: "column", lg: "row" },
        alignItems: { xs: "flex-start", lg: "center" },
        justifyContent: "space-between",
        gap: 2,
      }}
    >
      <Typography
        variant="h5"
        sx={{
          fontWeight: 800,
          fontSize: { xs: "1.35rem", sm: "1.5rem" },
          letterSpacing: "-0.02em",
          color: "#0F172A",
        }}
      >
        Dashboard Overview
      </Typography>

      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          gap: 1.5,
        }}
      >
        {/* Custom From Date - To Date Picker */}
        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: 1.25,
            px: 1.5,
            py: 1.5,
            bgcolor: "#FFFFFF",
            border: "1px solid #E2E8F0",
            borderRadius: "12px",
          }}
        >
          <CalendarMonthRoundedIcon
            sx={{ fontSize: 18, color: "#7C3AED", display: { xs: "none", sm: "block" } }}
          />
          <TextField
            label="From date"
            type="date"
            size="small"
            value={dateRange.fromDate}
            onChange={(e) => handleFromDateChange(e.target.value)}
            slotProps={{
              inputLabel: { shrink: true },
              htmlInput: { max: dateRange.toDate },
            }}
            sx={dateInputSx}
          />
          <Typography sx={{ fontSize: "0.85rem", color: "#94A3B8", fontWeight: 600 }}>
            —
          </Typography>
          <TextField
            label="To date"
            type="date"
            size="small"
            value={dateRange.toDate}
            onChange={(e) => handleToDateChange(e.target.value)}
            slotProps={{
              inputLabel: { shrink: true },
              htmlInput: { min: dateRange.fromDate },
            }}
            sx={dateInputSx}
          />
        </Box>

        <Typography
          sx={{
            fontSize: "0.78rem",
            color: "#64748B",
            whiteSpace: "nowrap",
          }}
        >
          Last updated: {formatTime(lastUpdated)}
        </Typography>

        <Button
          variant="outlined"
          size="small"
          disabled={isRefreshing}
          onClick={onRefresh}
          startIcon={
            <RefreshRoundedIcon
              sx={{
                fontSize: 18,
                animation: isRefreshing
                  ? `${spinAnimation} 0.9s linear infinite`
                  : "none",
              }}
            />
          }
          sx={{
            bgcolor: "#FFFFFF",
            borderColor: "#E2E8F0",
            color: "#0F172A",
            px: 1.75,
            py: 0.75,
            borderRadius: "10px",
            "&:hover": {
              borderColor: "#CBD5E1",
              bgcolor: "#F8FAFC",
            },
          }}
        >
          Refresh
        </Button>
      </Box>
    </Box>
  );
}
