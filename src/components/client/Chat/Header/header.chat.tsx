import Avatar from "@mui/material/Avatar";
import Badge from "@mui/material/Badge";
import Box from "@mui/material/Box";
import IconButton from "@mui/material/IconButton";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import Tooltip from "@mui/material/Tooltip";
import InputBase from "@mui/material/InputBase";
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { openCallModal } from "../../../../redux/client/call.redux";
import { useNavigate } from "react-router-dom";
import useMediaQuery from "@mui/material/useMediaQuery";

import SearchOutlinedIcon from "@mui/icons-material/SearchOutlined";
import CallOutlinedIcon from "@mui/icons-material/CallOutlined";
import VideocamOutlinedIcon from "@mui/icons-material/VideocamOutlined";
import PersonOutlineOutlinedIcon from "@mui/icons-material/PersonOutlineOutlined";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import ArrowBackIosNewRoundedIcon from "@mui/icons-material/ArrowBackIosNewRounded";

import type { ConversationUserInfo } from "../../../../types/chat/chat.conversation.type";
import { getLastSeenText } from "../../../../helpers/client/formatLastSeenAt.helper";
import type { RootState } from "../../../../redux/store";

type HeaderProps = {
  userData?: ConversationUserInfo | null;
  onSearchMessage: (keyword: string) => void;
  onOpenProfileDrawer?: () => void;
};

export function Header({ userData, onSearchMessage, onOpenProfileDrawer }: HeaderProps) {
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const isMobile = useMediaQuery('(max-width:600px)');

  const displayName = userData?.nickname ?? userData?.fullname ?? "Unknown user";

  const isBlocked = useSelector((state: RootState) => Boolean(userData?.userId && state.block.blockStatusMap[userData?.userId]?.isBlockedByMe === true))
  const isMeBlocked = useSelector((state: RootState) => Boolean(userData?.userId && state.block.blockStatusMap[userData?.userId]?.isBlockedMe === true))
  const isOnline = useSelector((state: RootState) =>
    Boolean(
      userData?.userId &&
        state.contact.onlineUsers.some((u) => String(u.userId) === String(userData.userId)),
    ),
  );

  const actionButtonSx = {
    width: { xs: 34, sm: 42 },
    height: { xs: 34, sm: 42 },
    borderRadius: "50%",
    color: "#4b5563",
    backgroundColor: "rgba(255,255,255,0.75)",
    border: "1px solid rgba(148, 163, 184, 0.2)",
    backdropFilter: "blur(10px)",
    transition: "all 0.22s ease",
    "& .MuiSvgIcon-root": {
      fontSize: { xs: 16, sm: 20 },
    },
    "&:hover": {
      backgroundColor: "#ffffff",
      color: "#312e81",
      borderColor: "rgba(99, 102, 241, 0.35)",
      transform: "translateY(-1px)",
    },
  };

  return (
    <Box
      sx={{
        height: { xs: 72, sm: 88 },
        px: { xs: 1.5, sm: 2.75 },
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        bgcolor: "rgba(255, 255, 255, 0.92)",
        borderTopLeftRadius: "inherit",
        borderTopRightRadius: "inherit",
        borderBottom: "1px solid rgba(148, 163, 184, 0.2)",
        backdropFilter: "blur(12px)",
        flexShrink: 0,
      }}
    >
      <Stack
        direction="row"
        spacing={{ xs: 1, sm: 1.75 }}
        alignItems="center"
        sx={{ minWidth: 0, flex: 1, mr: { xs: 1, sm: 2 } }}
      >
        {isMobile && (
          <IconButton
            aria-label="Back to messages"
            onClick={() => navigate("/chat", { state: { rail: "messages" } })}
            sx={{
              color: "#4b5563",
              mr: 0.5,
              p: 0.5,
            }}
          >
            <ArrowBackIosNewRoundedIcon sx={{ fontSize: 18 }} />
          </IconButton>
        )}
        <Badge
          overlap="circular"
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
          invisible={!isOnline}
          badgeContent={
            <Box
              sx={{
                width: { xs: 10, sm: 12 },
                height: { xs: 10, sm: 12 },
                borderRadius: "50%",
                bgcolor: isOnline ? "#22c55e" : "#94a3b8",
                border: "2px solid #ffffff",
                boxShadow: "0 0 0 1px rgba(34, 197, 94, 0.2)",
              }}
            />
          }
        >
          <Avatar
            src={userData?.avatar}
            alt={displayName}
            sx={{
              width: { xs: 36, sm: 50 },
              height: { xs: 36, sm: 50 },
              boxShadow: "0 8px 20px rgba(15, 23, 42, 0.14)",
              border: "2px solid rgba(255,255,255,0.9)",
            }}
          />
        </Badge>
        <Box sx={{ minWidth: 0, flex: 1, textAlign: "left" }}>
          <Typography
            sx={{
              fontSize: { xs: 15, sm: 19 },
              fontWeight: 600,
              color: "#0f172a",
              lineHeight: 1.2,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              maxWidth: { xs: 100, sm: 220, md: 320 },
            }}
          >
            {displayName}
          </Typography>

          <Stack direction="row" alignItems="center" spacing={0.75} sx={{ mt: 0.5 }}>
            <Box
              sx={{
                width: 6,
                height: 6,
                borderRadius: "50%",
                bgcolor: isOnline ? "#22c55e" : "#94a3b8",
                flexShrink: 0,
              }}
            />
            <Typography
              sx={{
                fontSize: { xs: 11, sm: 13 },
                fontWeight: 600,
                color: isOnline ? "#16a34a" : "#6b7280",
                lineHeight: 1.2,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {isOnline
                ? "Active now"
                : getLastSeenText(userData?.lastSeenAt)}
            </Typography>
          </Stack>
        </Box>
      </Stack>

      <Stack
        direction="row-reverse"
        spacing={{ xs: 0.5, sm: 1 }}
        alignItems="center"
        sx={{ flexShrink: 0 }}
      >
        {(!isMobile || !isSearchExpanded) && (
          <>
            <Tooltip title="Profile">
              <IconButton aria-label="Profile" sx={actionButtonSx} onClick={onOpenProfileDrawer}>
                <PersonOutlineOutlinedIcon />
              </IconButton>
            </Tooltip>

            <Tooltip title="Video call">
              <IconButton aria-label="Video call" disabled={isMeBlocked || isBlocked} sx={actionButtonSx} onClick={() => dispatch(openCallModal({ type: "video" }))}>
                <VideocamOutlinedIcon />
              </IconButton>
            </Tooltip>

            <Tooltip title="Voice call">
              <IconButton aria-label="Voice call" disabled={isMeBlocked || isBlocked} sx={actionButtonSx} onClick={() => dispatch(openCallModal({ type: "voice" }))}>
                <CallOutlinedIcon />
              </IconButton>
            </Tooltip>
          </>
        )}

        {/* Search Bar Container */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: isSearchExpanded ? "flex-start" : "center",
            height: { xs: 34, sm: 42 },
            width: isSearchExpanded ? { xs: 160, sm: 260 } : { xs: 34, sm: 42 },
            borderRadius: "21px",
            backgroundColor: isSearchExpanded ? "rgba(243, 244, 246, 0.8)" : "rgba(255, 255, 255, 0.75)",
            border: "1px solid",
            borderColor: isSearchExpanded ? "rgba(99, 102, 241, 0.4)" : "rgba(148, 163, 184, 0.2)",
            boxShadow: isSearchExpanded ? "0 8px 24px rgba(99, 102, 241, 0.15)" : "none",
            transition: "all 0.35s cubic-bezier(0.4, 0, 0.2, 1)",
            overflow: "hidden",
            pr: isSearchExpanded ? 1.5 : 0,
            pl: isSearchExpanded ? 1.5 : 0,
            backdropFilter: "blur(10px)",
            mr: 0.5,
          }}
        >
          <IconButton
            size="small"
            aria-label="Search messages"
            onClick={() => setIsSearchExpanded(true)}
            disabled={isSearchExpanded}
            sx={{
              color: isSearchExpanded ? "#4f46e5" : "#4b5563",
              p: 0,
              mr: isSearchExpanded ? 1 : 0,
              minWidth: 0,
              transition: "color 0.22s ease",
              "&:hover": { backgroundColor: "transparent" },
              "& .MuiSvgIcon-root": {
                fontSize: { xs: 16, sm: 20 },
              },
            }}
          >
            <SearchOutlinedIcon />
          </IconButton>

          {isSearchExpanded && (
            <InputBase
              autoFocus
              fullWidth
              placeholder="Search messages..."
              value={searchQuery}
              onChange={(e) => {
                const value = e.target.value;
                setSearchQuery(value);
                if (value.trim()) {
                  onSearchMessage(value);
                }
              }}
              sx={{
                fontSize: 14,
                color: "#0f172a",
                p: 0,
                "& input::placeholder": {
                  color: "#94a3b8",
                  opacity: 1,
                },
              }}
            />
          )}

          {isSearchExpanded && (
            <IconButton
              size="small"
              aria-label="Close search"
              onClick={(e) => {
                e.stopPropagation();
                setSearchQuery("");
                setIsSearchExpanded(false);
              }}
              sx={{
                color: "#94a3b8",
                p: 0.2,
                ml: 0.5,
                "&:hover": { color: "#ef4444" },
              }}
            >
              <CloseRoundedIcon sx={{ fontSize: 16 }} />
            </IconButton>
          )}
        </Box>

      </Stack>
    </Box>
  );
}
