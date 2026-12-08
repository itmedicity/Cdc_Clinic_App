import React from 'react';
import { Box } from '@mui/joy';
import { MENU_KEYS } from './ClinicalEMRSidebar';

import DoctorViewPage from '../DoctorView/DoctorViewPage';
import TherapistViewPage from '../TherapistView/TherapistViewPage';
import CallTokenPage from '../CallToken/CallTokenPage';
import TokenTvDisplayPage from '../TokenTvDisplay/TokenTvDisplayPage';
import PatientHistoryGrowthPage from '../PatientHistoryGrowth/PatientHistoryGrowthPage';
import AssessmentFormViewPage from '../AssessmentForm/AssessmentFormPage';
import DevAssessmentPage from '../DevAssessmentForm/DevAssessmentFormPage';
import StandardizedScalesPage from '../StandardizedScales/StandardizedScalesPage';
import DenverIIPage from '../StandardizedScales/DenverIIPage';
import LestPage from '../StandardizedScales/LestPage';
import TdscPage from '../StandardizedScales/TdscPage';
import MChatRPage from '../StandardizedScales/MChatRPage';
import VsmsPage from '../StandardizedScales/VsmsPage';
import TabcPage from '../StandardizedScales/TabcPage';
import GrowthChartsPage from '../MenusView/GrowthChartsPage';
import SettingsPage from '../Settings/SettingsPage';

export default function ClinicalEMRContent({ activeMenu, setActiveMenu }) {
  const renderActivePage = () => {
    switch (activeMenu) {
      case MENU_KEYS.DOCTOR_VIEW:
        return <DoctorViewPage />;
      case MENU_KEYS.THERAPIST_VIEW:
        return <TherapistViewPage />;
      case MENU_KEYS.CALL_TOKEN:
        return <CallTokenPage setActiveMenu={setActiveMenu} />;
      case MENU_KEYS.TOKEN_TV:
        return <TokenTvDisplayPage />;
      case MENU_KEYS.PATIENT_HISTORY_GROWTH:
        return <PatientHistoryGrowthPage />;
      case MENU_KEYS.ASSESSMENT_FORM:
        return <AssessmentFormViewPage />;
      case MENU_KEYS.DEV_ASSESSMENT:
        return <DevAssessmentPage />;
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

  return (
    <Box sx={{ p: { xs: 2, sm: 3, md: 4 }, flex: 1, overflowY: 'auto' }}>
      {renderActivePage()}
    </Box>
  );
}
