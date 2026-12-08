import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Box, Sheet, Typography, IconButton, List, ListItem, ListItemButton,
  ListItemDecorator, ListItemContent, Divider
} from '@mui/joy';
import {
  MedicalServices, Psychology, Tv, Assignment, AccessibilityNew,
  ShowChart, FactCheck, Close as CloseIcon, ExpandMore, ExpandLess,
  Settings, Campaign, Timeline as TimelineIcon, PersonSearch,
  Menu as MenuIcon
} from '@mui/icons-material';

export function HLogoImage({ size = 34 }) {
  return (
    <Box
      component="img"
      src="/HLogo.png"
      alt="Logo"
      sx={{
        width: size,
        height: size,
        objectFit: 'contain'
      }}
    />
  );
}

export function BrandLogoIcon({ size = 34, sidebarCollapsed = false }) {
  if (sidebarCollapsed) {
    return <MenuIcon sx={{ fontSize: 26, color: 'text.secondary' }} />;
  }
  return <HLogoImage size={size} />;
}

export const MENU_KEYS = {
  DOCTOR_VIEW: 'doctor_view',
  THERAPIST_VIEW: 'therapist_view',
  CALL_TOKEN: 'call_token',
  TOKEN_TV: 'token_tv',
  PATIENT_HISTORY_GROWTH: 'patient_history_growth',
  ASSESSMENT_FORM: 'assessment_form',
  DEV_ASSESSMENT: 'dev_assessment',
  ASSESSMENT_FOLLOW_UP: 'assessment_follow_up',
  OVERALL_SUMMARY: 'overall_summary',
  STANDARDIZED_SCALES: 'standardized_scales',
  DENVER_II: 'denver_ii',
  LEST: 'lest',
  TDSC: 'tdsc',
  MCHAT_R: 'mchat_r',
  VSMS: 'vsms',
  TABC: 'tabc',
  GROWTH_CHARTS: 'growth_charts',
  SETTINGS: 'settings'
};

export default function SideMenuPopover({
  open,
  onClose,
  activeMenu,
  setActiveMenu,
  userInfo,
  isMenuAllowed = () => true
}) {
  const [scalesExpanded, setScalesExpanded] = useState(false);

  if (!open) return null;

  // Retrieve user name and department from props or localStorage fallback
  const getUserDetails = () => {
    let name = userInfo?.name;
    let dept = userInfo?.department;

    if (!name || !dept) {
      try {
        const storedAuth = localStorage.getItem('user_info') || localStorage.getItem('app_auth');
        if (storedAuth) {
          const parsed = JSON.parse(storedAuth);
          name = name || parsed.emp_name || parsed.userName || parsed.emp_id;
          dept = dept || parsed.dept_name || parsed.department;
        }
      } catch (e) {
        // Fallback silently
      }
    }

    return {
      name: name || 'Not Shown',
      dept: dept || 'Not Shown'
    };
  };

  const user = getUserDetails();

  const handleSelect = (key) => {
    if (setActiveMenu) setActiveMenu(key);
    if (onClose) onClose();
  };

  const menuItems = [
    { key: MENU_KEYS.DOCTOR_VIEW, label: 'Doctor View', icon: <MedicalServices sx={{ color: '#00A3C4' }} /> },
    { key: MENU_KEYS.THERAPIST_VIEW, label: 'Therapist View', icon: <Psychology sx={{ color: '#00A3C4' }} /> },
    { key: MENU_KEYS.CALL_TOKEN, label: 'Call Token', icon: <Campaign sx={{ color: '#00A3C4' }} /> },
    { key: MENU_KEYS.TOKEN_TV, label: 'Token TV Display', icon: <Tv sx={{ color: '#00A3C4' }} /> },
    { key: MENU_KEYS.PATIENT_HISTORY_GROWTH, label: 'Patient History & Growth', icon: <PersonSearch sx={{ color: '#00A3C4' }} /> },
    { key: MENU_KEYS.ASSESSMENT_FORM, label: 'Assessment Form', icon: <Assignment sx={{ color: '#00A3C4' }} /> },
    { key: MENU_KEYS.DEV_ASSESSMENT, label: 'Dev Assessment Form', icon: <AccessibilityNew sx={{ color: '#00A3C4' }} /> },
    { key: MENU_KEYS.ASSESSMENT_FOLLOW_UP, label: 'Dev Follow-Up Form', icon: <TimelineIcon sx={{ color: '#00A3C4' }} /> },
    { key: MENU_KEYS.OVERALL_SUMMARY, label: 'Overall Summary', icon: <FactCheck sx={{ color: '#00A3C4' }} /> },
  ];

  const visibleMenuItems = menuItems.filter(item => isMenuAllowed(item.key));

  const standardizedScales = [
    { key: MENU_KEYS.LEST, label: 'LEST (Language Evaluation)', icon: '🗣️' },
    { key: MENU_KEYS.TDSC, label: 'TDSC (Trivandrum Screening)', icon: '📈' },
    { key: MENU_KEYS.DENVER_II, label: 'Denver II (DDST)', icon: '📊' },
    { key: MENU_KEYS.MCHAT_R, label: 'M-CHAT-R (Autism)', icon: '🧩' },
    { key: MENU_KEYS.VSMS, label: 'VSMS (Vineland Social)', icon: '👤' },
    { key: MENU_KEYS.TABC, label: 'TABC (Trivandrum Autism)', icon: '📋' }
  ];

  const visibleScales = standardizedScales.filter(scale => isMenuAllowed(scale.key));

  const popoverContent = (
    <>
      {/* Dimmed Overlay Backdrop */}
      <Box
        onClick={onClose}
        sx={{
          position: 'fixed',
          inset: 0,
          zIndex: 1399,
          bgcolor: 'rgba(0, 0, 0, 0.25)',
          backdropFilter: 'blur(1.5px)',
          animation: 'fadeIn 0.15s ease-out'
        }}
      />

      {/* Floating Side Menu Card Overlay */}
      <Sheet
        sx={{
          position: 'fixed',
          top: 10,
          left: 10,
          zIndex: 1400,
          width: { xs: 'calc(100vw - 20px)', sm: 310 },
          maxWidth: 330,
          bgcolor: 'background.surface',
          borderRadius: '16px',
          boxShadow: '0 12px 36px rgba(0, 0, 0, 0.2), 0 2px 8px rgba(0, 0, 0, 0.08)',
          border: '1px solid',
          borderColor: 'divider',
          p: 2,
          display: 'flex',
          flexDirection: 'column',
          maxHeight: 'calc(100vh - 20px)',
          overflowY: 'auto',
          animation: 'popIn 0.2s cubic-bezier(0.16, 1, 0.3, 1)',
          '@keyframes popIn': {
            '0%': { opacity: 0, transform: 'scale(0.92) translateY(-10px)' },
            '100%': { opacity: 1, transform: 'scale(1) translateY(0)' }
          }
        }}
      >
        {/* Header Block: Logo + User Details + Close Button */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5, mb: 1 }}>
          {/* Logo & User Info */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, minWidth: 0, flex: 1 }}>
            <Box
              sx={{
                width: 40,
                height: 40,
                borderRadius: '10px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: 'rgba(112, 78, 158, 0.08)',
                flexShrink: 0
              }}
            >
              <HLogoImage size={32} />
            </Box>

            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography
                level="title-md"
                noWrap
                sx={{
                  fontWeight: 700,
                  fontSize: '0.95rem',
                  color: 'text.primary',
                  lineHeight: 1.2
                }}
              >
                {user.name}
              </Typography>
              <Typography
                level="body-xs"
                noWrap
                sx={{
                  fontWeight: 600,
                  fontSize: '0.78rem',
                  color: '#704E9E', // Brand purple color intact!
                  lineHeight: 1.3,
                  mt: 0.2
                }}
              >
                {user.dept}
              </Typography>
            </Box>
          </Box>

          {/* Close 'X' Button in soft rounded square */}
          <IconButton
            onClick={onClose}
            size="sm"
            variant="plain"
            sx={{
              width: 30,
              height: 30,
              borderRadius: '8px',
              border: '1px solid',
              borderColor: '#D0D9E5',
              bgcolor: '#F2F6FA',
              color: '#4A5568',
              flexShrink: 0,
              transition: 'all 0.15s ease',
              '&:hover': {
                bgcolor: '#E2E8F0',
                borderColor: '#CBD5E0',
                color: '#1A202C'
              }
            }}
          >
            <CloseIcon sx={{ fontSize: 18 }} />
          </IconButton>
        </Box>

        {/* Divider */}
        <Divider sx={{ my: 1, borderColor: '#E2E8F0' }} />

        {/* Menu Items List */}
        <Box sx={{ flex: 1, overflowY: 'auto' }}>
          <List size="sm" sx={{ '--List-gap': '4px', p: 0 }}>
            {visibleMenuItems.map((item) => (
              <ListItem key={item.key}>
                <ListItemButton
                  selected={activeMenu === item.key}
                  onClick={() => handleSelect(item.key)}
                  sx={{
                    borderRadius: '8px',
                    py: 1,
                    px: 1.5,
                    fontWeight: activeMenu === item.key ? 700 : 500,
                    color: activeMenu === item.key ? '#704E9E' : 'text.primary',
                    bgcolor: activeMenu === item.key ? 'rgba(112, 78, 158, 0.1)' : 'transparent',
                    '&:hover': {
                      bgcolor: 'rgba(112, 78, 158, 0.07)'
                    }
                  }}
                >
                  <ListItemDecorator sx={{ minWidth: 28, justifyContent: 'center' }}>
                    {item.icon}
                  </ListItemDecorator>
                  <ListItemContent sx={{ fontSize: '0.875rem' }}>
                    {item.label}
                  </ListItemContent>
                </ListItemButton>
              </ListItem>
            ))}

            {/* Standardized Scales Collapsible Menu */}
            {isMenuAllowed(MENU_KEYS.STANDARDIZED_SCALES) && (
              <ListItem>
                <ListItemButton
                  selected={activeMenu === MENU_KEYS.STANDARDIZED_SCALES}
                  onClick={() => {
                    handleSelect(MENU_KEYS.STANDARDIZED_SCALES);
                    setScalesExpanded(!scalesExpanded);
                  }}
                  sx={{
                    borderRadius: '8px',
                    py: 1,
                    px: 1.5,
                    fontWeight: activeMenu === MENU_KEYS.STANDARDIZED_SCALES || scalesExpanded ? 700 : 500,
                    color: activeMenu === MENU_KEYS.STANDARDIZED_SCALES ? '#704E9E' : 'text.primary',
                    bgcolor: activeMenu === MENU_KEYS.STANDARDIZED_SCALES ? 'rgba(112, 78, 158, 0.1)' : 'transparent',
                    '&:hover': {
                      bgcolor: 'rgba(112, 78, 158, 0.07)'
                    }
                  }}
                >
                  <ListItemDecorator sx={{ minWidth: 28, justifyContent: 'center' }}>
                    <FactCheck sx={{ color: '#00A3C4' }} />
                  </ListItemDecorator>
                  <ListItemContent sx={{ fontSize: '0.875rem' }}>
                    Standardized Scales
                  </ListItemContent>
                  <Box
                    component="span"
                    onClick={(e) => {
                      e.stopPropagation();
                      setScalesExpanded(!scalesExpanded);
                    }}
                    sx={{ display: 'inline-flex', alignItems: 'center', p: 0.25, borderRadius: '4px', '&:hover': { bgcolor: 'background.level2' } }}
                  >
                    {scalesExpanded ? <ExpandLess sx={{ fontSize: 18 }} /> : <ExpandMore sx={{ fontSize: 18 }} />}
                  </Box>
                </ListItemButton>
              </ListItem>
            )}

            {/* Standardized Scales Submenu */}
            {scalesExpanded && isMenuAllowed(MENU_KEYS.STANDARDIZED_SCALES) && (
              <Box sx={{ pl: 3.5, display: 'flex', flexDirection: 'column', gap: 0.5, my: 0.5, borderLeft: '2px solid #E2E8F0', ml: 2 }}>
                {visibleScales.map((scale) => (
                  <ListItemButton
                    key={scale.key}
                    selected={activeMenu === scale.key}
                    onClick={() => handleSelect(scale.key)}
                    sx={{
                      borderRadius: '6px',
                      py: 0.7,
                      fontSize: '0.825rem',
                      fontWeight: activeMenu === scale.key ? 700 : 500,
                      color: activeMenu === scale.key ? '#704E9E' : 'text.primary',
                      bgcolor: activeMenu === scale.key ? 'rgba(112, 78, 158, 0.1)' : 'transparent',
                      '&:hover': { bgcolor: 'rgba(112, 78, 158, 0.06)' }
                    }}
                  >
                    <ListItemDecorator sx={{ minWidth: 22 }}>{scale.icon}</ListItemDecorator>
                    <ListItemContent>{scale.label}</ListItemContent>
                  </ListItemButton>
                ))}
              </Box>
            )}

            {/* Growth Charts */}
            {isMenuAllowed(MENU_KEYS.GROWTH_CHARTS) && (
              <ListItem>
                <ListItemButton
                  selected={activeMenu === MENU_KEYS.GROWTH_CHARTS}
                  onClick={() => handleSelect(MENU_KEYS.GROWTH_CHARTS)}
                  sx={{
                    borderRadius: '8px',
                    py: 1,
                    px: 1.5,
                    fontWeight: activeMenu === MENU_KEYS.GROWTH_CHARTS ? 700 : 500,
                    color: activeMenu === MENU_KEYS.GROWTH_CHARTS ? '#704E9E' : 'text.primary',
                    bgcolor: activeMenu === MENU_KEYS.GROWTH_CHARTS ? 'rgba(112, 78, 158, 0.1)' : 'transparent',
                    '&:hover': {
                      bgcolor: 'rgba(112, 78, 158, 0.07)'
                    }
                  }}
                >
                  <ListItemDecorator sx={{ minWidth: 28, justifyContent: 'center' }}>
                    <ShowChart sx={{ color: '#00A3C4' }} />
                  </ListItemDecorator>
                  <ListItemContent sx={{ fontSize: '0.875rem' }}>
                    Growth Charts
                  </ListItemContent>
                </ListItemButton>
              </ListItem>
            )}

            {/* Settings & Masters */}
            {isMenuAllowed(MENU_KEYS.SETTINGS) && (
              <ListItem>
                <ListItemButton
                  selected={activeMenu === MENU_KEYS.SETTINGS}
                  onClick={() => handleSelect(MENU_KEYS.SETTINGS)}
                  sx={{
                    borderRadius: '8px',
                    py: 1,
                    px: 1.5,
                    fontWeight: activeMenu === MENU_KEYS.SETTINGS ? 700 : 500,
                    color: activeMenu === MENU_KEYS.SETTINGS ? '#704E9E' : 'text.primary',
                    bgcolor: activeMenu === MENU_KEYS.SETTINGS ? 'rgba(112, 78, 158, 0.1)' : 'transparent',
                    '&:hover': {
                      bgcolor: 'rgba(112, 78, 158, 0.07)'
                    }
                  }}
                >
                  <ListItemDecorator sx={{ minWidth: 28, justifyContent: 'center' }}>
                    <Settings sx={{ color: '#00A3C4' }} />
                  </ListItemDecorator>
                  <ListItemContent sx={{ fontSize: '0.875rem' }}>
                    Settings & Masters
                  </ListItemContent>
                </ListItemButton>
              </ListItem>
            )}
          </List>
        </Box>
      </Sheet>
    </>
  );

  return createPortal(popoverContent, document.body);
}
