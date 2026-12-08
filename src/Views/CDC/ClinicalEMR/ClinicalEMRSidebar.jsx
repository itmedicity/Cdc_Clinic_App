import React, { useMemo, useCallback } from 'react';
import {
  Box, Typography, List, ListItem, ListItemButton,
  ListItemDecorator, ListItemContent, Divider, Avatar, Chip, Tooltip
} from '@mui/joy';
import { BrandLogoIcon } from '../../../components/SideMenuPopover';
import {
  MedicalServices, Psychology, Tv, Assignment, AccessibilityNew,
  ShowChart, FactCheck, ExpandMore, ExpandLess,
  LocalHospital, Person, Settings, Campaign, PersonSearch
} from '@mui/icons-material';
import { useTherapyUserRights } from '../../../commonApi/commonApi';
import { EmpauthId } from '../../Constant/Constant';

export const MENU_KEYS = {
  DOCTOR_VIEW: 'doctor_view',
  THERAPIST_VIEW: 'therapist_view',
  CALL_TOKEN: 'call_token',
  TOKEN_TV: 'token_tv',
  PATIENT_HISTORY_GROWTH: 'patient_history_growth',
  ASSESSMENT_FORM: 'assessment_form',
  DEV_ASSESSMENT: 'dev_assessment',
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

const MENU_NAME_MATCHERS = {
  [MENU_KEYS.DOCTOR_VIEW]: ['doctor view', 'doctor_view', 'doctor'],
  [MENU_KEYS.THERAPIST_VIEW]: ['therapist view', 'therapist_view', 'therapist'],
  [MENU_KEYS.CALL_TOKEN]: ['call token', 'call_token', 'call token console'],
  [MENU_KEYS.TOKEN_TV]: ['token tv display', 'token tv', 'token_tv', 'tv display'],
  [MENU_KEYS.PATIENT_HISTORY_GROWTH]: ['patient history', 'growth profile', 'history & growth'],
  [MENU_KEYS.ASSESSMENT_FORM]: ['assessment form', 'assessment_form', 'clinical assessment'],
  [MENU_KEYS.DEV_ASSESSMENT]: ['dev assessment form', 'dev assessment', 'dev_assessment', 'developmental assessment'],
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

export default function ClinicalEMRSidebar({
  activeMenu,
  setActiveMenu,
  scalesExpanded,
  setScalesExpanded,
  onCloseMobileDrawer,
  sidebarCollapsed,
  setSidebarCollapsed
}) {
  // Fetch therapy user rights list for menu filtering
  const { data: rightsList = [], isLoading: rightsLoading } = useTherapyUserRights();

  // Retrieve current logged in employee ID
  const empId = useMemo(() => {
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

  const myRights = useMemo(() => {
    try {
      const storedRightsStr = localStorage.getItem('user_rights');
      if (storedRightsStr !== null) {
        const parsed = JSON.parse(storedRightsStr);
        if (Array.isArray(parsed)) {
          return parsed.filter(r => (!empId || Number(r.em_id) === empId || String(r.em_id) === String(empId)) && Number(r.status) === 1);
        }
      }
    } catch (e) { }

    if (!empId || !Array.isArray(rightsList)) return [];
    return rightsList.filter(r => (Number(r.em_id) === empId || String(r.em_id) === String(empId)) && Number(r.status) === 1);
  }, [rightsList, empId]);

  const isMenuAllowed = useCallback((menuKey) => {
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
  }, [myRights, rightsLoading]);

  const handleSelect = (key) => {
    setActiveMenu(key);
    if (onCloseMobileDrawer) onCloseMobileDrawer();
  };

  const handleScalesParentClick = () => {
    handleSelect(MENU_KEYS.STANDARDIZED_SCALES);
    if (setScalesExpanded) {
      setScalesExpanded(true);
    }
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

          {/* SECTION 1: Main Dashboards */}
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

                {/* Doctor View */}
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

                {/* Therapist View */}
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

                {/* Call Token */}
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

                {/* Token TV Display */}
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

          {/* SECTION 2: Clinical Assessment */}
          {(isMenuAllowed(MENU_KEYS.ASSESSMENT_FORM) ||
            isMenuAllowed(MENU_KEYS.DEV_ASSESSMENT) ||
            isMenuAllowed(MENU_KEYS.PATIENT_HISTORY_GROWTH)) && (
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

                {/* Patient History & Growth Profile */}
                {isMenuAllowed(MENU_KEYS.PATIENT_HISTORY_GROWTH) && (
                  <ListItem>
                    <ListItemButton
                      selected={activeMenu === MENU_KEYS.PATIENT_HISTORY_GROWTH}
                      onClick={() => handleSelect(MENU_KEYS.PATIENT_HISTORY_GROWTH)}
                      sx={{
                        borderRadius: 'md',
                        fontWeight: 650,
                        justifyContent: sidebarCollapsed ? 'center' : 'flex-start',
                        px: sidebarCollapsed ? 1 : 1.5
                      }}
                    >
                      <ListItemDecorator sx={{ minWidth: sidebarCollapsed ? 0 : 32, mr: sidebarCollapsed ? 0 : 1, justifyContent: 'center' }}>
                        <PersonSearch color={activeMenu === MENU_KEYS.PATIENT_HISTORY_GROWTH ? 'primary' : 'inherit'} />
                      </ListItemDecorator>
                      {!sidebarCollapsed && <ListItemContent>Patient History & Growth</ListItemContent>}
                    </ListItemButton>
                  </ListItem>
                )}
              </>
            )}

          {/* SECTION 3: Standardized Scales */}
          {isMenuAllowed(MENU_KEYS.STANDARDIZED_SCALES) && (
            <>
              <Divider sx={{ my: 1 }} />
              <ListItem>
                <ListItemButton
                  selected={activeMenu === MENU_KEYS.STANDARDIZED_SCALES}
                  onClick={handleScalesParentClick}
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

              {/* Standardized Scales Submenu */}
              {scalesExpanded && (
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
                    '&::-webkit-scrollbar': {
                      width: '4px'
                    },
                    '&::-webkit-scrollbar-thumb': {
                      bgcolor: 'rgba(0, 0, 0, 0.2)',
                      borderRadius: '4px'
                    }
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
                      {!sidebarCollapsed && <ListItemContent>LEST</ListItemContent>}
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
                      {!sidebarCollapsed && <ListItemContent>TDSC</ListItemContent>}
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
                      {!sidebarCollapsed && <ListItemContent>Denver II</ListItemContent>}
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
                      {!sidebarCollapsed && <ListItemContent>M-CHAT-R</ListItemContent>}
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
                      {!sidebarCollapsed && <ListItemContent>VSMS</ListItemContent>}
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
                      {!sidebarCollapsed && <ListItemContent>TABC</ListItemContent>}
                    </ListItemButton>
                  )}
                </Box>
              )}
            </>
          )}

          {/* SECTION 4: Growth Charts */}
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

          {/* SECTION 5: Settings & Masters */}
          {isMenuAllowed(MENU_KEYS.SETTINGS) && (
            <>
              <Divider sx={{ my: 1 }} />

              {!sidebarCollapsed && (
                <Typography level="body-xs" sx={{ fontWeight: 800, px: 1, py: 0.5, letterSpacing: '0.5px', textTransform: 'uppercase', color: 'text.tertiary' }}>
                  System & Config
                </Typography>
              )}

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
