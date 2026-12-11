import { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import IconButton from "@mui/material/IconButton";
import InputBase from "@mui/material/InputBase";
import MenuItem from "@mui/material/MenuItem";
import Paper from "@mui/material/Paper";
import Select from "@mui/material/Select";
import Stack from "@mui/material/Stack";
import Tab from "@mui/material/Tab";
import TablePagination from "@mui/material/TablePagination";
import Tabs from "@mui/material/Tabs";
import Typography from "@mui/material/Typography";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import { useSearchParams } from "react-router-dom";
import { BackgroundGrid } from "../../components/admin/Backgrounds/BackgroundGrid";
import { BackgroundGridSkeleton } from "../../components/admin/Backgrounds/BackgroundGridSkeleton";
import { BackgroundFormModal } from "../../components/admin/Backgrounds/BackgroundFormModal";
import { BackgroundDeleteModal } from "../../components/admin/Backgrounds/BackgroundDeleteModal";
import { useBackgroundAdmin } from "../../hooks/admin/backgroundAdmin.hook";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";

export function BackgroundAdminPage() {
  const { ui, data, handler } = useBackgroundAdmin();
  const [searchParams, setSearchParams] = useSearchParams();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await handler.onGetData();
    } finally {
      setTimeout(() => setIsRefreshing(false), 500);
    }
  };

  const handleChangePage = (_: unknown, newPage: number) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set("page", (newPage + 1).toString());
    setSearchParams(newParams);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set("limit", event.target.value);
    newParams.set("page", "1");
    setSearchParams(newParams);
  };

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
      {/* Header */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        alignItems={{ xs: "flex-start", sm: "center" }}
        justifyContent="space-between"
        spacing={2}
      >
        <Box>
          <Typography
            variant="h5"
            sx={{
              fontWeight: 700,
              fontSize: { xs: "1.35rem", sm: "1.5rem" },
              letterSpacing: "-0.02em",
              color: "#0F172A",
            }}
          >
            Chat Backgrounds
          </Typography>
          <Typography sx={{ fontSize: 13.5, color: "#64748B", mt: 0.5 }}>
            Manage preset gradients, patterns, and system wallpapers available to users.
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<AddRoundedIcon />}
          onClick={handler.handleOpenCreate}
          sx={{ px: 2.25, py: 1, boxShadow: "0 4px 12px rgba(124, 58, 237, 0.25)" }}
        >
          Add Background
        </Button>
      </Stack>

      {/* Summary & Filters Card */}
      <Card sx={{ p: 2, borderRadius: 3, border: "1px solid #E2E8F0" }}>
        <Stack spacing={2}>
          <Stack
            direction={{ xs: "column", md: "row" }}
            alignItems={{ xs: "stretch", md: "center" }}
            justifyContent="space-between"
            spacing={2}
          >
            <Tabs
              value={ui.typeFilter}
              onChange={(_, val) => handler.setTypeFilter(val)}
              sx={{
                minHeight: 38,
                "& .MuiTab-root": {
                  minHeight: 38,
                  textTransform: "none",
                  fontWeight: 600,
                  fontSize: 13.5,
                },
              }}
            >
              <Tab value="all" label="All" />
              <Tab value="gradient" label="Gradients" />
              <Tab value="pattern" label="Patterns" />
              <Tab value="image" label="System Images" />
            </Tabs>
          </Stack>

          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5} alignItems={{ xs: "stretch", sm: "center" }}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                bgcolor: "#F8FAFC",
                border: "1px solid #E2E8F0",
                borderRadius: "10px",
                px: 1.5,
                height: 40,
                flex: 1,
                transition: "all 0.2s ease",
                "&:hover": {
                  borderColor: "#CBD5E1",
                },
                "&:focus-within": {
                  bgcolor: "#FFFFFF",
                  borderColor: "#7C3AED",
                  boxShadow: "0 0 0 3px rgba(124, 58, 237, 0.12)",
                },
              }}
            >
              <SearchRoundedIcon sx={{ color: "#94A3B8", fontSize: 20, mr: 1, flexShrink: 0 }} />
              <InputBase
                placeholder="Search background by name..."
                value={ui.searchInput}
                onChange={(e) => handler.setSearchInput(e.target.value)}
                sx={{
                  color: "#0F172A",
                  fontSize: "0.85rem",
                  width: "100%",
                  "& ::placeholder": { color: "#94A3B8", opacity: 1 },
                }}
              />
              {ui.searchInput && (
                <IconButton
                  size="small"
                  aria-label="Clear search"
                  onClick={() => handler.setSearchInput("")}
                  sx={{ p: 0.5, color: "#94A3B8" }}
                >
                  <CloseRoundedIcon sx={{ fontSize: 16 }} />
                </IconButton>
              )}
            </Box>

            <Select
              size="small"
              value={ui.statusFilter}
              onChange={(e) => handler.setStatusFilter(e.target.value)}
              sx={{
                height: 40,
                minWidth: 150,
                borderRadius: "10px",
                bgcolor: "#F8FAFC",
                fontSize: "0.85rem",
                fontWeight: 600,
                color: "#334155",
                "& .MuiOutlinedInput-notchedOutline": {
                  borderColor: "#E2E8F0",
                },
                "&:hover .MuiOutlinedInput-notchedOutline": {
                  borderColor: "#CBD5E1",
                },
                "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                  borderColor: "#7C3AED",
                },
              }}
            >
              <MenuItem value="all">All Status</MenuItem>
              <MenuItem value="true">Active Only</MenuItem>
              <MenuItem value="false">Hidden Only</MenuItem>
            </Select>

            {/* Refresh Button đồng bộ với CallFilters / ReportFilters / UserFilters */}
            <Button
              variant="outlined"
              size="small"
              onClick={handleRefresh}
              disabled={isRefreshing}
              startIcon={
                <RefreshRoundedIcon
                  sx={{
                    fontSize: 18,
                    transition: "transform 0.5s ease",
                    transform: isRefreshing ? "rotate(360deg)" : "none",
                  }}
                />
              }
              sx={{
                height: 40,
                textTransform: "none",
                fontSize: "0.835rem",
                fontWeight: 600,
                color: "#475569",
                borderColor: "#E2E8F0",
                bgcolor: "#FFFFFF",
                borderRadius: "10px",
                px: { xs: 1.5, sm: 2 },
                flexShrink: 0,
                "&:hover": {
                  bgcolor: "#F8FAFC",
                  borderColor: "#CBD5E1",
                  color: "#1E293B",
                },
              }}
            >
              Refresh
            </Button>
          </Stack>
        </Stack>
      </Card>

      {/* Grid */}
      {ui.loading ? (
        <BackgroundGridSkeleton count={ui.limit} />
      ) : (
        <BackgroundGrid
          items={data.items}
          onToggleActive={handler.handleToggleActive}
          onEdit={handler.handleOpenEdit}
          onDelete={handler.handleOpenDelete}
        />
      )}

      {/* Pagination đồng bộ hoàn toàn với CallTable & UserTable */}
      <Paper
        sx={{
          width: "100%",
          borderRadius: "16px",
          border: "1px solid #E2E8F0",
          overflow: "hidden",
        }}
      >
        <TablePagination
          rowsPerPageOptions={[8, 12, 16, 24]}
          component="div"
          count={data.pagination.total}
          rowsPerPage={ui.limit}
          page={ui.page - 1}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
          sx={{
            "& .MuiTablePagination-selectLabel, & .MuiTablePagination-displayedRows": {
              fontSize: "0.8rem",
              color: "#64748B",
            },
          }}
        />
      </Paper>

      {/* Create / Edit Modal */}
      <BackgroundFormModal
        open={ui.isModalOpen}
        editingItem={ui.editingItem}
        isSubmitting={ui.submitting}
        onClose={handler.handleCloseModal}
        onSubmit={handler.handleSave}
      />

      {/* Delete Confirmation Modal */}
      <BackgroundDeleteModal
        open={Boolean(ui.deleteTarget)}
        targetItem={ui.deleteTarget}
        usageCount={ui.deleteUsageCount}
        isLoadingUsage={ui.loadingUsage}
        isDeleting={ui.deleting}
        onClose={handler.handleCloseDelete}
        onHideInstead={handler.handleHideInstead}
        onConfirm={handler.handleConfirmDelete}
      />
    </Box>
  );
}
