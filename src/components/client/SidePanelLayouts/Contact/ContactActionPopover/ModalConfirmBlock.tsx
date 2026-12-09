import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import Typography from "@mui/material/Typography";
import { ModalHeader } from "../../../common/ModalHeader";
import BlockRoundedIcon from "@mui/icons-material/BlockRounded";
import Zoom from "@mui/material/Zoom";
import { enqueueSnackbar } from "notistack";
import { useState } from "react";
import type { ConfirmBlockModalProps } from "../../../../../types/contact/contact.ui.type";

export function ConfirmBlockModal({
    open,
    onClose,
    onConfirm,
    selectedContact,
    handleUnblock
}: ConfirmBlockModalProps) {
    const [isSubmitting, setIsSubmitting] = useState(false);

    const displayName =
        selectedContact?.nickname ?? selectedContact?.fullname ?? "";

    const handleConfirm = async () => {
        try {
            if (!selectedContact) return;
            setIsSubmitting(true);
            await onConfirm(selectedContact);
            
            enqueueSnackbar("User blocked successfully", {
                variant: "success",
            });

            onClose();
        } catch (error) {
            console.log(error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleConfirmUnblock = async () => {
        try {
            if (!selectedContact) return;
            
            setIsSubmitting(true);
            await handleUnblock(selectedContact);

            enqueueSnackbar("User unblocked successfully", {
                variant: "success",
            });

            onClose();
        } catch (error) {
            console.log(error);
        } finally {
            setIsSubmitting(false);
        }
    };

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
                    border: "1px solid rgba(124, 58, 237, 0.15)",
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
                title={selectedContact?.isBlocked ? "Unblock this user" : "Block this user"}
                subtitle={
                    selectedContact?.isBlocked
                        ? "Restore messaging and call permissions with this user"
                        : "Prevent this user from messaging or calling you"
                }
                icon={<BlockRoundedIcon />}
                tone={selectedContact?.isBlocked ? "indigo" : "danger"}
                onClose={onClose}
            />

            <DialogContent
                sx={{
                    p: { xs: 2.25, sm: 3 },
                    overflowY: "auto",
                    minHeight: 0,
                    backgroundColor: "transparent",
                }}
            >
                <Box
                    sx={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        textAlign: "center",
                    }}
                >
                    <Typography
                        sx={{
                            fontSize: 16.5,
                            fontWeight: 700,
                            color: "#0f172a",
                            lineHeight: 1.4,
                            mb: 1,
                            mt: 2
                        }}
                    >
                        {selectedContact?.isBlocked ? "Unblock this user?" : "Block this user?"}
                    </Typography>

                    <Typography
                        sx={{
                            fontSize: 14.5,
                            color: "#64748b",
                            lineHeight: 1.6,
                            maxWidth: 320,
                        }}
                    >
                        {selectedContact?.isBlocked
                            ? "You are about to unblock "
                            : "You are about to block "}
                        <Box
                            component="span"
                            sx={{
                                fontWeight: 700,
                                color: "#0f172a",
                            }}
                        >
                            {displayName}
                        </Box>
                        {selectedContact?.isBlocked ? " from your contacts." : " from your contacts."} They will no longer be able to send you messages or call you.
                    </Typography>
                </Box>
            </DialogContent>

            <DialogActions
                sx={{
                    px: 3.5,
                    pb: 3,
                    pt: 1,
                    justifyContent: "flex-end",
                    gap: 2,
                    borderTop: "1px solid rgba(148, 163, 184, 0.08)",
                    bgcolor: "rgba(248, 250, 252, 0.4)",
                }}
            >
                <Button
                    onClick={onClose}
                    variant="contained"
                    disabled={isSubmitting}
                    sx={{
                        minWidth: 92,
                        height: 38,
                        textTransform: "none",
                        fontSize: 14.5,
                        fontWeight: 700,
                        color: "#475569",
                        backgroundColor: "#f1f5f9",
                        boxShadow: "none",
                        borderRadius: "12px",
                        transition: "all 0.2s ease",
                        "&:hover": {
                            backgroundColor: "#e2e8f0",
                            color: "#1e293b",
                            boxShadow: "none",
                            transform: "translateY(-1px)",
                        },
                    }}
                >
                    Cancel
                </Button>

                <Button
                    onClick={selectedContact?.isBlocked ? handleConfirmUnblock : handleConfirm}
                    variant="contained"
                    disabled={!selectedContact || isSubmitting}
                    sx={{
                        minWidth: 124,
                        height: 38,
                        textTransform: "none",
                        fontSize: 14.5,
                        fontWeight: 700,
                        color: "#ffffff",
                        background: selectedContact?.isBlocked
                            ? "linear-gradient(135deg, #4f46e5 0%, #4338ca 100%)"
                            : "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
                        boxShadow: selectedContact?.isBlocked
                            ? "0 6px 16px rgba(79, 70, 229, 0.22)"
                            : "0 6px 16px rgba(239, 68, 68, 0.22)",
                        borderRadius: "12px",
                        transition: "all 0.2s ease",
                        "&:hover": {
                            background: selectedContact?.isBlocked
                                ? "linear-gradient(135deg, #4338ca 0%, #3730a3 100%)"
                                : "linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)",
                            boxShadow: selectedContact?.isBlocked
                                ? "0 8px 20px rgba(79, 70, 229, 0.32)"
                                : "0 8px 20px rgba(239, 68, 68, 0.32)",
                            transform: "translateY(-1px)",
                        },
                    }}
                >
                    {isSubmitting ? (selectedContact?.isBlocked ? "Unblocking..." : "Blocking...") : selectedContact?.isBlocked ? "Unblock" : "Block"}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
