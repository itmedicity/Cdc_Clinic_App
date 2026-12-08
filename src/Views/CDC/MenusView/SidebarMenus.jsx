import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { CDCProvider } from '../CDCContext';
import { useColorScheme } from '@mui/joy/styles';
import {
  Box, Sheet, Typography, IconButton, List, ListItem, ListItemButton,
  ListItemDecorator, ListItemContent, Divider, Avatar, Drawer, Tooltip,
  Dropdown, Menu, MenuButton, MenuItem, Chip
} from '@mui/joy';
import {
  MedicalServices, Psychology, Tv, Assignment, AccessibilityNew,
  ShowChart, FactCheck, ExpandMore, ExpandLess,
  Home as HomeIcon, Settings as SettingsIcon,
  LocalHospital, Person, Logout, DarkMode, LightMode, Campaign,
  Settings
} from '@mui/icons-material';

// Import all separate JSX pages
import DoctorViewPage from '../DoctorView/DoctorViewPage';
import TherapistViewPage from '../TherapistView/TherapistViewPage';
import TokenTvDisplayPage from '../TokenTvDisplay/TokenTvDisplayPage';
import CallTokenPage from '../CallToken/CallTokenPage';
import AssessmentFormViewPage from '../AssessmentForm/AssessmentFormPage';
import DevAssessmentPage from '../DevAssessmentForm/DevAssessmentFormPage';
import StandardizedScalesPage from '../StandardizedScales/StandardizedScalesPage';
import DenverIIPage from '../StandardizedScales/DenverIIPage';
import TdscPage from '../StandardizedScales/TdscPage';
import LestPage from '../StandardizedScales/LestPage';
import MChatRPage from '../StandardizedScales/MChatRPage';
import VsmsPage from '../StandardizedScales/VsmsPage';
import TabcPage from '../StandardizedScales/TabcPage';
import GrowthChartsPage from './GrowthChartsPage';
import SettingsPage from '../Settings/SettingsPage';
import AssessmentFollowUpPage from '../AssessmentFollowUp/AssessmentFollowUpPage';
import TherapyOverallSummaryView from '../OverallSummary/TherapyOverallSummaryView';
import TimelineIcon from '@mui/icons-material/Timeline';
import SideMenuPopover, { BrandLogoIcon } from '../../../components/SideMenuPopover';
import { useTherapyUserRights } from '../../../commonApi/commonApi';
import { EmpauthId } from '../../Constant/Constant';

// Navigation items definition
const MENU_KEYS = {
  DOCTOR_VIEW: 'doctor_view',
  THERAPIST_VIEW: 'therapist_view',
  CALL_TOKEN: 'call_token',
  TOKEN_TV: 'token_tv',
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

const PATH_TO_MENU = {
  '/Home': MENU_KEYS.DOCTOR_VIEW,
  '/doctor-view': MENU_KEYS.DOCTOR_VIEW,
  '/therapist-view': MENU_KEYS.THERAPIST_VIEW,
  '/call-token': MENU_KEYS.CALL_TOKEN,
  '/token-tv': MENU_KEYS.TOKEN_TV,
  '/assessment-form': MENU_KEYS.ASSESSMENT_FORM,
  '/dev-assessment': MENU_KEYS.DEV_ASSESSMENT,
  '/assessment-follow-up': MENU_KEYS.ASSESSMENT_FOLLOW_UP,
  '/overall-summary': MENU_KEYS.OVERALL_SUMMARY,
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
  [MENU_KEYS.ASSESSMENT_FOLLOW_UP]: '/assessment-follow-up',
  [MENU_KEYS.OVERALL_SUMMARY]: '/overall-summary',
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

const MENU_NAME_MATCHERS = {
  [MENU_KEYS.DOCTOR_VIEW]: ['doctor view', 'doctor_view', 'doctor'],
  [MENU_KEYS.THERAPIST_VIEW]: ['therapist view', 'therapist_view', 'therapist'],
  [MENU_KEYS.CALL_TOKEN]: ['call token', 'call_token', 'call token console'],
  [MENU_KEYS.TOKEN_TV]: ['token tv display', 'token tv', 'token_tv', 'tv display'],
  [MENU_KEYS.ASSESSMENT_FORM]: ['assessment form', 'assessment_form', 'clinical assessment'],
  [MENU_KEYS.DEV_ASSESSMENT]: ['dev assessment form', 'dev assessment', 'dev_assessment', 'developmental assessment'],
  [MENU_KEYS.ASSESSMENT_FOLLOW_UP]: ['dev follow-up form', 'dev follow up', 'assessment_follow_up', 'follow up form', 'follow-up'],
  [MENU_KEYS.OVERALL_SUMMARY]: ['overall assessment summary', 'overall summary', 'overall_summary', 'assessment summary'],
  [MENU_KEYS.STANDARDIZED_SCALES]: ['standardized scales', 'standardized_scales', 'scales'],
  [MENU_KEYS.LEST]: ['lest', 'lest (language evaluation)', 'language evaluation'],
  [MENU_KEYS.TDSC]: ['tdsc', 'tdsc (trivandrum screening)', 'trivandrum screening'],
  [MENU_KEYS.DENVER_II]: ['denver ii', 'denver_ii', 'denver ii (ddst)', 'denver'],
  [MENU_KEYS.MCHAT_R]: ['m-chat-r', 'mchat_r', 'm-chat-r (autism)', 'mchat'],
  [MENU_KEYS.VSMS]: ['vsms', 'vsms (vineland social)', 'vineland social'],
  [MENU_KEYS.TABC]: ['tabc', 'tabc (trivandrum autism)', 'trivandrum autism'],
  [MENU_KEYS.GROWTH_CHARTS]: ['growth charts', 'growth_charts', 'growth chart'],
  [MENU_KEYS.SETTINGS]: ['settings & master management', 'settings & masters', 'settings', 'master management']
};

function SidebarNavigationContent({
  activeMenu,
  setActiveMenu,
  scalesExpanded,
  setScalesExpanded,
  onCloseMobileDrawer,
  sidebarCollapsed,
  setSidebarCollapsed,
  isMenuAllowed = () => true
}) {
  const handleSelect = (key) => {
    setActiveMenu(key);
    if (onCloseMobileDrawer) onCloseMobileDrawer();
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', p: sidebarCollapsed ? 1 : 2, transition: 'padding 0.2s ease' }}>

      {/* Brand Header / Expand Sidebar Button */}
      <Tooltip title={sidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"} placement="right">
        <Box
          onClick={() => setSidebarCollapsed && setSidebarCollapsed(!sidebarCollapsed)}
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: sidebarCollapsed ? 'center' : 'flex-start',
            gap: sidebarCollapsed ? 0 : 1.5,
            p: sidebarCollapsed ? 0.5 : 1,
            py: 1,
            mb: 1.5,
            borderRadius: '12px',
            cursor: 'pointer',
            userSelect: 'none',
            transition: 'all 0.2s ease-in-out',
            '&:hover': {
              bgcolor: 'background.level1'
            }
          }}
        >
          {/* Left Icon Container */}
          <Box
            sx={{
              width: sidebarCollapsed ? 42 : 44,
              height: sidebarCollapsed ? 42 : 44,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              transition: 'transform 0.2s ease',
              '&:hover': {
                transform: 'scale(1.08)'
              }
            }}
          >
            <BrandLogoIcon size={34} sidebarCollapsed={sidebarCollapsed} />
          </Box>

          {/* Right Title & Subtitle */}
          {!sidebarCollapsed && (
            <Box sx={{ minWidth: 0, flex: 1, overflow: 'hidden' }}>
              <Typography
                level="title-md"
                noWrap
                sx={{
                  fontWeight: 800,
                  fontSize: '0.925rem',
                  color: 'text.primary',
                  lineHeight: 1.25,
                  letterSpacing: '-0.1px'
                }}
              >
                CDC
              </Typography>
              <Typography
                level="body-xs"
                noWrap
                sx={{
                  fontSize: '0.725rem',
                  fontWeight: 500,
                  color: 'text.tertiary',
                  lineHeight: 1.3,
                  mt: 0.25
                }}
              >
                Child Development Center
              </Typography>
            </Box>
          )}
        </Box>
      </Tooltip>

      <Divider sx={{ mb: 1.5 }} />

      {/* Navigation List */}
      <Box sx={{ flex: 1, overflowY: 'auto', pr: 0.5, overflowX: 'hidden' }}>
        <List size="sm" sx={{ '--List-gap': '6px' }}>

          {/* Main Dashboards Section */}
          {(isMenuAllowed(MENU_KEYS.DOCTOR_VIEW) ||
            isMenuAllowed(MENU_KEYS.THERAPIST_VIEW) ||
            isMenuAllowed(MENU_KEYS.CALL_TOKEN) ||
            isMenuAllowed(MENU_KEYS.TOKEN_TV)) && (
              <>
                {!sidebarCollapsed && (
                  <Typography level="body-xs" sx={{ fontWeight: 800, px: 1, py: 0.5, letterSpacing: '0.5px', textTransform: 'uppercase', color: 'text.tertiary' }}>
                    Main Dashboards
                  </Typography>
                )}

                {/* 1. Doctor View */}
                {isMenuAllowed(MENU_KEYS.DOCTOR_VIEW) && (
                  <ListItem>
                    <ListItemButton
                      selected={activeMenu === MENU_KEYS.DOCTOR_VIEW}
                      onClick={() => handleSelect(MENU_KEYS.DOCTOR_VIEW)}
                      sx={{
                        borderRadius: 'md',
                        fontWeight: 650,
                        justifyContent: sidebarCollapsed ? 'center' : 'flex-start',
                        px: sidebarCollapsed ? 1 : 1.5
                      }}
                    >
                      <ListItemDecorator sx={{ minWidth: sidebarCollapsed ? 0 : 32, mr: sidebarCollapsed ? 0 : 1, justifyContent: 'center' }}>
                        <MedicalServices color={activeMenu === MENU_KEYS.DOCTOR_VIEW ? 'primary' : 'inherit'} />
                      </ListItemDecorator>
                      {!sidebarCollapsed && <ListItemContent>Doctor View</ListItemContent>}
                    </ListItemButton>
                  </ListItem>
                )}

                {/* 2. Therapist View */}
                {isMenuAllowed(MENU_KEYS.THERAPIST_VIEW) && (
                  <ListItem>
                    <ListItemButton
                      selected={activeMenu === MENU_KEYS.THERAPIST_VIEW}
                      onClick={() => handleSelect(MENU_KEYS.THERAPIST_VIEW)}
                      sx={{
                        borderRadius: 'md',
                        fontWeight: 650,
                        justifyContent: sidebarCollapsed ? 'center' : 'flex-start',
                        px: sidebarCollapsed ? 1 : 1.5
                      }}
                    >
                      <ListItemDecorator sx={{ minWidth: sidebarCollapsed ? 0 : 32, mr: sidebarCollapsed ? 0 : 1, justifyContent: 'center' }}>
                        <Psychology color={activeMenu === MENU_KEYS.THERAPIST_VIEW ? 'primary' : 'inherit'} />
                      </ListItemDecorator>
                      {!sidebarCollapsed && <ListItemContent>Therapist View</ListItemContent>}
                    </ListItemButton>
                  </ListItem>
                )}

                {/* 3. Call Token Console */}
                {isMenuAllowed(MENU_KEYS.CALL_TOKEN) && (
                  <ListItem>
                    <ListItemButton
                      selected={activeMenu === MENU_KEYS.CALL_TOKEN}
                      onClick={() => handleSelect(MENU_KEYS.CALL_TOKEN)}
                      sx={{
                        borderRadius: 'md',
                        fontWeight: 650,
                        justifyContent: sidebarCollapsed ? 'center' : 'flex-start',
                        px: sidebarCollapsed ? 1 : 1.5
                      }}
                    >
                      <ListItemDecorator sx={{ minWidth: sidebarCollapsed ? 0 : 32, mr: sidebarCollapsed ? 0 : 1, justifyContent: 'center' }}>
                        <Campaign color={activeMenu === MENU_KEYS.CALL_TOKEN ? 'primary' : 'inherit'} />
                      </ListItemDecorator>
                      {!sidebarCollapsed && <ListItemContent>Call Token</ListItemContent>}
                    </ListItemButton>
                  </ListItem>
                )}

                {/* 4. Token TV Display */}
                {isMenuAllowed(MENU_KEYS.TOKEN_TV) && (
                  <ListItem>
                    <ListItemButton
                      selected={activeMenu === MENU_KEYS.TOKEN_TV}
                      onClick={() => handleSelect(MENU_KEYS.TOKEN_TV)}
                      sx={{
                        borderRadius: 'md',
                        fontWeight: 650,
                        justifyContent: sidebarCollapsed ? 'center' : 'flex-start',
                        px: sidebarCollapsed ? 1 : 1.5
                      }}
                    >
                      <ListItemDecorator sx={{ minWidth: sidebarCollapsed ? 0 : 32, mr: sidebarCollapsed ? 0 : 1, justifyContent: 'center' }}>
                        <Tv color={activeMenu === MENU_KEYS.TOKEN_TV ? 'primary' : 'inherit'} />
                      </ListItemDecorator>
                      {!sidebarCollapsed && <ListItemContent>Token TV Display</ListItemContent>}
                    </ListItemButton>
                  </ListItem>
                )}
              </>
            )}

          {/* Clinical Assessment Section */}
          {(isMenuAllowed(MENU_KEYS.ASSESSMENT_FORM) ||
            isMenuAllowed(MENU_KEYS.DEV_ASSESSMENT) ||
            isMenuAllowed(MENU_KEYS.ASSESSMENT_FOLLOW_UP) ||
            isMenuAllowed(MENU_KEYS.OVERALL_SUMMARY) ||
            isMenuAllowed(MENU_KEYS.STANDARDIZED_SCALES) ||
            isMenuAllowed(MENU_KEYS.GROWTH_CHARTS)) && (
              <>
                <Divider sx={{ my: 1 }} />

                {!sidebarCollapsed && (
                  <Typography level="body-xs" sx={{ fontWeight: 800, px: 1, py: 0.5, letterSpacing: '0.5px', textTransform: 'uppercase', color: 'text.tertiary' }}>
                    Clinical Assessment
                  </Typography>
                )}

                {/* Assessment Form */}
                {isMenuAllowed(MENU_KEYS.ASSESSMENT_FORM) && (
                  <ListItem>
                    <ListItemButton
                      selected={activeMenu === MENU_KEYS.ASSESSMENT_FORM}
                      onClick={() => handleSelect(MENU_KEYS.ASSESSMENT_FORM)}
                      sx={{
                        borderRadius: 'md',
                        fontWeight: 650,
                        justifyContent: sidebarCollapsed ? 'center' : 'flex-start',
                        px: sidebarCollapsed ? 1 : 1.5
                      }}
                    >
                      <ListItemDecorator sx={{ minWidth: sidebarCollapsed ? 0 : 32, mr: sidebarCollapsed ? 0 : 1, justifyContent: 'center' }}>
                        <Assignment color={activeMenu === MENU_KEYS.ASSESSMENT_FORM ? 'primary' : 'inherit'} />
                      </ListItemDecorator>
                      {!sidebarCollapsed && <ListItemContent>Assessment Form</ListItemContent>}
                    </ListItemButton>
                  </ListItem>
                )}

                {/* Dev Assessment Form */}
                {isMenuAllowed(MENU_KEYS.DEV_ASSESSMENT) && (
                  <ListItem>
                    <ListItemButton
                      selected={activeMenu === MENU_KEYS.DEV_ASSESSMENT}
                      onClick={() => handleSelect(MENU_KEYS.DEV_ASSESSMENT)}
                      sx={{
                        borderRadius: 'md',
                        fontWeight: 650,
                        justifyContent: sidebarCollapsed ? 'center' : 'flex-start',
                        px: sidebarCollapsed ? 1 : 1.5
                      }}
                    >
                      <ListItemDecorator sx={{ minWidth: sidebarCollapsed ? 0 : 32, mr: sidebarCollapsed ? 0 : 1, justifyContent: 'center' }}>
                        <AccessibilityNew color={activeMenu === MENU_KEYS.DEV_ASSESSMENT ? 'primary' : 'inherit'} />
                      </ListItemDecorator>
                      {!sidebarCollapsed && <ListItemContent>Dev Assessment Form</ListItemContent>}
                    </ListItemButton>
                  </ListItem>
                )}

                {/* Assessment Follow-Up Form */}
                {isMenuAllowed(MENU_KEYS.ASSESSMENT_FOLLOW_UP) && (
                  <ListItem>
                    <ListItemButton
                      selected={activeMenu === MENU_KEYS.ASSESSMENT_FOLLOW_UP}
                      onClick={() => handleSelect(MENU_KEYS.ASSESSMENT_FOLLOW_UP)}
                      sx={{
                        borderRadius: 'md',
                        fontWeight: 650,
                        justifyContent: sidebarCollapsed ? 'center' : 'flex-start',
                        px: sidebarCollapsed ? 1 : 1.5
                      }}
                    >
                      <ListItemDecorator sx={{ minWidth: sidebarCollapsed ? 0 : 32, mr: sidebarCollapsed ? 0 : 1, justifyContent: 'center' }}>
                        <TimelineIcon color={activeMenu === MENU_KEYS.ASSESSMENT_FOLLOW_UP ? 'primary' : 'inherit'} />
                      </ListItemDecorator>
                      {!sidebarCollapsed && <ListItemContent>Dev Follow-Up Form</ListItemContent>}
                    </ListItemButton>
                  </ListItem>
                )}

                {/* Overall Assessment Summary */}
                {isMenuAllowed(MENU_KEYS.OVERALL_SUMMARY) && (
                  <ListItem>
                    <ListItemButton
                      selected={activeMenu === MENU_KEYS.OVERALL_SUMMARY}
                      onClick={() => handleSelect(MENU_KEYS.OVERALL_SUMMARY)}
                      sx={{
                        borderRadius: 'md',
                        fontWeight: 650,
                        justifyContent: sidebarCollapsed ? 'center' : 'flex-start',
                        px: sidebarCollapsed ? 1 : 1.5
                      }}
                    >
                      <ListItemDecorator sx={{ minWidth: sidebarCollapsed ? 0 : 32, mr: sidebarCollapsed ? 0 : 1, justifyContent: 'center' }}>
                        <FactCheck color={activeMenu === MENU_KEYS.OVERALL_SUMMARY ? 'primary' : 'inherit'} />
                      </ListItemDecorator>
                      {!sidebarCollapsed && <ListItemContent>Overall Assessment Summary</ListItemContent>}
                    </ListItemButton>
                  </ListItem>
                )}

                {/* Standardized Scales Collapsible Menu Header */}
                {isMenuAllowed(MENU_KEYS.STANDARDIZED_SCALES) && (
                  <ListItem>
                    <ListItemButton
                      selected={activeMenu === MENU_KEYS.STANDARDIZED_SCALES}
                      onClick={() => {
                        handleSelect(MENU_KEYS.STANDARDIZED_SCALES);
                        if (setScalesExpanded) setScalesExpanded(true);
                      }}
                      sx={{
                        borderRadius: 'md',
                        fontWeight: 650,
                        justifyContent: sidebarCollapsed ? 'center' : 'flex-start',
                        px: sidebarCollapsed ? 1 : 1.5
                      }}
                    >
                      <ListItemDecorator sx={{ minWidth: sidebarCollapsed ? 0 : 32, mr: sidebarCollapsed ? 0 : 1, justifyContent: 'center' }}>
                        <FactCheck color={activeMenu === MENU_KEYS.STANDARDIZED_SCALES || scalesExpanded ? 'primary' : 'inherit'} />
                      </ListItemDecorator>
                      {!sidebarCollapsed && <ListItemContent>Standardized Scales</ListItemContent>}
                      {!sidebarCollapsed && (
                        <Box
                          component="span"
                          onClick={(e) => {
                            e.stopPropagation();
                            setScalesExpanded(!scalesExpanded);
                          }}
                          sx={{ display: 'inline-flex', alignItems: 'center', p: 0.25, borderRadius: 'xs', '&:hover': { bgcolor: 'background.level2' } }}
                        >
                          {scalesExpanded ? <ExpandLess sx={{ fontSize: 20 }} /> : <ExpandMore sx={{ fontSize: 20 }} />}
                        </Box>
                      )}
                    </ListItemButton>
                  </ListItem>
                )}

                {/* Standardized Scales Children */}
                {scalesExpanded && isMenuAllowed(MENU_KEYS.STANDARDIZED_SCALES) && (
                  <Box
                    sx={{
                      pl: sidebarCollapsed ? 0 : 2,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 0.5,
                      mt: 0.5,
                      borderLeft: sidebarCollapsed ? 'none' : '2px solid',
                      borderColor: 'divider',
                      ml: sidebarCollapsed ? 0 : 2.5,
                      maxHeight: '142px',
                      overflowY: 'auto',
                      pr: 0.5,
                      '&::-webkit-scrollbar': { width: '4px' },
                      '&::-webkit-scrollbar-thumb': { bgcolor: 'rgba(0, 0, 0, 0.2)', borderRadius: '4px' }
                    }}
                  >
                    {/* LEST */}
                    {isMenuAllowed(MENU_KEYS.LEST) && (
                      <ListItemButton
                        selected={activeMenu === MENU_KEYS.LEST}
                        onClick={() => handleSelect(MENU_KEYS.LEST)}
                        sx={{
                          borderRadius: 'md',
                          py: 0.8,
                          fontSize: '0.85rem',
                          fontWeight: 600,
                          justifyContent: sidebarCollapsed ? 'center' : 'flex-start'
                        }}
                      >
                        <ListItemDecorator sx={{ minWidth: sidebarCollapsed ? 0 : 24, justifyContent: 'center' }}>🗣️</ListItemDecorator>
                        {!sidebarCollapsed && <ListItemContent>LEST (Language Evaluation)</ListItemContent>}
                      </ListItemButton>
                    )}

                    {/* TDSC */}
                    {isMenuAllowed(MENU_KEYS.TDSC) && (
                      <ListItemButton
                        selected={activeMenu === MENU_KEYS.TDSC}
                        onClick={() => handleSelect(MENU_KEYS.TDSC)}
                        sx={{
                          borderRadius: 'md',
                          py: 0.8,
                          fontSize: '0.85rem',
                          fontWeight: 600,
                          justifyContent: sidebarCollapsed ? 'center' : 'flex-start'
                        }}
                      >
                        <ListItemDecorator sx={{ minWidth: sidebarCollapsed ? 0 : 24, justifyContent: 'center' }}>📈</ListItemDecorator>
                        {!sidebarCollapsed && <ListItemContent>TDSC (Trivandrum Screening)</ListItemContent>}
                      </ListItemButton>
                    )}

                    {/* Denver II */}
                    {isMenuAllowed(MENU_KEYS.DENVER_II) && (
                      <ListItemButton
                        selected={activeMenu === MENU_KEYS.DENVER_II}
                        onClick={() => handleSelect(MENU_KEYS.DENVER_II)}
                        sx={{
                          borderRadius: 'md',
                          py: 0.8,
                          fontSize: '0.85rem',
                          fontWeight: 600,
                          justifyContent: sidebarCollapsed ? 'center' : 'flex-start'
                        }}
                      >
                        <ListItemDecorator sx={{ minWidth: sidebarCollapsed ? 0 : 24, justifyContent: 'center' }}>📊</ListItemDecorator>
                        {!sidebarCollapsed && <ListItemContent>Denver II (DDST)</ListItemContent>}
                      </ListItemButton>
                    )}

                    {/* M-CHAT-R */}
                    {isMenuAllowed(MENU_KEYS.MCHAT_R) && (
                      <ListItemButton
                        selected={activeMenu === MENU_KEYS.MCHAT_R}
                        onClick={() => handleSelect(MENU_KEYS.MCHAT_R)}
                        sx={{
                          borderRadius: 'md',
                          py: 0.8,
                          fontSize: '0.85rem',
                          fontWeight: 600,
                          justifyContent: sidebarCollapsed ? 'center' : 'flex-start'
                        }}
                      >
                        <ListItemDecorator sx={{ minWidth: sidebarCollapsed ? 0 : 24, justifyContent: 'center' }}>🧩</ListItemDecorator>
                        {!sidebarCollapsed && <ListItemContent>M-CHAT-R (Autism)</ListItemContent>}
                      </ListItemButton>
                    )}

                    {/* VSMS */}
                    {isMenuAllowed(MENU_KEYS.VSMS) && (
                      <ListItemButton
                        selected={activeMenu === MENU_KEYS.VSMS}
                        onClick={() => handleSelect(MENU_KEYS.VSMS)}
                        sx={{
                          borderRadius: 'md',
                          py: 0.8,
                          fontSize: '0.85rem',
                          fontWeight: 600,
                          justifyContent: sidebarCollapsed ? 'center' : 'flex-start'
                        }}
                      >
                        <ListItemDecorator sx={{ minWidth: sidebarCollapsed ? 0 : 24, justifyContent: 'center' }}>👤</ListItemDecorator>
                        {!sidebarCollapsed && <ListItemContent>VSMS (Vineland Social)</ListItemContent>}
                      </ListItemButton>
                    )}

                    {/* TABC */}
                    {isMenuAllowed(MENU_KEYS.TABC) && (
                      <ListItemButton
                        selected={activeMenu === MENU_KEYS.TABC}
                        onClick={() => handleSelect(MENU_KEYS.TABC)}
                        sx={{
                          borderRadius: 'md',
                          py: 0.8,
                          fontSize: '0.85rem',
                          fontWeight: 600,
                          justifyContent: sidebarCollapsed ? 'center' : 'flex-start'
                        }}
                      >
                        <ListItemDecorator sx={{ minWidth: sidebarCollapsed ? 0 : 24, justifyContent: 'center' }}>📋</ListItemDecorator>
                        {!sidebarCollapsed && <ListItemContent>TABC (Trivandrum Autism)</ListItemContent>}
                      </ListItemButton>
                    )}
                  </Box>
                )}

                {/* Growth Charts */}
                {isMenuAllowed(MENU_KEYS.GROWTH_CHARTS) && (
                  <ListItem sx={{ mt: 0.5 }}>
                    <ListItemButton
                      selected={activeMenu === MENU_KEYS.GROWTH_CHARTS}
                      onClick={() => handleSelect(MENU_KEYS.GROWTH_CHARTS)}
                      sx={{
                        borderRadius: 'md',
                        fontWeight: 650,
                        justifyContent: sidebarCollapsed ? 'center' : 'flex-start',
                        px: sidebarCollapsed ? 1 : 1.5
                      }}
                    >
                      <ListItemDecorator sx={{ minWidth: sidebarCollapsed ? 0 : 32, mr: sidebarCollapsed ? 0 : 1, justifyContent: 'center' }}>
                        <ShowChart color={activeMenu === MENU_KEYS.GROWTH_CHARTS ? 'primary' : 'inherit'} />
                      </ListItemDecorator>
                      {!sidebarCollapsed && <ListItemContent>Growth Charts</ListItemContent>}
                    </ListItemButton>
                  </ListItem>
                )}
              </>
            )}

          {/* System & Config Section */}
          {isMenuAllowed(MENU_KEYS.SETTINGS) && (
            <>
              <Divider sx={{ my: 1 }} />

              {!sidebarCollapsed && (
                <Typography level="body-xs" sx={{ fontWeight: 800, px: 1, py: 0.5, letterSpacing: '0.5px', textTransform: 'uppercase', color: 'text.tertiary' }}>
                  System & Config
                </Typography>
              )}

              {/* Settings & Master Management */}
              <ListItem>
                <ListItemButton
                  selected={activeMenu === MENU_KEYS.SETTINGS}
                  onClick={() => handleSelect(MENU_KEYS.SETTINGS)}
                  sx={{
                    borderRadius: 'md',
                    fontWeight: 650,
                    justifyContent: sidebarCollapsed ? 'center' : 'flex-start',
                    px: sidebarCollapsed ? 1 : 1.5
                  }}
                >
                  <ListItemDecorator sx={{ minWidth: sidebarCollapsed ? 0 : 32, mr: sidebarCollapsed ? 0 : 1, justifyContent: 'center' }}>
                    <Settings color={activeMenu === MENU_KEYS.SETTINGS ? 'primary' : 'inherit'} />
                  </ListItemDecorator>
                  {!sidebarCollapsed && <ListItemContent>Settings & Masters</ListItemContent>}
                </ListItemButton>
              </ListItem>
            </>
          )}

        </List>
      </Box>

      {/* Footer Profile */}
      {/* <Divider sx={{ my: 1 }} />
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: sidebarCollapsed ? 'center' : 'flex-start',
          gap: 1.5,
          p: 1,
          bgcolor: 'background.level1',
          borderRadius: 'lg'
        }}
      >
        <Avatar variant="soft" color="primary" sx={{ width: 36, height: 36 }}>
          <Person />
        </Avatar>
        {!sidebarCollapsed && (
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography level="title-sm" noWrap sx={{ fontWeight: 700 }}>
              Dr. Aditi Sharma
            </Typography>
            <Typography level="body-xs" color="neutral" noWrap>
              CDC Lead Practitioner
            </Typography>
          </Box>
        )}
      </Box> */}
    </Box>
  );
}

function SidebarMenusLayout({ initialMenu = MENU_KEYS.DOCTOR_VIEW }) {
  const navigate = useNavigate();
  const location = useLocation();

  // Fetch therapy user rights list for menu filtering
  const { data: rightsList = [], isLoading: rightsLoading } = useTherapyUserRights();

  // Retrieve current logged in employee ID
  const empId = React.useMemo(() => {
    const empIdStr = EmpauthId();
    let val = Number(empIdStr);
    if (!val) {
      try {
        const userInfo = JSON.parse(localStorage.getItem('user_info') || '{}');
        const appAuth = JSON.parse(localStorage.getItem('app_auth') || '{}');
        val = Number(userInfo.em_id || userInfo.emp_id || appAuth.em_id || appAuth.emp_id || 0);
      } catch (e) { }
    }
    return val;
  }, []);

  const myRights = React.useMemo(() => {
    // Check localStorage first (populated immediately on login)
    try {
      const storedRightsStr = localStorage.getItem('user_rights');
      if (storedRightsStr !== null) {
        const parsed = JSON.parse(storedRightsStr);
        if (Array.isArray(parsed)) {
          return parsed.filter(r => (!empId || Number(r.em_id) === empId || String(r.em_id) === String(empId)) && Number(r.status) === 1);
        }
      }
    } catch (e) { }

    // Fall back to React Query fetched rightsList
    if (!empId || !Array.isArray(rightsList)) return [];
    return rightsList.filter(r => (Number(r.em_id) === empId || String(r.em_id) === String(empId)) && Number(r.status) === 1);
  }, [rightsList, empId]);

  const isMenuAllowed = React.useCallback((menuKey) => {
    // If user has no menu rights assigned, return false (show NO menus)
    if (!myRights || myRights.length === 0) {
      return false;
    }

    const checkSingleKey = (key) => {
      const matchers = MENU_NAME_MATCHERS[key] || [key.toLowerCase()];
      return myRights.some(r => {
        const rName = (r.menu_name || r.menu_description || '').toLowerCase().trim();
        return matchers.some(m => rName.includes(m) || m.includes(rName));
      });
    };

    if (menuKey === MENU_KEYS.STANDARDIZED_SCALES) {
      if (checkSingleKey(MENU_KEYS.STANDARDIZED_SCALES)) return true;
      const scaleKeys = [
        MENU_KEYS.LEST, MENU_KEYS.TDSC, MENU_KEYS.DENVER_II,
        MENU_KEYS.MCHAT_R, MENU_KEYS.VSMS, MENU_KEYS.TABC
      ];
      return scaleKeys.some(sk => checkSingleKey(sk));
    }

    return checkSingleKey(menuKey);
  }, [myRights]);

  // Derive activeMenu directly from current URL location
  const activeMenu = PATH_TO_MENU[location.pathname] || initialMenu;
  const [scalesExpanded, setScalesExpanded] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);
  const [popoverOpen, setPopoverOpen] = useState(false);

  // Auto navigate if current active page is restricted for this employee
  React.useEffect(() => {
    if (!rightsLoading && myRights && myRights.length > 0) {
      if (!isMenuAllowed(activeMenu)) {
        const allKeys = Object.values(MENU_KEYS);
        const firstAllowed = allKeys.find(k => isMenuAllowed(k));
        if (firstAllowed && MENU_TO_PATH[firstAllowed]) {
          navigate(MENU_TO_PATH[firstAllowed], { replace: true });
        }
      }
    }
  }, [activeMenu, myRights, rightsLoading, isMenuAllowed, navigate]);

  const setActiveMenu = (key) => {
    const targetPath = MENU_TO_PATH[key];
    if (targetPath && targetPath !== location.pathname) {
      navigate(targetPath);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('app_auth');
    localStorage.removeItem('user_info');
    localStorage.removeItem('user_rights');
    sessionStorage.clear();
    navigate('/');
    window.location.href = '/';
  };

  const getPageTitle = () => {
    switch (activeMenu) {
      case MENU_KEYS.DOCTOR_VIEW: return 'Doctor View';
      case MENU_KEYS.THERAPIST_VIEW: return 'Therapist View';
      case MENU_KEYS.CALL_TOKEN: return 'Call Token Management Console';
      case MENU_KEYS.TOKEN_TV: return 'Token TV Display';
      case MENU_KEYS.ASSESSMENT_FORM: return 'Clinical Assessment Form';
      case MENU_KEYS.DEV_ASSESSMENT: return 'Developmental Assessment Form';
      case MENU_KEYS.ASSESSMENT_FOLLOW_UP: return 'Developmental Assessment Follow-Up Form';
      case MENU_KEYS.OVERALL_SUMMARY: return 'Therapy Overall Assessment Summary';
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

  const renderActivePage = () => {
    if (!rightsLoading && myRights && myRights.length === 0) {
      return (
        <Sheet variant="outlined" sx={{ p: 4, textAlign: 'center', borderRadius: 'md', my: 4 }}>
          <Typography level="h4" color="warning" sx={{ mb: 1, fontWeight: 700 }}>
            No Menu Rights Assigned
          </Typography>
          <Typography level="body-md" color="neutral">
            Your user account does not have access rights to any CDC modules. Please contact an administrator to request access.
          </Typography>
        </Sheet>
      );
    }

    switch (activeMenu) {
      case MENU_KEYS.DOCTOR_VIEW:
        return <DoctorViewPage />;
      case MENU_KEYS.THERAPIST_VIEW:
        return <TherapistViewPage />;
      case MENU_KEYS.CALL_TOKEN:
        return <CallTokenPage setActiveMenu={setActiveMenu} />;
      case MENU_KEYS.TOKEN_TV:
        return <TokenTvDisplayPage />;
      case MENU_KEYS.ASSESSMENT_FORM:
        return <AssessmentFormViewPage />;
      case MENU_KEYS.DEV_ASSESSMENT:
        return <DevAssessmentPage />;
      case MENU_KEYS.ASSESSMENT_FOLLOW_UP:
        return <AssessmentFollowUpPage />;
      case MENU_KEYS.OVERALL_SUMMARY:
        return <TherapyOverallSummaryView />;
      case MENU_KEYS.STANDARDIZED_SCALES:
        return <StandardizedScalesPage onSelectScale={setActiveMenu} />;
      case MENU_KEYS.DENVER_II:
        return <DenverIIPage />;
      case MENU_KEYS.LEST:
        return <LestPage />;
      case MENU_KEYS.TDSC:
        return <TdscPage />;
      case MENU_KEYS.MCHAT_R:
        return <MChatRPage />;
      case MENU_KEYS.VSMS:
        return <VsmsPage />;
      case MENU_KEYS.TABC:
        return <TabcPage />;
      case MENU_KEYS.GROWTH_CHARTS:
        return <GrowthChartsPage />;
      case MENU_KEYS.SETTINGS:
        return <SettingsPage />;
      default:
        return <DoctorViewPage />;
    }
  };

  const { mode, setMode, systemMode } = useColorScheme();
  const currentMode = mode === 'system' ? systemMode : mode;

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
        <SidebarNavigationContent
          activeMenu={activeMenu}
          setActiveMenu={setActiveMenu}
          scalesExpanded={scalesExpanded}
          setScalesExpanded={setScalesExpanded}
          sidebarCollapsed={sidebarCollapsed}
          setSidebarCollapsed={setSidebarCollapsed}
          isMenuAllowed={isMenuAllowed}
        />
      </Sheet>

      {/* Mobile Drawer Navigation (Phones < 600px) */}
      <Drawer
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        sx={{ display: { xs: 'block', sm: 'none' } }}
      >
        <Box sx={{ width: 270, height: '100%' }}>
          <SidebarNavigationContent
            activeMenu={activeMenu}
            setActiveMenu={setActiveMenu}
            scalesExpanded={scalesExpanded}
            setScalesExpanded={setScalesExpanded}
            sidebarCollapsed={false}
            setSidebarCollapsed={setSidebarCollapsed}
            onCloseMobileDrawer={() => setMobileOpen(false)}
            isMenuAllowed={isMenuAllowed}
          />
        </Box>
      </Drawer>

      {/* Main Content Area */}
      <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', height: '100vh', minWidth: 0, overflow: 'hidden' }}>
        {/* Top Header Bar (Sticky) */}
        <Sheet
          sx={{
            position: 'sticky',
            top: 0,
            zIndex: 1100,
            px: { xs: 2, md: 3 },
            py: 1.5,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.surface',
            boxShadow: 'xs'
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box>
              <Typography level="body-xs" color="neutral" sx={{ display: { xs: 'none', sm: 'block' } }}>
                CDC Dashboard / {activeMenu.includes('mchat') || activeMenu.includes('vsms') || activeMenu.includes('tabc') || activeMenu.includes('tdsc') || activeMenu.includes('denver') ? 'Standardized Scales' : 'Views'}
              </Typography>
              <Typography level="title-lg" sx={{ fontWeight: 800, color: 'text.primary', fontSize: { xs: '1rem', sm: '1.2rem', md: '1.35rem' } }}>
                {getPageTitle()}
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            {/* Dark Mode / White Mode Toggle Button */}
            <Tooltip title={currentMode === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'} placement="bottom">
              <IconButton
                variant="soft"
                color={currentMode === 'dark' ? 'warning' : 'neutral'}
                onClick={() => setMode(currentMode === 'dark' ? 'light' : 'dark')}
                size="sm"
                sx={{ borderRadius: 'md' }}
              >
                {currentMode === 'dark' ? <LightMode /> : <DarkMode />}
              </IconButton>
            </Tooltip>

            {/* User Icon & Logout Dropdown Menu */}
            <Dropdown>
              <MenuButton
                slots={{ root: IconButton }}
                slotProps={{
                  root: {
                    variant: 'soft',
                    color: 'primary',
                    size: 'sm',
                    sx: { borderRadius: 'md' }
                  }
                }}
              >
                <Person />
              </MenuButton>

              <Menu placement="bottom-end" size="sm" sx={{ zIndex: 1200, minWidth: 160 }}>
                <MenuItem onClick={handleLogout} color="danger">
                  <ListItemDecorator>
                    <Logout fontSize="small" />
                  </ListItemDecorator>
                  Logout
                </MenuItem>
              </Menu>
            </Dropdown>
          </Box>
        </Sheet>

        {/* Side Menu Popover Card Overlay */}
        <SideMenuPopover
          open={popoverOpen}
          onClose={() => setPopoverOpen(false)}
          activeMenu={activeMenu}
          setActiveMenu={setActiveMenu}
          isMenuAllowed={isMenuAllowed}
        />

        {/* Dynamic Scrollable Page Container */}
        <Box sx={{ p: { xs: 1.5, sm: 2.5, md: 3, lg: 4 }, flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
          {renderActivePage()}
        </Box>
      </Box>
    </Box>
  );
}

// Wrapper exporting Root SidebarMenus with CDC Context Provider
export default function SidebarMenus({ initialMenu = MENU_KEYS.DOCTOR_VIEW }) {
  return (
    <CDCProvider>
      <SidebarMenusLayout initialMenu={initialMenu} />
    </CDCProvider>
  );
}
