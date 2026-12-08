import React, { useState } from 'react';
import { useColorScheme } from '@mui/joy/styles';
import {
  Box, Sheet, Typography, Grid, Button
} from '@mui/joy';
import {
  ArrowBack, LocalHospital, Person, MeetingRoom, VpnKey, AssignmentInd, Group, DragIndicator, HelpOutline, AccountTree
} from '@mui/icons-material';
import TherapyMaster from './TherapyMaster';
import TherapistMaster from './TherapistMaster';
import TherapyRoomMaster from './TherapyRoomMaster';
import UserRightsMaster from './UserRightsMaster';
import DoctorMappingMaster from './DoctorMappingMaster';
import UserMappingMaster from './UserMappingMaster';
import QuestionModuleMaster from './QuestionModuleMaster';
import QuestionSubmoduleMaster from './QuestionSubmoduleMaster';
import QuestionMaster from './QuestionMaster';

export default function MasterManagementPage() {
  const [selectedMaster, setSelectedMaster] = useState(null);
  const { mode, setMode } = useColorScheme();
  const isDark = mode === 'dark';

  // Master Configuration Groups
  const masterGroups = [
    {
      title: 'Clinical & Therapy Masters',
      items: [
        { key: 'therapy_master', name: 'Therapy Master', active: true, icon: <LocalHospital fontSize="small" /> },
        { key: 'therapist_master', name: 'Therapist Master', active: true, icon: <Person fontSize="small" /> },
        { key: 'therapy_room_master', name: 'Therapy Room Master', active: true, icon: <MeetingRoom fontSize="small" /> },
      ]
    },
    {
      title: 'Assessment & Question Masters',
      items: [
        { key: 'question_module_master', name: 'Question Module Master', active: true, icon: <DragIndicator fontSize="small" /> },
        { key: 'question_submodule_master', name: 'Question Submodule Master', active: true, icon: <AccountTree fontSize="small" /> },
        { key: 'question_master', name: 'Question Master', active: true, icon: <HelpOutline fontSize="small" /> },
      ]
    },
    {
      title: 'User Masters',
      items: [
        { key: 'user_rights_master', name: 'User Rights Master', active: true, icon: <VpnKey fontSize="small" /> },
        { key: 'doctor_mapping_master', name: 'Doctor Mapping Master', active: true, icon: <AssignmentInd fontSize="small" /> },
        { key: 'user_mapping_master', name: 'User Mapping Master', active: true, icon: <Group fontSize="small" /> },
      ]
    }
  ];

  const handleSelectMaster = (key) => {
    setSelectedMaster(key);
  };

  const toggleThemeMode = () => {
    setMode(isDark ? 'light' : 'dark');
  };

  const renderActiveMasterView = () => {
    switch (selectedMaster) {
      case 'therapy_master':
        return <TherapyMaster onClose={() => setSelectedMaster(null)} />;
      case 'therapist_master':
        return <TherapistMaster onClose={() => setSelectedMaster(null)} />;
      case 'therapy_room_master':
        return <TherapyRoomMaster onClose={() => setSelectedMaster(null)} />;
      case 'question_module_master':
        return <QuestionModuleMaster onClose={() => setSelectedMaster(null)} />;
      case 'question_submodule_master':
        return <QuestionSubmoduleMaster onClose={() => setSelectedMaster(null)} />;
      case 'question_master':
        return <QuestionMaster onClose={() => setSelectedMaster(null)} />;
      case 'user_rights_master':
        return <UserRightsMaster onClose={() => setSelectedMaster(null)} />;
      case 'doctor_mapping_master':
        return <DoctorMappingMaster onClose={() => setSelectedMaster(null)} />;
      case 'user_mapping_master':
        return <UserMappingMaster onClose={() => setSelectedMaster(null)} />;
      default:
        return <TherapyMaster onClose={() => setSelectedMaster(null)} />;
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>

      {/* Main Container */}
      {!selectedMaster ? (
        <Box>
          {/* Top Header Bar */}
          <Box
            sx={{
              bgcolor: isDark ? '#1E293B' : '#3B4A5A',
              px: 2.5,
              py: 1.2,
              borderRadius: '6px 6px 0 0',
              display: 'flex',
              alignItems: 'center',
              justify: 'space-between',
              color: '#FFFFFF',
              boxShadow: 'xs'
            }}
          >
            <Typography level="title-md" sx={{ color: '#FFFFFF', fontWeight: 700, letterSpacing: '0.3px', fontSize: '16px' }}>
              CDC Master
            </Typography>


          </Box>

          <Sheet
            variant="outlined"
            sx={{
              borderRadius: '0 0 6px 6px',
              bgcolor: isDark ? 'background.surface' : '#FFFFFF',
              p: 2,
              borderColor: isDark ? 'neutral.outlinedBorder' : '#CBD5E1',
              boxShadow: 'sm'
            }}
          >
            <Grid container spacing={3}>
              {masterGroups.map((group, groupIdx) => (
                <Grid key={groupIdx} xs={12} sm={6} md={4}>
                  <Typography
                    level="title-sm"
                    sx={{
                      fontWeight: 700,
                      color: isDark ? 'text.primary' : '#334155',
                      mb: 1.5,
                      pb: 0.5,
                      borderBottom: isDark ? '2px solid #0284C7' : '2px solid #3B4A5A',
                      fontSize: '14px'
                    }}
                  >
                    {group.title}
                  </Typography>

                  <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                    {group.items.map((item) => (
                      <Box
                        key={item.key}
                        onClick={() => handleSelectMaster(item.key)}
                        sx={{
                          py: 1.1,
                          px: 1.5,
                          borderBottom: isDark ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid #E2E8F0',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justify: 'space-between',
                          transition: 'all 0.15s ease-in-out',
                          color: isDark ? 'text.primary' : (item.active ? '#1E293B' : '#475569'),
                          bgcolor: 'transparent',
                          '&:hover': {
                            bgcolor: isDark ? 'background.level2' : '#F8FAFC',
                            color: '#0284C7',
                            pl: 2
                          }
                        }}
                      >
                        <Typography level="body-sm" sx={{ color: 'inherit', fontWeight: item.active ? 600 : 400, fontSize: '13.5px' }}>
                          {item.name}
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                </Grid>
              ))}
            </Grid>
          </Sheet>
        </Box>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {/* Top Bar with Mode Toggle & Back to Master List button */}
          <Box sx={{ display: 'flex', justifyContent: "flex-end", alignItems: 'center', pb: 0.5 }}>
            <Button
              size="sm"
              variant="outlined"
              color="neutral"
              startDecorator={<ArrowBack />}
              onClick={() => setSelectedMaster(null)}
              sx={{ fontWeight: 600 }}
            >
              Back to Master List
            </Button>
          </Box>

          {/* Active Split Master View */}
          {renderActiveMasterView()}
        </Box>
      )}
    </Box>
  );
}
