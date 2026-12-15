import { useState } from "react";
import Box from "@mui/material/Box";
import { useSelector } from "react-redux";
import type { RootState } from "../../../redux/store";
import { LandingNavbar } from "../../../components/client/Landing/LandingNavbar";
import { LandingHero } from "../../../components/client/Landing/LandingHero";
import { LandingTranslation } from "../../../components/client/Landing/LandingTranslation";
import { LandingFeatures } from "../../../components/client/Landing/LandingFeatures";
import {
  LANDING_TRANSLATIONS,
  type LandingLanguageCode,
} from "../../../components/client/Landing/landing.data";

export default function LandingPage() {
  const currentUser = useSelector((state: RootState) => state.user.currentUser);
  const isAuthenticated = Boolean(currentUser);

  const [selectedLang, setSelectedLang] = useState<LandingLanguageCode>("vi");
  const selectedTranslation =
    LANDING_TRANSLATIONS.find((item) => item.code === selectedLang) ||
    LANDING_TRANSLATIONS[0];

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "#f8fafc",
        backgroundImage:
          "radial-gradient(circle at 15% 15%, rgba(79, 70, 229, 0.12), transparent 38%), radial-gradient(circle at 85% 20%, rgba(14, 165, 233, 0.13), transparent 36%), radial-gradient(circle at 50% 85%, rgba(99, 102, 241, 0.09), transparent 42%)",
        color: "#1e293b",
        scrollBehavior: "smooth",
      }}
    >
      <LandingNavbar isAuthenticated={isAuthenticated} />
      <LandingHero
        isAuthenticated={isAuthenticated}
        selectedTranslation={selectedTranslation}
      />
      <LandingTranslation
        selectedLang={selectedLang}
        selectedTranslation={selectedTranslation}
        onSelectLanguage={setSelectedLang}
      />
      <LandingFeatures isAuthenticated={isAuthenticated} />
    </Box>
  );
}
