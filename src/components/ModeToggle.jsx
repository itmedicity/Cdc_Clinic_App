

import React from "react";
import { Box, IconButton } from "@mui/joy";
import { useColorScheme } from "@mui/joy/styles";
import LightModeRoundedIcon from "@mui/icons-material/LightModeRounded";
import DarkModeRoundedIcon from "@mui/icons-material/DarkModeRounded";

const ModeToggle = () => {
    const { mode, setMode, systemMode } = useColorScheme();
    const [mounted, setMounted] = React.useState(false);

    React.useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) return null;

    const currentMode = mode === "system" ? systemMode : mode;

    return (
        <Box sx={{
            display: 'flex',
            position: "absolute",
            top: 10,
            right: 10,
            zIndex: 9999
        }}>
            <IconButton
                variant="outlined"
                onClick={() => setMode(currentMode === "dark" ? "light" : "dark")}
                sx={{ borderColor: "rgba(255,255,255,0.12)" }}
            >
                {currentMode === "dark" ? <LightModeRoundedIcon /> : <DarkModeRoundedIcon />}
            </IconButton>
        </Box>
    );
};

export default ModeToggle;