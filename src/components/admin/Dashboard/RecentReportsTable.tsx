import React from "react";
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from "@mui/material";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import RefreshIcon from "@mui/icons-material/Refresh";
import PersonOutlineIcon from "@mui/icons-material/PersonOutline";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";

// Điều chỉnh lại đường dẫn import cho khớp với tên file chứa các type của bạn
import type {
  RecentReportItem,
  RecentReportsData,
  RecentReportTargetType,
  WidgetState
} from '../../../types/admin/dashboardAdmin.type.ts'
import { ACCOUNT_REASONS, MESSAGE_REASONS } from '../../../data/Report.data';
import { maskId } from '../../../helpers/admin/userAdmin.helper';

const getReasonLabel = (
  targetType: RecentReportTargetType,
  reason: string
): string => {
  const list = targetType === 'account' ? ACCOUNT_REASONS : MESSAGE_REASONS;
  return list.find((item) => item.id === reason)?.label ?? reason;
};
interface RecentReportsTableProps {
  state: WidgetState<RecentReportsData>;
  onRetry?: () => void;
  onViewAll?: () => void;
  onViewDetail?: (report: RecentReportItem) => void;
}

const formatRelativeTime = (isoDate: string): string => {
  const timestamp = new Date(isoDate).getTime();
  if (Number.isNaN(timestamp)) return isoDate;

  const diffSeconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSeconds < 60) return "Just now";

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `${diffDays}d ago`;

  return new Date(isoDate).toLocaleDateString("en-US");
};

const RecentReportsTable: React.FC<RecentReportsTableProps> = ({
  state,
  onRetry,
  onViewAll,
  onViewDetail,
}) => {
  const { data, loading, error } = state;
  const items = data?.items?.slice(0, 10) ?? [];
  const totalPending = data?.totalPending ?? 0;

  return (
    <Card
      variant="outlined"
      sx={{
        borderRadius: 2,
        height: "100%",
      }}
    >
      <CardContent sx={{ p: 2.5, "&:last-child": { pb: 2.5 } }}>
        {/* Header */}
        <Stack
          direction="row"
          alignItems="center"
          justifyContent="space-between"
          spacing={2}
          sx={{ mb: 2 }}
        >
          <Stack direction="row" alignItems="center" spacing={1.25}>
            <Typography variant="h6" fontWeight={600}>
              Pending Violation Reports
            </Typography>
            {!loading && !error && totalPending > 0 && (
              <Chip
                label={totalPending}
                size="small"
                color="error"
                sx={{ fontWeight: 600, height: 22 }}
              />
            )}
          </Stack>

          {onViewAll && (
            <Button
              size="small"
              endIcon={<ArrowForwardIcon fontSize="small" />}
              onClick={onViewAll}
              sx={{ textTransform: "none", fontWeight: 600 }}
            >
              View all
            </Button>
          )}
        </Stack>

        {/* Error State */}
        {!loading && error && (
          <Alert
            severity="error"
            action={
              onRetry ? (
                <Button
                  color="inherit"
                  size="small"
                  startIcon={<RefreshIcon fontSize="small" />}
                  onClick={onRetry}
                  sx={{ textTransform: "none" }}
                >
                  Retry
                </Button>
              ) : undefined
            }
          >
            {error}
          </Alert>
        )}

        {/* Loading State (Skeleton) */}
        {loading && (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell width="14%">Type</TableCell>
                  <TableCell width="28%">Reported User</TableCell>
                  <TableCell width="30%">Reason</TableCell>
                  <TableCell width="15%">Submitted</TableCell>
                  <TableCell width="13%" align="right">
                    Action
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {Array.from({ length: 5 }).map((_, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      <Skeleton variant="rounded" width={82} height={24} />
                    </TableCell>
                    <TableCell>
                      <Stack direction="row" alignItems="center" spacing={1.5}>
                        <Skeleton variant="circular" width={32} height={32} />
                        <Box sx={{ flex: 1 }}>
                          <Skeleton variant="text" width="70%" />
                          <Skeleton variant="text" width="45%" height={16} />
                        </Box>
                      </Stack>
                    </TableCell>
                    <TableCell>
                      <Skeleton variant="text" width="85%" />
                    </TableCell>
                    <TableCell>
                      <Skeleton variant="text" width={80} />
                    </TableCell>
                    <TableCell align="right">
                      <Skeleton
                        variant="rounded"
                        width={84}
                        height={28}
                        sx={{ ml: "auto" }}
                      />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}

        {/* Empty State */}
        {!loading && !error && items.length === 0 && (
          <Stack
            alignItems="center"
            justifyContent="center"
            spacing={1}
            sx={{ py: 5, px: 2, textAlign: "center" }}
          >
            <CheckCircleOutlineIcon
              color="success"
              sx={{ fontSize: 40, opacity: 0.9 }}
            />
            <Typography variant="subtitle1" fontWeight={600}>
              Great! No pending reports to review
            </Typography>
            <Typography variant="body2" color="text.secondary">
              No new violation reports have been recorded for this period.
            </Typography>
          </Stack>
        )}

        {/* Data Table */}
        {!loading && !error && items.length > 0 && (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600, width: "14%" }}>
                    Type
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, width: "28%" }}>
                    Reported User
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, width: "30%" }}>
                    Reason
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, width: "15%" }}>
                    Submitted
                  </TableCell>
                  <TableCell
                    align="right"
                    sx={{ fontWeight: 600, width: "13%" }}
                  >
                    Action
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {items.map((report) => {
                  const isAccount = report.targetType === "account";

                  return (
                    <TableRow key={report.id} hover>
                      {/* Loại */}
                      <TableCell>
                        <Chip
                          size="small"
                          icon={
                            isAccount ? (
                              <PersonOutlineIcon fontSize="small" />
                            ) : (
                              <ChatBubbleOutlineIcon fontSize="small" />
                            )
                          }
                          label={isAccount ? "Account" : "Message"}
                          color={isAccount ? "warning" : "info"}
                          variant="outlined"
                          sx={{ fontWeight: 500, px: 1.5, py: 1.5 }}
                        />
                      </TableCell>

                      {/* Đối tượng bị báo cáo */}
                      <TableCell>
                        <Stack
                          direction="row"
                          alignItems="center"
                          spacing={1.25}
                        >
                          <Avatar
                            src={report.targetUser.avatar ?? undefined}
                            alt={report.targetUser.fullname}
                            sx={{ width: 32, height: 32, fontSize: 14 }}
                          >
                            {report.targetUser.fullname
                              ?.charAt(0)
                              ?.toUpperCase()}
                          </Avatar>
                          <Box sx={{ minWidth: 0 }}>
                            <Typography
                              variant="body2"
                              fontWeight={600}
                              noWrap
                              title={report.targetUser.fullname}
                            >
                              {report.targetUser.fullname}
                            </Typography>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                              display="block"
                              noWrap
                            >
                              {report.targetUser.username
                                ? `@${report.targetUser.username}`
                                : `ID: ${maskId(report.targetUser.id)}`}
                            </Typography>
                          </Box>
                        </Stack>
                      </TableCell>

                      {/* Lý do */}
                      <TableCell sx={{ maxWidth: 280 }}>
                        {(() => {
                          const reasonLabel = getReasonLabel(
                            report.targetType,
                            report.reason
                          );
                          return (
                            <Tooltip
                              title={report.description || reasonLabel}
                              placement="top-start"
                            >
                              <Typography variant="body2" noWrap>
                                {reasonLabel}
                              </Typography>
                            </Tooltip>
                          );
                        })()}
                      </TableCell>

                      {/* Thời gian gửi */}
                      <TableCell>
                        <Tooltip
                          title={new Date(report.createdAt).toLocaleString(
                            "en-US"
                          )}
                        >
                          <Typography variant="body2" color="text.secondary">
                            {formatRelativeTime(report.createdAt)}
                          </Typography>
                        </Tooltip>
                      </TableCell>

                      {/* Thao tác */}
                      <TableCell align="right">
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => onViewDetail?.(report)}
                          sx={{ textTransform: "none", whiteSpace: "nowrap" }}
                        >
                          View details
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </CardContent>
    </Card>
  );
};

export default RecentReportsTable;