import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import Skeleton from "@mui/material/Skeleton";
import Stack from "@mui/material/Stack";

type BackgroundGridSkeletonProps = {
  count?: number;
};

export function BackgroundGridSkeleton({ count = 8 }: BackgroundGridSkeletonProps) {
  return (
    <Box
      sx={{
        display: "grid",
        gridTemplateColumns: {
          xs: "1fr",
          sm: "repeat(2, minmax(0, 1fr))",
          md: "repeat(3, minmax(0, 1fr))",
          lg: "repeat(4, minmax(0, 1fr))",
        },
        gap: 2.5,
      }}
    >
      {Array.from({ length: count }).map((_, index) => (
        <Card
          key={`bg-skeleton-${index}`}
          sx={{
            borderRadius: 3,
            border: "1px solid #E2E8F0",
            overflow: "hidden",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* Preview surface skeleton */}
          <Skeleton
            variant="rectangular"
            height={132}
            animation="wave"
            sx={{ bgcolor: "#F1F5F9" }}
          />

          {/* Footer skeleton */}
          <Box sx={{ p: 1.75, display: "flex", flexDirection: "column", gap: 1.25 }}>
            <Skeleton
              variant="text"
              width="65%"
              height={20}
              animation="wave"
              sx={{ bgcolor: "#F1F5F9", borderRadius: "6px" }}
            />

            <Stack direction="row" alignItems="center" justifyContent="space-between">
              <Stack direction="row" alignItems="center" spacing={1}>
                <Skeleton
                  variant="rounded"
                  width={34}
                  height={18}
                  animation="wave"
                  sx={{ bgcolor: "#F1F5F9", borderRadius: "999px" }}
                />
                <Skeleton
                  variant="text"
                  width={42}
                  height={16}
                  animation="wave"
                  sx={{ bgcolor: "#F1F5F9", borderRadius: "4px" }}
                />
              </Stack>

              <Stack direction="row" spacing={0.75}>
                <Skeleton
                  variant="circular"
                  width={28}
                  height={28}
                  animation="wave"
                  sx={{ bgcolor: "#F1F5F9" }}
                />
                <Skeleton
                  variant="circular"
                  width={28}
                  height={28}
                  animation="wave"
                  sx={{ bgcolor: "#F1F5F9" }}
                />
              </Stack>
            </Stack>
          </Box>
        </Card>
      ))}
    </Box>
  );
}
