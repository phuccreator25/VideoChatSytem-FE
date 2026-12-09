import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";
import { ModalHeader } from "../../../common/ModalHeader";
import type { ConfirmRemoveFriendModalProps } from "../../../../../types/contact/contact.ui.type";
import Zoom from "@mui/material/Zoom";
import { useEffect, useState } from "react";
import { enqueueSnackbar } from "notistack";

export function ConfirmRemoveFriendModal({
    open,
    onClose,
    onConfirm,
    selectedContact,
}: ConfirmRemoveFriendModalProps) {
    const displayName = selectedContact?.nickname ?? selectedContact?.fullname ?? "";
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [confirmText, setConfirmText] = useState("");
    const isConfirmValid = confirmText === "delete";

    useEffect(() => {
        if (!open) {
            setConfirmText("");
        }
    }, [open]);

    const handleConfirm = async () => {
        if (!isConfirmValid) return;
        try {
            setIsSubmitting(true);
            const result = await onConfirm?.();
            
            if (result) {
                enqueueSnackbar("Removed friend successfully", {
                    variant: "success",
                });
                onClose();
            }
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
                    border: "1px solid rgba(239, 68, 68, 0.15)",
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
                title="Remove Contact"
                subtitle="Confirm removing this contact from your friends list"
                icon={<WarningAmberRoundedIcon />}
                tone="danger"
                onClose={onClose}
                closeDisabled={isSubmitting}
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
                        Are you sure you want to remove this friend?
                    </Typography>

                    <Typography
                        sx={{
                            fontSize: 14.5,
                            color: "#64748b",
                            lineHeight: 1.6,
                            maxWidth: 320,
                        }}
                    >
                        You are about to remove{" "}
                        <Box
                            component="span"
                            sx={{
                                fontWeight: 700,
                                color: "#0f172a",
                            }}
                        >
                            {displayName}
                        </Box>{" "}
                        from your friends list. This action cannot be undone automatically.
                    </Typography>

                    <Box sx={{ width: "100%", mt: 2.5, textAlign: "left" }}>
                        <Typography
                            sx={{
                                fontSize: 12.5,
                                fontWeight: 600,
                                color: "#475569",
                                mb: 0.75,
                            }}
                        >
                            Type <Box component="span" sx={{ color: "#ef4444", fontWeight: 700 }}>delete</Box> to confirm:
                        </Typography>
                        <TextField
                            fullWidth
                            size="small"
                            placeholder="delete"
                            value={confirmText}
                            onChange={(e) => setConfirmText(e.target.value)}
                            disabled={isSubmitting}
                            autoComplete="off"
                            sx={{
                                "& .MuiOutlinedInput-root": {
                                    borderRadius: "12px",
                                    fontSize: 14,
                                    bgcolor: "#f8fafc",
                                    "&.Mui-focused fieldset": {
                                        borderColor: isConfirmValid ? "#16a34a" : "#ef4444",
                                    },
                                },
                            }}
                        />
                    </Box>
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
                    onClick={handleConfirm}
                    variant="contained"
                    disabled={!selectedContact || isSubmitting || !isConfirmValid}
                    sx={{
                        minWidth: 124,
                        height: 38,
                        textTransform: "none",
                        fontSize: 14.5,
                        fontWeight: 700,
                        color: "#ffffff",
                        background: "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
                        boxShadow: "0 6px 16px rgba(239, 68, 68, 0.22)",
                        borderRadius: "12px",
                        transition: "all 0.2s ease",
                        "&.Mui-disabled": {
                            background: "#e2e8f0",
                            color: "#94a3b8",
                            boxShadow: "none",
                        },
                        "&:hover": {
                            background: "linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)",
                            boxShadow: "0 8px 20px rgba(239, 68, 68, 0.32)",
                            transform: "translateY(-1px)",
                        },
                    }}
                >
                    {isSubmitting ? "Removing..." : "Remove friend"}
                </Button>
            </DialogActions>
        </Dialog>
    );
}
