import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Paper from "@mui/material/Paper";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import useMediaQuery from "@mui/material/useMediaQuery";
import { useTheme } from "@mui/material/styles";
import IconButton from "@mui/material/IconButton";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import Alert from "@mui/material/Alert";
import CircularProgress from "@mui/material/CircularProgress";

import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import CheckRoundedIcon from "@mui/icons-material/CheckRounded";
import ReportGmailerrorredRoundedIcon from "@mui/icons-material/ReportGmailerrorredRounded";
import WarningAmberRoundedIcon from "@mui/icons-material/WarningAmberRounded";

import { customScrollbarSx } from "../../../../utils/CustomScroll";
import { AboutSection } from "./About/AboutSection.profile";
import { AttachedFilesSection } from "./AttachedFile/AttachedSection.profile";
import { AccountWarningSection } from "./AccountWarning/AccountWarningSection";
import { useProfile } from "../../../../hooks/client/Profile/profile.hook";
import OpenAvatar from "./OpenAvatar/OpenAvatar.profile";
import { AvatarCropDialog } from "../../../common/AvatarCropDialog";

export function MyProfile() {
    const { ui, data, handlers } = useProfile();
    const { activeTab, loadingAttachedFiles, openAvatarReview, currentPage, totalPage, isUploadingAvatar, uploadSuccess, avatarPreview, cropModalSrc } = ui;
    const { initialProfile } = data;
    const { handleAvatarChange, handleCloseCropModal, handleConfirmCroppedAvatar, setOpenAvatarReview, setActiveTab, messageFile, showAlert, attachedFiles, handleUpdateUser, onGetAllAttachedFiles, setCurrentPage } = handlers;

    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
    const warningCount = initialProfile?.warningAccount ?? (initialProfile?.warning?.length || 0);

    return (
        <>
            <Box
                sx={{
                    height: "100%",
                    minHeight: 0,
                }}
            >
                <Paper
                    elevation={0}
                    sx={{
                        height: "100%",
                        borderRadius: { xs: 0, sm: 4 },
                        bgcolor: "#ffffff",
                        border: { xs: "none", sm: "1px solid rgba(148, 163, 184, 0.18)" },
                        overflow: "hidden",
                        display: "flex",
                        flexDirection: "column",
                        boxShadow: "0 10px 30px rgba(15, 23, 42, 0.03)",
                    }}
                >
                    {/* Header */}
                    <Box
                        sx={{
                            px: 3,
                            py: 2.5,
                            borderBottom: "1px solid rgba(148, 163, 184, 0.12)",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                        }}
                    >
                        <Typography
                            sx={{
                                fontSize: "18px",
                                fontWeight: 800,
                                color: "#0f172a",
                            }}
                        >
                            My Profile
                        </Typography>
                    </Box>

                    {/* Cover Gradient & Avatar Area */}
                    <Box sx={{ position: "relative" }}>
                        <Box
                            sx={{
                                height: 110,
                                background: "radial-gradient(at 0% 0%, #6366f1 0px, transparent 55%), radial-gradient(at 50% 0%, #a855f7 0px, transparent 55%), radial-gradient(at 100% 0%, #ec4899 0px, transparent 55%)",
                                bgcolor: "#4f46e5",
                            }}
                        />
                        <Box
                            sx={{
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "center",
                                pb: 2,
                            }}
                        >
                            <Box
                                sx={{
                                    position: "relative",
                                    mt: -6,
                                    display: "inline-flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                }}
                            >
                                {/* Avatar Outer Ring Container */}
                                <Box
                                    sx={{
                                        position: "relative",
                                        width: 104,
                                        height: 104,
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        borderRadius: "50%",
                                    }}
                                >
                                    {/* Background Track when Uploading */}
                                    {isUploadingAvatar && (
                                        <CircularProgress
                                            variant="determinate"
                                            value={100}
                                            size={104}
                                            thickness={3.5}
                                            sx={{
                                                color: "rgba(79, 70, 229, 0.18)",
                                                position: "absolute",
                                                inset: 0,
                                            }}
                                        />
                                    )}

                                    {/* Animated Progress Spinner when Uploading */}
                                    {isUploadingAvatar && (
                                        <CircularProgress
                                            size={104}
                                            thickness={3.5}
                                            sx={{
                                                color: "#4f46e5",
                                                position: "absolute",
                                                inset: 0,
                                                animationDuration: "0.85s",
                                                "& .MuiCircularProgress-circle": {
                                                    strokeLinecap: "round",
                                                },
                                            }}
                                        />
                                    )}

                                    {/* Success Green Border Ring */}
                                    {uploadSuccess && (
                                        <Box
                                            sx={{
                                                position: "absolute",
                                                inset: 0,
                                                borderRadius: "50%",
                                                border: "3.5px solid #22c55e",
                                                boxShadow: "0 0 16px rgba(34, 197, 94, 0.35)",
                                                animation: "pulseSuccessRing 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)",
                                                "@keyframes pulseSuccessRing": {
                                                    "0%": { transform: "scale(0.92)", opacity: 0 },
                                                    "100%": { transform: "scale(1)", opacity: 1 },
                                                },
                                            }}
                                        />
                                    )}

                                    <Avatar
                                        src={avatarPreview || initialProfile?.avatar}
                                        alt={initialProfile?.fullname}
                                        onClick={() => !isUploadingAvatar && setOpenAvatarReview(true)}
                                        sx={{
                                            width: 96,
                                            height: 96,
                                            border: uploadSuccess || isUploadingAvatar
                                                ? "3px solid #ffffff"
                                                : "4px solid #ffffff",
                                            outline: uploadSuccess || isUploadingAvatar
                                                ? "none"
                                                : "2.5px solid rgba(79, 70, 229, 0.12)",
                                            boxShadow: uploadSuccess
                                                ? "0 8px 24px rgba(34, 197, 94, 0.25)"
                                                : "0 8px 28px rgba(15, 23, 42, 0.15)",
                                            cursor: isUploadingAvatar ? "default" : "pointer",
                                            transition: "all 0.3s ease",
                                            filter: isUploadingAvatar ? "brightness(0.92) opacity(0.88)" : "none",
                                            "&:hover": {
                                                transform: isUploadingAvatar ? "none" : "scale(1.04)",
                                                boxShadow: isUploadingAvatar
                                                    ? "0 8px 28px rgba(15, 23, 42, 0.15)"
                                                    : "0 12px 32px rgba(15, 23, 42, 0.2)",
                                                outlineColor: "rgba(79, 70, 229, 0.25)",
                                            },
                                        }}
                                    />
                                </Box>

                                {/* Bottom Right Badge Button */}
                                <IconButton
                                    component="label"
                                    disabled={isUploadingAvatar}
                                    sx={{
                                        position: "absolute",
                                        bottom: 0,
                                        right: 0,
                                        width: 32,
                                        height: 32,
                                        bgcolor: uploadSuccess ? "#22c55e" : "#4f46e5",
                                        color: "#ffffff",
                                        boxShadow: uploadSuccess
                                            ? "0 4px 14px rgba(34, 197, 94, 0.45)"
                                            : "0 4px 12px rgba(79, 70, 229, 0.35)",
                                        border: "2.5px solid #ffffff",
                                        transition: "all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)",
                                        transform: uploadSuccess ? "scale(1.08)" : "scale(1)",
                                        "&:hover": {
                                            bgcolor: uploadSuccess ? "#16a34a" : "#4338ca",
                                        },
                                        "&.Mui-disabled": {
                                            bgcolor: "#4f46e5",
                                            color: "#ffffff",
                                            opacity: 0.9,
                                        },
                                    }}
                                >
                                    {uploadSuccess ? (
                                        <CheckRoundedIcon sx={{ fontSize: 16 }} />
                                    ) : isUploadingAvatar ? (
                                        <CircularProgress size={14} sx={{ color: "#ffffff" }} />
                                    ) : (
                                        <CloudUploadIcon sx={{ fontSize: 13 }} />
                                    )}
                                    <input
                                        hidden
                                        type="file"
                                        accept="image/*"
                                        disabled={isUploadingAvatar}
                                        onChange={handleAvatarChange}
                                    />
                                </IconButton>
                            </Box>

                            <OpenAvatar
                                openAvatarPreview={openAvatarReview}
                                setOpenAvatarPreview={setOpenAvatarReview}
                                profile={initialProfile}
                            />

                            {showAlert && (
                                <Alert sx={{ mb: 1, mt: 2, borderRadius: 2.5 }} severity="warning">
                                    {messageFile}
                                </Alert>
                            )}

                            <Typography
                                sx={{
                                    mt: 2,
                                    fontSize: 18,
                                    fontWeight: 800,
                                    color: "#0f172a",
                                }}
                            >
                                {initialProfile?.fullname}
                            </Typography>

                            <Stack direction="row" alignItems="center" spacing={1} sx={{ mt: 0.5, flexWrap: "wrap", justifyContent: "center" }}>
                                <Box
                                    sx={{
                                        width: 8,
                                        height: 8,
                                        borderRadius: "50%",
                                        bgcolor: initialProfile?.isActive ? "#22c55e" : "#94a3b8",
                                        boxShadow: initialProfile?.isActive ? "0 0 10px #22c55e" : "none",
                                    }}
                                />
                                <Typography
                                    sx={{
                                        fontSize: 12,
                                        color: initialProfile?.isActive ? "#16a34a" : "#64748b",
                                        fontWeight: 700,
                                    }}
                                >
                                    {initialProfile?.isActive ? "Active" : "Inactive"}
                                </Typography>

                              
                            </Stack>
                            <Box sx={{mt: 1}}>
                                  {warningCount >= 2 ? (
                                    <Box
                                        sx={{
                                            display: "inline-flex",
                                            alignItems: "center",
                                            gap: 0.5,
                                            px: 1,
                                            py: 0.25,
                                            borderRadius: "6px",
                                            bgcolor: "#FFE4E6",
                                            border: "1px solid #FDA4AF",
                                            color: "#E11D48",
                                            fontSize: "10px",
                                            fontWeight: 600,
                                        }}
                                    >
                                        <ReportGmailerrorredRoundedIcon sx={{ fontSize: 13 }} />
                                        2 Warning (Risk of Ban)
                                    </Box>
                                ) : warningCount === 1 ? (
                                    <Box
                                        sx={{
                                            display: "inline-flex",
                                            alignItems: "center",
                                            gap: 0.5,
                                            px: 1,
                                            py: 0.25,
                                            borderRadius: "6px",
                                            bgcolor: "#FEF3C7",
                                            border: "1px solid #FDE68A",
                                            color: "#B45309",
                                            fontSize: "10px",
                                            fontWeight: 600,
                                        }}
                                    >
                                        <WarningAmberRoundedIcon sx={{ fontSize: 13 }} />
                                        1 Warning
                                    </Box>
                                ) : null}
                            </Box>
                        </Box>
                    </Box>

                    {/* Scrollable Content Area */}
                    <Box
                        sx={{
                            flex: 1,
                            minHeight: 0,
                            overflowY: "auto",
                            px: 2.5,
                            py: 2,
                            bgcolor: "#f8fafc",
                            ...customScrollbarSx,
                        }}
                    >
                        <Typography
                            sx={{
                                mb: 2.5,
                                fontSize: 13,
                                lineHeight: 1.6,
                                color: "#64748b",
                                textAlign: "center",
                                fontWeight: 500,
                            }}
                        >
                            Update your profile information, manage your avatar, and change your password to better protect your account.
                        </Typography>

                        {/* Card Cảnh Báo Tài Khoản & Lịch Sử Vi Phạm */}
                        <AccountWarningSection profile={initialProfile} />

                        {/* Pill Segment Tabs */}
                        <Tabs
                            value={activeTab}
                            onChange={(_, val) => {
                                setActiveTab(val);
                                if (val === 1) {
                                    onGetAllAttachedFiles(val);
                                }
                            }}
                            variant="fullWidth"
                            sx={{
                                minHeight: 38,
                                height: 38,
                                bgcolor: "rgba(15, 23, 42, 0.04)",
                                borderRadius: "19px",
                                p: 0.5,
                                mb: 2.5,
                                "& .MuiTabs-indicator": {
                                    height: "100%",
                                    borderRadius: "15px",
                                    bgcolor: "#ffffff",
                                    boxShadow: "0 3px 10px rgba(0, 0, 0, 0.06)",
                                    zIndex: 0,
                                },
                                "& .MuiTab-root": {
                                    minHeight: 28,
                                    height: 28,
                                    borderRadius: "15px",
                                    zIndex: 1,
                                    transition: "all 0.22s ease",
                                    color: "#64748b",
                                    fontWeight: 700,
                                    fontSize: "13px",
                                    textTransform: "none",
                                    p: 0,
                                    "&.Mui-selected": {
                                        color: "#4f46e5 !important",
                                    },
                                },
                            }}
                        >
                            <Tab label="About" />
                            <Tab label="Attached Files" />
                        </Tabs>

                        {activeTab === 0 ? (
                            <AboutSection
                                profile={initialProfile}
                                expanded={true}
                                onChange={() => {}}
                                onUpdate={handleUpdateUser}
                            />
                        ) : (
                            <AttachedFilesSection
                                files={attachedFiles}
                                expanded={true}
                                page={currentPage}
                                totalPage={totalPage}
                                loading={loadingAttachedFiles}
                                onChange={(newPage) => {
                                    setCurrentPage(newPage);
                                    onGetAllAttachedFiles(activeTab, newPage);
                                }}
                            />
                        )}

                        {isMobile && <Box sx={{ height: 12 }} />}
                    </Box>
                </Paper>
            </Box>

            <AvatarCropDialog
                open={Boolean(cropModalSrc)}
                imageSrc={cropModalSrc}
                onClose={handleCloseCropModal}
                onConfirm={handleConfirmCroppedAvatar}
                isSubmitting={isUploadingAvatar}
            />
        </>
    );
}
