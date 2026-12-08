import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';
import { CssBaseline, CssVarsProvider } from '@mui/joy';
import theme from './theme/theme';
import materialTheme from "./theme/materialTheme";
import { ThemeProvider } from "@mui/material/styles";

// Clear legacy localStorage theme persistence if present
try {
  localStorage.removeItem('dietcare-mode');
} catch (e) {
  // ignore
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <ThemeProvider theme={materialTheme}>
      <CssVarsProvider
        theme={theme}
        defaultMode="system"
        modeStorageKey={null}>
        <CssBaseline />
        <App />
      </CssVarsProvider>
    </ThemeProvider>
  </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
