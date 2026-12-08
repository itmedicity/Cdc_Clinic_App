import React from 'react';
import {
  Sheet, Box, Typography, IconButton, Tooltip,
  Dropdown, Menu, MenuButton, MenuItem, ListItemDecorator
} from '@mui/joy';
import {
  Menu as MenuIcon, Home as HomeIcon, Settings as SettingsIcon,
  DarkMode, LightMode, Person, Logout
} from '@mui/icons-material';
import { useColorScheme } from '@mui/joy/styles';
import { useNavigate } from 'react-router-dom';

export default function ClinicalEMRHeader({
  activeMenu = '',
  getPageTitle,
}) {
  const navigate = useNavigate();
  const { mode, setMode, systemMode } = useColorScheme();
  const currentMode = mode === 'system' ? systemMode : mode;

  const handleLogout = () => {
    localStorage.removeItem('app_auth');
    localStorage.removeItem('user_info');
    sessionStorage.clear();
    if (navigate) navigate('/');
    window.location.href = '/';
  };


  const isScale = activeMenu.includes('mchat') ||
    activeMenu.includes('vsms') ||
    activeMenu.includes('tabc') ||
    activeMenu.includes('tdsc') ||
    activeMenu.includes('denver') ||
    activeMenu.includes('lest') ||
    activeMenu.includes('standardized');

  return (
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
            CDC Dashboard / {isScale ? 'Standardized Scales' : 'Main Views'}
          </Typography>
          <Typography level="title-lg" sx={{ fontWeight: 800, color: 'text.primary' }}>
            {getPageTitle ? getPageTitle() : 'Clinical EMR'}
          </Typography>
        </Box>
      </Box>

      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
        {/* Dark Mode / Light Mode Toggle Button */}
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
  );
}
