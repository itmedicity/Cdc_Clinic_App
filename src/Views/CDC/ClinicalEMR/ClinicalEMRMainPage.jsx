import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { CDCProvider } from '../CDCContext';
import { Box, Sheet, Drawer } from '@mui/joy';
import ClinicalEMRSidebar, { MENU_KEYS } from './ClinicalEMRSidebar';
import ClinicalEMRHeader from './ClinicalEMRHeader';
import ClinicalEMRContent from './ClinicalEMRContent';
import SideMenuPopover from '../../../components/SideMenuPopover';

const PATH_TO_MENU = {
  '/Home': MENU_KEYS.DOCTOR_VIEW,
  '/doctor-view': MENU_KEYS.DOCTOR_VIEW,
  '/therapist-view': MENU_KEYS.THERAPIST_VIEW,
  '/call-token': MENU_KEYS.CALL_TOKEN,
  '/token-tv': MENU_KEYS.TOKEN_TV,
  '/assessment-form': MENU_KEYS.ASSESSMENT_FORM,
  '/dev-assessment': MENU_KEYS.DEV_ASSESSMENT,
  '/standardized-scales': MENU_KEYS.STANDARDIZED_SCALES,
  '/denver-ii': MENU_KEYS.DENVER_II,
  '/lest': MENU_KEYS.LEST,
  '/tdsc': MENU_KEYS.TDSC,
  '/mchat-r': MENU_KEYS.MCHAT_R,
  '/vsms': MENU_KEYS.VSMS,
  '/tabc': MENU_KEYS.TABC,
  '/growth-charts': MENU_KEYS.GROWTH_CHARTS,
  '/settings': MENU_KEYS.SETTINGS
};

const MENU_TO_PATH = {
  [MENU_KEYS.DOCTOR_VIEW]: '/doctor-view',
  [MENU_KEYS.THERAPIST_VIEW]: '/therapist-view',
  [MENU_KEYS.CALL_TOKEN]: '/call-token',
  [MENU_KEYS.TOKEN_TV]: '/token-tv',
  [MENU_KEYS.ASSESSMENT_FORM]: '/assessment-form',
  [MENU_KEYS.DEV_ASSESSMENT]: '/dev-assessment',
  [MENU_KEYS.STANDARDIZED_SCALES]: '/standardized-scales',
  [MENU_KEYS.DENVER_II]: '/denver-ii',
  [MENU_KEYS.LEST]: '/lest',
  [MENU_KEYS.TDSC]: '/tdsc',
  [MENU_KEYS.MCHAT_R]: '/mchat-r',
  [MENU_KEYS.VSMS]: '/vsms',
  [MENU_KEYS.TABC]: '/tabc',
  [MENU_KEYS.GROWTH_CHARTS]: '/growth-charts',
  [MENU_KEYS.SETTINGS]: '/settings'
};

function ClinicalEMRLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  // Derive activeMenu directly from location.pathname during render (zero extra re-renders!)
  const activeMenu = PATH_TO_MENU[location.pathname] || MENU_KEYS.DOCTOR_VIEW;
  const [scalesExpanded, setScalesExpanded] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true); // Initially collapsed after login
  const [popoverOpen, setPopoverOpen] = useState(false);

  const setActiveMenu = (key) => {
    const targetPath = MENU_TO_PATH[key];
    if (targetPath && targetPath !== location.pathname) {
      navigate(targetPath);
    }
  };

  const getPageTitle = () => {
    switch (activeMenu) {
      case MENU_KEYS.DOCTOR_VIEW: return 'Doctor View';
      case MENU_KEYS.THERAPIST_VIEW: return 'Therapist View';
      case MENU_KEYS.CALL_TOKEN: return 'Call Token Management Console';
      case MENU_KEYS.TOKEN_TV: return 'Token TV Display';
      case MENU_KEYS.PATIENT_HISTORY_GROWTH: return 'Patient History, Growth & Needs';
      case MENU_KEYS.ASSESSMENT_FORM: return 'Clinical Assessment Form';
      case MENU_KEYS.DEV_ASSESSMENT: return 'Developmental Assessment Form';
      case MENU_KEYS.STANDARDIZED_SCALES: return 'Standardized Scales Overview';
      case MENU_KEYS.DENVER_II: return 'Denver II (DDST) Assessment';
      case MENU_KEYS.LEST: return 'Language Evaluation Scale Trivandrum (LEST)';
      case MENU_KEYS.TDSC: return 'Trivandrum Screening Chart (TDSC)';
      case MENU_KEYS.MCHAT_R: return 'M-CHAT-R (Autism Scale)';
      case MENU_KEYS.VSMS: return 'VSMS (Vineland Social Scale)';
      case MENU_KEYS.TABC: return 'TABC (Trivandrum Autism Scale)';
      case MENU_KEYS.GROWTH_CHARTS: return 'Growth Charts';
      case MENU_KEYS.SETTINGS: return 'Settings & Master Management';
      default: return 'CDC Dashboard';
    }
  };

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: 'background.appBody', color: 'text.primary' }}>
      {/* Permanent Sidebar (Visible on Tablets & Desktop) */}
      <Sheet
        sx={{
          width: sidebarCollapsed ? 76 : 270,
          transition: 'width 0.25s ease-in-out',
          flexShrink: 0,
          display: { xs: 'none', sm: 'block' },
          borderRight: '1px solid',
          borderColor: 'divider',
          bgcolor: 'background.surface',
          boxShadow: 'xs',
          zIndex: 10,
          overflowX: 'hidden'
        }}
      >
        <ClinicalEMRSidebar
          activeMenu={activeMenu}
          setActiveMenu={setActiveMenu}
          scalesExpanded={scalesExpanded}
          setScalesExpanded={setScalesExpanded}
          sidebarCollapsed={sidebarCollapsed}
          setSidebarCollapsed={setSidebarCollapsed}
        />
      </Sheet>

      {/* Mobile Drawer Navigation (Phones < 600px) */}
      <Drawer
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        sx={{ display: { xs: 'block', sm: 'none' } }}
      >
        <Box sx={{ width: 270, height: '100%' }}>
          <ClinicalEMRSidebar
            activeMenu={activeMenu}
            setActiveMenu={setActiveMenu}
            scalesExpanded={scalesExpanded}
            setScalesExpanded={setScalesExpanded}
            sidebarCollapsed={false}
            setSidebarCollapsed={setSidebarCollapsed}
            onCloseMobileDrawer={() => setMobileOpen(false)}
          />
        </Box>
      </Drawer>

      {/* Main Content Area */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100vh', minWidth: 0, overflow: 'hidden' }}>
        {/* Sticky Header Bar */}
        <ClinicalEMRHeader
          activeMenu={activeMenu}
          getPageTitle={getPageTitle}
          setMobileOpen={setMobileOpen}
          sidebarCollapsed={sidebarCollapsed}
          setSidebarCollapsed={setSidebarCollapsed}
          setPopoverOpen={setPopoverOpen}
        />

        {/* Side Menu Popover Card Overlay */}
        <SideMenuPopover
          open={popoverOpen}
          onClose={() => setPopoverOpen(false)}
          activeMenu={activeMenu}
          setActiveMenu={setActiveMenu}
        />

        {/* Dynamic Scrollable Page Content */}
        <ClinicalEMRContent activeMenu={activeMenu} setActiveMenu={setActiveMenu} />
      </Box>
    </Box>
  );
}

export default function ClinicalEMRMainPage() {
  return (
    <CDCProvider>
      <ClinicalEMRLayout />
    </CDCProvider>
  );
}
