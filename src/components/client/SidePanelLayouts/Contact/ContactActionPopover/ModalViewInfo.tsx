import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import Divider from "@mui/material/Divider";
import PersonOutlineRoundedIcon from "@mui/icons-material/PersonOutlineRounded";
import { ModalHeader } from "../../../common/ModalHeader";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

import CallRoundedIcon from "@mui/icons-material/CallRounded";
import ChatBubbleRoundedIcon from "@mui/icons-material/ChatBubbleRounded";
import BlockRoundedIcon from "@mui/icons-material/BlockRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import { IconButton } from "@mui/material";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import Zoom from "@mui/material/Zoom";
import type { ViewUserInfoModalProps } from "../../../../../types/contact/contact.ui.type";
import { openCallModal } from "../../../../../redux/client/call.redux";
import { useDispatch } from "react-redux";
import type { AppDispatch } from "../../../../../redux/store";
import useOpenConversation from "../../../../../helpers/client/openConversation.helper";

const scrollSx = {
    "&::-webkit-scrollbar": {
        width: 8,
    },
    "&::-webkit-scrollbar-track": {
        backgroundColor: "#f5f3ff",
        borderRadius: 999,
    },
    "&::-webkit-scrollbar-thumb": {
        backgroundColor: "#c4b5fd",
        borderRadius: 999,
        border: "2px solid #f5f3ff",
    },
    "&::-webkit-scrollbar-thumb:hover": {
        backgroundColor: "#a78bfa",
    },
    scrollbarWidth: "thin",
    scrollbarColor: "#c4b5fd #f5f3ff",
};

export function ViewUserInfoModal({
    open,
    onClose,
    user,
    setOpenSetNicknameModal,
    setOpenModalRemove,
    setOpenModalBlock
}: ViewUserInfoModalProps) {
    const displayName = user?.nickname ?? user?.fullname ?? "";
    const avatarLetter = displayName.charAt(0).toUpperCase() || "?";
    const dispatch = useDispatch<AppDispatch>();
    const { handleOpenConversation } = useOpenConversation();

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="xs"
            fullWidth
            hideBackdrop
            TransitionComponent={Zoom}
            transitionDuration={250}
            PaperProps={{
                sx: {
                    borderRadius: { xs: "20px", sm: "24px" },
                    backgroundColor: "#ffffff",
                    border: "1px solid rgba(148, 163, 184,   0.15)",
                    boxShadow: "0 20px 44px rgba(15, 23, 42, 0.14)",
                    overflow: "hidden",
                    m: { xs: 1.5, sm: 2 },
                    width: { xs: "calc(100% - 24px)", sm: "100%" },
                    maxHeight: { xs: "calc(100dvh - 24px)", sm: "calc(100dvh - 64px)" },
                    display: "flex",
                    flexDirection: "column",
                },
            }}
        >
            <ModalHeader
                title="Account information"
                subtitle="View contact profile and connection details"
                icon={<PersonOutlineRoundedIcon />}
                tone="indigo"
                onClose={onClose}
            />

            <DialogContent
                sx={{
                    p: { xs: 2, sm: 2.5 },
                    overflowY: "auto",
                    minHeight: 0,
                    backgroundColor: "#f8fafc",
                    ...scrollSx,
                }}
            >
                <Stack spacing={2}>
                    {/* Profile Hero Card */}
                    <Box
                        sx={{
                            borderRadius: "18px",
                            bgcolor: "#ffffff",
                            border: "1px solid rgba(148, 163, 184, 0.14)",
                            boxShadow: "0 4px 16px rgba(15, 23, 42, 0.04)",
                            overflow: "hidden",
                            textAlign: "center",
                        }}
                    >
                        <Box
                            sx={{
                                height: 64,
                                background: "linear-gradient(135deg, #4f46e5 0%, #6366f1 55%, #ec4899 100%)",
                            }}
                        />

                        <Box sx={{ px: 2.5, pb: 2.5, display: "flex", flexDirection: "column", alignItems: "center" }}>
                            <Avatar
                                src={user?.avatar || undefined}
                                alt={displayName}
                                sx={{
                                    width: { xs: 72, sm: 80 },
                                    height: { xs: 72, sm: 80 },
                                    mt: "-38px",
                                    mb: 1.25,
                                    fontSize: { xs: 26, sm: 30 },
                                    fontWeight: 800,
                                    bgcolor: user?.avatar ? undefined : "#e0e7ff",
                                    color: "#4f46e5",
                                    border: "3px solid #ffffff",
                                    boxShadow: "0 8px 20px rgba(79, 70, 229, 0.16)",
                                }}
                            >
                                {avatarLetter}
                            </Avatar>

                            <Box
                                sx={{
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    gap: 0.75,
                                }}
                            >
                                <Typography
                                    sx={{
                                        fontSize: { xs: 19, sm: 21 },
                                        fontWeight: 700,
                                        color: "#0f172a",
                                        letterSpacing: "-0.015em",
                                    }}
                                >
                                    {displayName}
                                </Typography>

                                <IconButton
                                    size="small"
                                    onClick={() => setOpenSetNicknameModal(true)}
                                    sx={{
                                        color: "#4f46e5",
                                        p: 0.6,
                                        bgcolor: "rgba(79, 70, 229, 0.08)",
                                        transition: "all 0.2s ease",
                                        "&:hover": {
                                            backgroundColor: "rgba(79, 70, 229, 0.14)",
                                            transform: "scale(1.06)",
                                        },
                                    }}
                                >
                                    <EditRoundedIcon sx={{ fontSize: 15 }} />
                                </IconButton>
                            </Box>

                            {user?.nickname && (
                                <Typography
                                    sx={{
                                        mt: 0.25,
                                        fontSize: 13,
                                        color: "#64748b",
                                        fontWeight: 500,
                                    }}
                                >
                                    {user.fullname}
                                </Typography>
                            )}

                            {user?.isBlocked ? (
                                <Typography
                                    sx={{
                                        mt: 2,
                                        fontSize: 13,
                                        color: "#ef4444",
                                        fontWeight: 600,
                                        px: 2,
                                        py: 1,
                                        bgcolor: "rgba(239, 68, 68, 0.06)",
                                        border: "1px solid rgba(239, 68, 68, 0.15)",
                                        borderRadius: "12px",
                                    }}
                                >
                                    Unblock this person to send messages and make calls.
                                </Typography>
                            ) : (
                                <Stack
                                    direction="row"
                                    spacing={1.5}
                                    sx={{
                                        mt: 2,
                                        width: "100%",
                                        justifyContent: "center",
                                    }}
                                >
                                    <Button
                                        variant="contained"
                                        startIcon={<CallRoundedIcon sx={{ fontSize: 18 }} />}
                                        onClick={() => {
                                            if (!user) return;
                                            dispatch(openCallModal({ type: "voice", targetUser: user }));
                                            onClose();
                                        }}
                                        sx={{
                                            flex: 1,
                                            maxWidth: 145,
                                            height: 40,
                                            textTransform: "none",
                                            fontSize: 14,
                                            fontWeight: 600,
                                            color: "#ffffff",
                                            background: "linear-gradient(135deg, #4f46e5 0%, #6366f1 100%)",
                                            boxShadow: "0 6px 16px rgba(79, 70, 229, 0.22)",
                                            borderRadius: "12px",
                                            transition: "all 0.2s ease",
                                            "&:hover": {
                                                background: "linear-gradient(135deg, #4338ca 0%, #4f46e5 100%)",
                                                boxShadow: "0 8px 20px rgba(79, 70, 229, 0.3)",
                                            },
                                        }}
                                    >
                                        Call
                                    </Button>

                                    <Button
                                        variant="outlined"
                                        startIcon={<ChatBubbleRoundedIcon sx={{ fontSize: 18 }} />}
                                        onClick={() => {
                                            if (!user?.userId) return;
                                            handleOpenConversation(user?.userId);
                                            onClose();
                                        }}
                                        sx={{
                                            flex: 1,
                                            maxWidth: 145,
                                            height: 40,
                                            textTransform: "none",
                                            fontSize: 14,
                                            fontWeight: 600,
                                            color: "#4f46e5",
                                            borderColor: "rgba(79, 70, 229, 0.28)",
                                            bgcolor: "rgba(79, 70, 229, 0.03)",
                                            borderRadius: "12px",
                                            transition: "all 0.2s ease",
                                            "&:hover": {
                                                borderColor: "#4f46e5",
                                                backgroundColor: "rgba(79, 70, 229, 0.08)",
                                            },
                                        }}
                                    >
                                        Message
                                    </Button>
                                </Stack>
                            )}
                        </Box>
                    </Box>

                    {/* Personal Information Card */}
                    <Box
                        sx={{
                            width: "100%",
                            border: "1px solid rgba(148, 163, 184, 0.14)",
                            borderRadius: "16px",
                            overflow: "hidden",
                            bgcolor: "#ffffff",
                        }}
                    >
                        <Box
                            sx={{
                                px: 2,
                                py: 1.25,
                                backgroundColor: "rgba(248, 250, 252, 0.8)",
                                borderBottom: "1px solid rgba(148, 163, 184, 0.1)",
                            }}
                        >
                            <Typography
                                sx={{
                                    fontSize: 12,
                                    fontWeight: 700,
                                    color: "#4f46e5",
                                    textAlign: "left",
                                    letterSpacing: "0.04em",
                                    textTransform: "uppercase",
                                }}
                            >
                                Personal information
                            </Typography>
                        </Box>

                        <Box sx={{ px: 2, py: 1.35 }}>
                            <Typography
                                sx={{
                                    fontSize: 11.5,
                                    fontWeight: 600,
                                    color: "#94a3b8",
                                    mb: 0.25,
                                    textAlign: "left",
                                }}
                            >
                                Full name
                            </Typography>
                            <Typography
                                sx={{
                                    fontSize: 14,
                                    fontWeight: 600,
                                    color: "#0f172a",
                                    textAlign: "left",
                                }}
                            >
                                {user?.fullname || "--"}
                            </Typography>
                        </Box>

                        <Divider sx={{ borderColor: "rgba(148, 163, 184, 0.1)" }} />

                        <Box sx={{ px: 2, py: 1.35 }}>
                            <Typography
                                sx={{
                                    fontSize: 11.5,
                                    fontWeight: 600,
                                    color: "#94a3b8",
                                    mb: 0.25,
                                    textAlign: "left",
                                }}
                            >
                                Email
                            </Typography>
                            <Typography
                                sx={{
                                    fontSize: 14,
                                    fontWeight: 600,
                                    color: "#0f172a",
                                    textAlign: "left",
                                    wordBreak: "break-word",
                                }}
                            >
                                {user?.email || "--"}
                            </Typography>
                        </Box>
                    </Box>

                    {/* Actions Card */}
                    <Box
                        sx={{
                            width: "100%",
                            border: "1px solid rgba(148, 163, 184, 0.14)",
                            borderRadius: "16px",
                            overflow: "hidden",
                            bgcolor: "#ffffff",
                        }}
                    >
                        <Button
                            fullWidth
                            onClick={() => {
                                setOpenModalBlock(true);
                                onClose();
                            }}
                            startIcon={<BlockRoundedIcon sx={{ fontSize: 19 }} />}
                            sx={{
                                justifyContent: "flex-start",
                                px: 2,
                                py: 1.4,
                                textTransform: "none",
                                fontSize: 14,
                                fontWeight: 600,
                                color: "#4f46e5",
                                borderRadius: 0,
                                transition: "all 0.18s ease",
                                "&:hover": {
                                    backgroundColor: "rgba(79, 70, 229, 0.05)",
                                    color: "#3730a3",
                                },
                            }}
                        >
                            {user?.isBlocked ? "Unblock messages and calls" : "Block messages and calls"}
                        </Button>

                        <Divider sx={{ borderColor: "rgba(148, 163, 184, 0.1)" }} />

                        <Button
                            fullWidth
                            onClick={() => {
                                setOpenModalRemove(true);
                                onClose();
                            }}
                            startIcon={<DeleteOutlineRoundedIcon sx={{ fontSize: 19 }} />}
                            sx={{
                                justifyContent: "flex-start",
                                px: 2,
                                py: 1.4,
                                textTransform: "none",
                                fontSize: 14,
                                fontWeight: 600,
                                color: "#ef4444",
                                borderRadius: 0,
                                transition: "all 0.18s ease",
                                "&:hover": {
                                    backgroundColor: "rgba(239, 68, 68, 0.05)",
                                    color: "#b91c1c",
                                },
                            }}
                        >
                            Remove from friends
                        </Button>
                    </Box>
                </Stack>
            </DialogContent>

            <DialogActions
                sx={{
                    px: { xs: 2, sm: 2.5 },
                    py: 1.5,
                    borderTop: "1px solid rgba(148, 163, 184, 0.12)",
                    justifyContent: "flex-end",
                    bgcolor: "rgba(248, 250, 252, 0.8)",
                    flexShrink: 0,
                }}
            >
                <Button
                    onClick={onClose}
                    variant="contained"
                    sx={{
                        minWidth: 88,
                        height: 36,
                        textTransform: "none",
                        fontSize: 14,
                        fontWeight: 600,
                        color: "#475569",
                        backgroundColor: "#e2e8f0",
                        boxShadow: "none",
                        borderRadius: "10px",
                        transition: "all 0.2s ease",
                        "&:hover": {
                            backgroundColor: "#cbd5e1",
                            color: "#0f172a",
                            boxShadow: "none",
                        },
                    }}
                >
                    Close
                </Button>
            </DialogActions>
        </Dialog>
    );
}
