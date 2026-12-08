import { extendTheme } from "@mui/joy/styles";

const theme = extendTheme({
  colorSchemes: {
    light: {
      palette: {
        background: {
          appBody: "#f8fafc",
          body: "#f8fafc",
          surface: "#ffffff",
          level1: "#f1f5f9",
          level2: "#e2e8f0",
          level3: "#cbd5e1"
        },
        text: {
          primary: "#0f172a",
          secondary: "#475569",
          tertiary: "#64748b"
        },
        primary: {
          solidBg: "#0F766E",
          solidHoverBg: "#0D9488",
          solidColor: "#ffffff",
          softBg: "#E6FFFA",
          softColor: "#0F766E"
        },
        neutral: {
          outlinedBorder: "#cbd5e1",
          softBg: "#f1f5f9"
        }
      }
    },
    dark: {
      palette: {
        background: {
          appBody: "#0B0F19",
          body: "#0B0F19",
          surface: "#111827",
          level1: "#1F2937",
          level2: "#374151",
          level3: "#4B5563"
        },
        text: {
          primary: "#F9FAFB",
          secondary: "#D1D5DB",
          tertiary: "#9CA3AF"
        },
        primary: {
          solidBg: "#0D9488",
          solidHoverBg: "#14B8A6",
          solidColor: "#ffffff",
          softBg: "rgba(13, 148, 136, 0.2)",
          softColor: "#2DD4BF"
        },
        neutral: {
          outlinedBorder: "#374151",
          softBg: "#1F2937"
        }
      }
    }
  },
  components: {
    JoyCard: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderColor: theme.palette.mode === 'dark' ? '#1F2937' : '#e2e8f0',
          backgroundColor: theme.palette.mode === 'dark' ? '#111827' : '#ffffff',
          color: theme.palette.text.primary
        })
      }
    },
    JoyInput: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderColor: theme.palette.mode === 'dark' ? '#374151' : '#cbd5e1',
          backgroundColor: theme.palette.mode === 'dark' ? '#1F2937' : '#ffffff',
          color: theme.palette.text.primary
        })
      }
    },
    JoySelect: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderColor: theme.palette.mode === 'dark' ? '#374151' : '#cbd5e1',
          backgroundColor: theme.palette.mode === 'dark' ? '#1F2937' : '#ffffff',
          color: theme.palette.text.primary
        })
      }
    },
    JoyTable: {
      styleOverrides: {
        root: ({ theme }) => ({
          color: theme.palette.text.primary,
          '& th': {
            backgroundColor: theme.palette.mode === 'dark' ? '#1F2937' : '#f1f5f9',
            color: theme.palette.text.primary,
            borderColor: theme.palette.mode === 'dark' ? '#374151' : '#e2e8f0'
          },
          '& td': {
            borderColor: theme.palette.mode === 'dark' ? '#1F2937' : '#f1f5f9',
            color: theme.palette.text.primary
          }
        })
      }
    }
  }
});

export default theme;