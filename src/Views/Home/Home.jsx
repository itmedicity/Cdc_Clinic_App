import { Box } from '@mui/joy';
import React from 'react';
import SidebarMenus from '../CDC/MenusView/SidebarMenus';

const Home = () => {
  return (
    <Box>
      <SidebarMenus initialMenu="doctor_view" />
    </Box>
  );
};

export default Home;