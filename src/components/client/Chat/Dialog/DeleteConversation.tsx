import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import Typography from "@mui/material/Typography";
import Box from "@mui/material/Box";
import Avatar from "@mui/material/Avatar";
import Paper from "@mui/material/Paper";
import Button from "@mui/material/Button";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import DeleteForeverRoundedIcon from "@mui/icons-material/DeleteForeverRounded";
import type { ConversationUserInfo } from "../../../../types/chat/chat.conversation.type";
import { ModalHeader } from "../../common/ModalHeader";

type DialogDeleteConversationProps = {
    isOpen: boolean;
    onClose: () => void;
    userData: ConversationUserInfo | null;
    isLoading: boolean;
    onConfirm: () => void;
}

export function DialogDeleteConversation({ isOpen, onClose, userData, isLoading, onConfirm }: DialogDeleteConversationProps) {
    
    const displayName = userData?.nickname || userData?.fullname || "User"

    return (
         <Dialog
        open={isOpen}
        onClose={() => onClose()}
        maxWidth="xs"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: { xs: "20px", sm: "24px" },
            background: "#ffffff",
            border: "1px solid rgba(254, 202, 202, 0.6)",
            boxShadow: "0 25px 60px -15px rgba(239, 68, 68, 0.25), 0 0 0 1px rgba(239, 68, 68, 0.08)",
            overflow: "hidden",
            m: { xs: 1.5, sm: 2 },
            width: { xs: "calc(100% - 24px)", sm: "100%" },
            maxHeight: { xs: "calc(100dvh - 24px)", sm: "calc(100dvh - 64px)" },
            display: "flex",
            flexDirection: "column",
            transition: "all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)",
          },
        }}
        slotProps={{
          backdrop: {
            sx: {
              bgcolor: "rgba(15, 23, 42, 0.65)",
              backdropFilter: "blur(10px)",
            },
          },
        }}
      >
        <ModalHeader
          title="Delete conversation"
          subtitle="Are you sure you want to delete this conversation?"
          icon={<DeleteForeverRoundedIcon />}
          tone="danger"
          onClose={() => onClose()}
          closeDisabled={isLoading}
        />

        <DialogContent sx={{ p: { xs: 2.25, sm: 3 }, overflowY: "auto", minHeight: 0 }}>
          {/* User target summary pill */}
          <Paper
            elevation={0}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              p: 1.5,
              px: 2,
              borderRadius: "16px",
              bgcolor: "rgba(248, 250, 252, 0.9)",
              border: "1px solid rgba(226, 232, 240, 0.9)",
              mb: 2.5,
            }}
          >
            <Avatar
              src={userData?.avatar}
              alt={displayName}
              sx={{
                width: 40,
                height: 40,
                bgcolor: "#4f46e5",
                fontWeight: 700,
                fontSize: 16,
                boxShadow: "0 4px 10px rgba(0,0,0,0.08)",
              }}
            >
              {displayName.charAt(0).toUpperCase()}
            </Avatar>
            <Box sx={{ minWidth: 0, flex: 1, textAlign: "left" }}>
              <Typography
                variant="subtitle2"
                sx={{
                  fontWeight: 700,
                  color: "#0f172a",
                  fontSize: "14px",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  whiteSpace: "nowrap",
                }}
              >
                {displayName}
              </Typography>
              <Typography
                variant="caption"
                sx={{
                  color: "#64748b",
                  fontSize: "11.5px",
                  display: "block",
                }}
              >
                Direct conversation
              </Typography>
            </Box>
          </Paper>

            <Box
              sx={{
                bgcolor: "rgba(254, 242, 242, 0.75)",
                border: "1px solid rgba(254, 202, 202, 0.8)",
                borderRadius: "14px",
                p: 1.75,
                textAlign: "left",
                display: "flex",
                alignItems: "flex-start",
                gap: 1.25,
              }}
            >
              <WarningAmberRoundedIcon sx={{ color: "#ef4444", fontSize: 20, mt: 0.25, flexShrink: 0 }} />
              <Typography
                variant="caption"
                sx={{
                  color: "#991b1b",
                  fontSize: "12px",
                  lineHeight: 1.45,
                  fontWeight: 500,
                }}
              >
                All messages, images, and files shared in this conversation will be deleted from your account.
              </Typography>
            </Box>
        </DialogContent>

        <DialogActions
          sx={{
            px: { xs: 2.25, sm: 3 },
            py: { xs: 1.75, sm: 2 },
            gap: 1.5,
            borderTop: "1px solid rgba(148, 163, 184, 0.12)",
            bgcolor: "rgba(248, 250, 252, 0.6)",
            flexShrink: 0,
          }}
        >
          <Button
            fullWidth
            variant="outlined"
            onClick={onClose}
            sx={{
              py: 1.15,
              borderRadius: "12px",
              color: "#475569",
              borderColor: "#cbd5e1",
              fontWeight: 700,
              fontSize: "13.5px",
              textTransform: "none",
              "&:hover": {
                borderColor: "#94a3b8",
                bgcolor: "rgba(241, 245, 249, 0.8)",
                color: "#0f172a",
              },
              transition: "all 0.2s ease",
            }}
          >
            Cancel
          </Button>

          <Button
            fullWidth
            variant="contained"
            disableElevation
            disabled={isLoading}
            onClick={() => {
              onConfirm();
            }}
            startIcon={<DeleteForeverRoundedIcon />}
            sx={{
              py: 1.15,
              borderRadius: "12px",
              background: "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
              color: "#ffffff",
              fontWeight: 700,
              fontSize: "13.5px",
              textTransform: "none",
              boxShadow: "0 8px 20px -4px rgba(239, 68, 68, 0.4)",
              "&:hover": {
                background: "linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)",
                boxShadow: "0 10px 24px -2px rgba(239, 68, 68, 0.5)",
                transform: "translateY(-1px)",
              },
              transition: "all 0.2s ease",
            }}
          >
            Delete conversation
          </Button>
        </DialogActions>
      </Dialog>
    )
}