import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { axioslogin, axiosellider } from '../Axios/axios';
import { formatAssignedPatient } from '../Views/CDC/utils/patientUtils';

// 1. Query hook for Therapy Types Master
export const useTherapyTypes = () => {
  return useQuery({
    queryKey: ['therapyTypes'],
    queryFn: async () => {
      const response = await axioslogin.get('/therapytype');
      if (response.data && response.data.success === 1) {
        return response.data.data || [];
      }
      return [];
    }
  });
};

// 2. Query hook for Therapist Master List
export const useTherapists = () => {
  return useQuery({
    queryKey: ['therapists'],
    queryFn: async () => {
      const response = await axioslogin.get('/therapistmaster');
      if (response.data && response.data.success === 1) {
        return response.data.data || [];
      }
      return [];
    }
  });
};

// 3. Query hook for Therapy Rooms Master List
export const useTherapyRooms = () => {
  return useQuery({
    queryKey: ['therapyRooms'],
    queryFn: async () => {
      const response = await axioslogin.get('/therapyroom');
      if (response.data && response.data.success === 1) {
        return response.data.data || [];
      }
      return [];
    }
  });
};

// 4. Query hook for Therapy User Rights Master List
export const useTherapyUserRights = () => {
  return useQuery({
    queryKey: ['therapyUserRights'],
    queryFn: async () => {
      const response = await axioslogin.get('/therapyuserrights');
      if (response.data && response.data.success === 1) {
        return response.data.data || [];
      }
      return [];
    }
  });
};

// 5. Query hook for Therapy Doctor Mapping Master List
export const useTherapyDoctorMappings = () => {
  return useQuery({
    queryKey: ['therapyDoctorMappings'],
    queryFn: async () => {
      const response = await axioslogin.get('/therapydoctormapping');
      if (response.data && response.data.success === 1) {
        return response.data.data || [];
      }
      return [];
    }
  });
};

// 6. Query hook for Therapy User Mapping Master List
export const useTherapyUserMappings = () => {
  return useQuery({
    queryKey: ['therapyUserMappings'],
    queryFn: async () => {
      const response = await axioslogin.get('/therapyusermapping');
      if (response.data && response.data.success === 1) {
        return response.data.data || [];
      }
      return [];
    }
  });
};

// 7. Query hook for CDC Sub-module Menu Master List (sub_module_slno = 32)
export const useCdcMenuMaster = () => {
  return useQuery({
    queryKey: ['cdcMenuMaster'],
    queryFn: async () => {
      const response = await axioslogin.get('/therapyuserrights/cdc/menu');
      if (response.data && response.data.success === 1) {
        return response.data.data || [];
      }
      return [];
    }
  });
};

// 8. Query hook for Doctor Employees List
export const useDoctorEmployees = () => {
  return useQuery({
    queryKey: ['doctorEmployeeList'],
    queryFn: async () => {
      const response = await axioslogin.get('/therapydoctormapping/employee/list');

      if (response.data && response.data.success === 1) {
        return response.data.data || [];
      }
      return [];
    }
  });
};

// 9. Query hook for Therapy Patients List
export const useTherapyPatients = () => {
  return useQuery({
    queryKey: ['therapyPatients'],
    queryFn: async () => {
      const response = await axioslogin.get('/therapypatient/patients');
      if (response.data && response.data.success === 1) {
        return response.data.data || [];
      }
      return [];
    }
  });
};

// 10. Query hook for Therapy Visits List
export const useTherapyVisits = () => {
  return useQuery({
    queryKey: ['therapyVisits'],
    queryFn: async () => {
      const response = await axioslogin.get('/therapypatient/visits');
      if (response.data && response.data.success === 1) {
        return response.data.data || [];
      }
      return [];
    }
  });
};

// 11. Query hook for Therapy Visit Details List
export const useTherapyVisitDetails = () => {
  return useQuery({
    queryKey: ['therapyVisitDetails'],
    queryFn: async () => {
      const response = await axioslogin.get('/therapypatient/visitdetails');
      if (response.data && response.data.success === 1) {
        return response.data.data || [];
      }
      return [];
    }
  });
};

// 12. Query hook for Therapy Assignments List
export const useTherapyAssignments = () => {
  return useQuery({
    queryKey: ['therapyAssignments'],
    queryFn: async () => {
      const response = await axioslogin.get('/therapypatient/assignments');
      if (response.data && response.data.success === 1) {
        return response.data.data || [];
      }
      return [];
    }
  });
};

// 13. Query hook for Therapy Room Live Status (Token TV Display)
export const useTherapyRoomLiveStatus = () => {
  return useQuery({
    queryKey: ['therapyRoomLiveStatus'],
    queryFn: async () => {
      const response = await axioslogin.get('/therapypatient/livestatus');
      if (response.data && response.data.success === 1) {
        return response.data.data || [];
      }
      return [];
    },
    refetchInterval: 3000 // Poll every 3 seconds for real-time TV updates
  });
};

// Helper function to fetch Employee Details by Employee Number (em_no)
export const fetchEmployeeByNo = async (emNo) => {
  if (!emNo || !String(emNo).trim()) return null;
  const response = await axioslogin.get(`/therapistmaster/empdetails/${String(emNo).trim()}`);
  if (response.data && response.data.success === 1 && response.data.data) {
    return response.data.data;
  }
  return null;
};

// API helper function to save Clinical Assessment
export const saveClinicalAssessmentApi = async (formData) => {
  const response = await axioslogin.post('/therapypatient/clinical-assessment', formData);
  return response.data;
};

// API helper function to fetch Clinical Assessments by Date (joined across all 5 tables)
export const fetchClinicalAssessmentsByDate = async (fromDate, toDate) => {
  const params = {};
  if (fromDate) params.fromDate = fromDate;
  if (toDate) params.toDate = toDate;
  const response = await axioslogin.get('/therapypatient/clinical-assessment/by-date', { params });
  if (response.data && response.data.success === 1) {
    return response.data.data || [];
  }
  return [];
};

// Query hook for Clinical Assessments filtered by Date
export const useClinicalAssessmentsByDate = (fromDate, toDate) => {
  return useQuery({
    queryKey: ['clinicalAssessmentsByDate', fromDate, toDate],
    queryFn: () => fetchClinicalAssessmentsByDate(fromDate, toDate)
  });
};

// API helper function to save Developmental Assessment
export const saveDevAssessmentApi = async (formData) => {
  const response = await axioslogin.post('/therapypatient/dev-assessment', formData);
  return response.data;
};

// API helper function to fetch Developmental Assessments by Date (joined across all 6 tables)
export const fetchDevAssessmentsByDate = async (fromDate, toDate) => {
  const params = {};
  if (fromDate) params.fromDate = fromDate;
  if (toDate) params.toDate = toDate;
  const response = await axioslogin.get('/therapypatient/dev-assessment/by-date', { params });
  if (response.data && response.data.success === 1) {
    return response.data.data || [];
  }
  return [];
};

// Query hook for Developmental Assessments filtered by Date
export const useDevAssessmentsByDate = (fromDate, toDate) => {
  return useQuery({
    queryKey: ['devAssessmentsByDate', fromDate, toDate],
    queryFn: () => fetchDevAssessmentsByDate(fromDate, toDate)
  });
};

// API helper function to save LEST Assessment
export const saveLestAssessmentApi = async (formData) => {
  const response = await axioslogin.post('/therapypatient/lest-assessment', formData);
  return response.data;
};

// API helper function to fetch LEST Assessments by Date
export const fetchLestAssessmentsByDate = async (fromDate, toDate) => {
  const params = {};
  if (fromDate) params.fromDate = fromDate;
  if (toDate) params.toDate = toDate;
  const response = await axioslogin.get('/therapypatient/lest-assessment/by-date', { params });
  if (response.data && response.data.success === 1) {
    return response.data.data || [];
  }
  return [];
};

// Query hook for LEST Assessments filtered by Date
export const useLestAssessmentsByDate = (fromDate, toDate) => {
  return useQuery({
    queryKey: ['lestAssessmentsByDate', fromDate, toDate],
    queryFn: () => fetchLestAssessmentsByDate(fromDate, toDate)
  });
};

// API helper function to save TDSC Assessment
export const saveTdscAssessmentApi = async (formData) => {
  const response = await axioslogin.post('/therapypatient/tdsc-assessment', formData);
  return response.data;
};

// API helper function to fetch TDSC Assessments by Date
export const fetchTdscAssessmentsByDate = async (fromDate, toDate) => {
  const params = {};
  if (fromDate) params.fromDate = fromDate;
  if (toDate) params.toDate = toDate;
  const response = await axioslogin.get('/therapypatient/tdsc-assessment/by-date', { params });
  if (response.data && response.data.success === 1) {
    return response.data.data || [];
  }
  return [];
};

// Query hook for TDSC Assessments filtered by Date
export const useTdscAssessmentsByDate = (fromDate, toDate) => {
  return useQuery({
    queryKey: ['tdscAssessmentsByDate', fromDate, toDate],
    queryFn: () => fetchTdscAssessmentsByDate(fromDate, toDate)
  });
};

// API helper function to save Denver II Assessment
export const saveDenverAssessmentApi = async (formData) => {
  const response = await axioslogin.post('/therapypatient/denver-assessment', formData);
  return response.data;
};

// API helper function to fetch Denver II Assessments by Date
export const fetchDenverAssessmentsByDate = async (fromDate, toDate) => {
  const params = {};
  if (fromDate) params.fromDate = fromDate;
  if (toDate) params.toDate = toDate;
  const response = await axioslogin.get('/therapypatient/denver-assessment/by-date', { params });
  if (response.data && response.data.success === 1) {
    return response.data.data || [];
  }
  return [];
};

// Query hook for Denver II Assessments filtered by Date
export const useDenverAssessmentsByDate = (fromDate, toDate) => {
  return useQuery({
    queryKey: ['denverAssessmentsByDate', fromDate, toDate],
    queryFn: () => fetchDenverAssessmentsByDate(fromDate, toDate)
  });
};

// API helper function to save M-CHAT Assessment
export const saveMChatAssessmentApi = async (formData) => {
  const response = await axioslogin.post('/therapypatient/mchat-assessment', formData);
  return response.data;
};

// API helper function to fetch M-CHAT Assessments by Date
export const fetchMChatAssessmentsByDate = async (fromDate, toDate) => {
  const params = {};
  if (fromDate) params.fromDate = fromDate;
  if (toDate) params.toDate = toDate;
  const response = await axioslogin.get('/therapypatient/mchat-assessment/by-date', { params });
  if (response.data && response.data.success === 1) {
    return response.data.data || [];
  }
  return [];
};

// Query hook for M-CHAT Assessments filtered by Date
export const useMChatAssessmentsByDate = (fromDate, toDate) => {
  return useQuery({
    queryKey: ['mchatAssessmentsByDate', fromDate, toDate],
    queryFn: () => fetchMChatAssessmentsByDate(fromDate, toDate)
  });
};

// API helper function to save VSMS Assessment
export const saveVsmsAssessmentApi = async (formData) => {
  const response = await axioslogin.post('/therapypatient/vsms-assessment', formData);
  return response.data;
};

// API helper function to fetch VSMS Assessments by Date
export const fetchVsmsAssessmentsByDate = async (fromDate, toDate) => {
  const params = {};
  if (fromDate) params.fromDate = fromDate;
  if (toDate) params.toDate = toDate;
  const response = await axioslogin.get('/therapypatient/vsms-assessment/by-date', { params });
  if (response.data && response.data.success === 1) {
    return response.data.data || [];
  }
  return [];
};

// Query hook for VSMS Assessments filtered by Date
export const useVsmsAssessmentsByDate = (fromDate, toDate) => {
  return useQuery({
    queryKey: ['vsmsAssessmentsByDate', fromDate, toDate],
    queryFn: () => fetchVsmsAssessmentsByDate(fromDate, toDate)
  });
};

// API helper function to save TABC Assessment
export const saveTabcAssessmentApi = async (formData) => {
  const response = await axioslogin.post('/therapypatient/tabc-assessment', formData);
  return response.data;
};

// API helper function to fetch TABC Assessments by Date
export const fetchTabcAssessmentsByDate = async (fromDate, toDate) => {
  const params = {};
  if (fromDate) params.fromDate = fromDate;
  if (toDate) params.toDate = toDate;
  const response = await axioslogin.get('/therapypatient/tabc-assessment/by-date', { params });
  if (response.data && response.data.success === 1) {
    return response.data.data || [];
  }
  return [];
};

// Query hook for TABC Assessments filtered by Date
export const useTabcAssessmentsByDate = (fromDate, toDate) => {
  return useQuery({
    queryKey: ['tabcAssessmentsByDate', fromDate, toDate],
    queryFn: () => fetchTabcAssessmentsByDate(fromDate, toDate)
  });
};

// API helper function to save Growth Record
export const saveGrowthRecordApi = async (formData) => {
  const response = await axioslogin.post('/therapypatient/growth-record', formData);
  return response.data;
};

// API helper function to fetch Growth Records by Patient
export const fetchGrowthRecordsByPatientApi = async (ptNo) => {
  if (!ptNo) return [];
  const response = await axioslogin.get('/therapypatient/growth-record/by-patient', {
    params: { pt_no: ptNo }
  });
  if (response.data && response.data.success === 1) {
    return response.data.data || [];
  }
  return [];
};

// Query hook for Growth Records by Patient
export const useGrowthRecordsByPatient = (ptNo) => {
  return useQuery({
    queryKey: ['growthRecordsByPatient', ptNo],
    queryFn: () => fetchGrowthRecordsByPatientApi(ptNo),
    enabled: !!ptNo
  });
};

// API helper function to delete Growth Record
export const deleteGrowthRecordApi = async (growthId) => {
  const response = await axioslogin.delete(`/therapypatient/growth-record/${growthId}`);
  return response.data;
};

// API helper function to save Parent Vitals to therapy_visits table
export const saveParentVitalsApi = async (formData) => {
  const response = await axioslogin.post('/therapypatient/parent-vitals', formData);
  return response.data;
};

// API helper function to fetch Parent Vitals by Patient
export const fetchParentVitalsByPatientApi = async (ptNo) => {
  if (!ptNo) return null;
  const response = await axioslogin.get('/therapypatient/parent-vitals/by-patient', {
    params: { pt_no: ptNo }
  });
  if (response.data && response.data.success === 1) {
    return response.data.data || null;
  }
  return null;
};

// Query hook for Parent Vitals by Patient
export const useParentVitalsByPatient = (ptNo) => {
  return useQuery({
    queryKey: ['parentVitalsByPatient', ptNo],
    queryFn: () => fetchParentVitalsByPatientApi(ptNo),
    enabled: !!ptNo
  });
};


// API helper function to fetch Assigned Patients by Date
export const fetchAssignedPatientsByDate = async (date) => {
  const selectedDate = date || new Date().toISOString().split('T')[0];
  const response = await axioslogin.get('/therapypatient/assigned-patients/by-date', {
    params: { date: selectedDate }
  });
  if (response.data && response.data.success === 1) {
    return response.data.data || [];
  }
  return [];
};

// Query hook for Assigned Patients filtered by Date
export const useAssignedPatientsByDate = (date) => {
  const selectedDate = date || new Date().toISOString().split('T')[0];
  return useQuery({
    queryKey: ['assignedPatientsByDate', selectedDate],
    queryFn: () => fetchAssignedPatientsByDate(selectedDate),
    enabled: !!selectedDate
  });
};

// Reusable Query hook for Assigned Patients with automatically normalized demographic data
export const useAssignedPatientsFormatted = (date) => {
  const selectedDate = date || new Date().toISOString().split('T')[0];
  const query = useAssignedPatientsByDate(selectedDate);
  const assignedPatients = (query.data || []).map(formatAssignedPatient).filter(Boolean);
  return {
    ...query,
    assignedPatients,
    rawAssignedPatients: query.data || []
  };
};

// 14. Query hook for Question Module Master List
export const useQuestionModules = () => {
  return useQuery({
    queryKey: ['questionModules'],
    queryFn: async () => {
      const response = await axioslogin.get('/therapyquestionmodule');
      if (response.data && response.data.success === 1) {
        return response.data.data || [];
      }
      return [];
    }
  });
};

// 15. Query hook for Question Submodule Master List (optional module filter)
export const useQuestionSubmodules = (modSlno) => {
  return useQuery({
    queryKey: ['questionSubmodules', modSlno],
    queryFn: async () => {
      const url = modSlno ? `/therapyquestionsubmodule/module/${modSlno}` : '/therapyquestionsubmodule';
      const response = await axioslogin.get(url);
      if (response.data && response.data.success === 1) {
        return response.data.data || [];
      }
      return [];
    }
  });
};

// 16. Query hook for Question Master List (optional submodule filter)
export const useQuestionMasters = (submodSlno) => {
  return useQuery({
    queryKey: ['questionMasters', submodSlno],
    queryFn: async () => {
      const url = submodSlno ? `/therapyquestion/submodule/${submodSlno}` : '/therapyquestion';
      const response = await axioslogin.get(url);
      if (response.data && response.data.success === 1) {
        return response.data.data || [];
      }
      return [];
    }
  });
};

// 17. Query hook for Question Master List filtered by Module Name
export const useQuestionsByModuleName = (moduleName) => {
  return useQuery({
    queryKey: ['questionsByModuleName', moduleName],
    queryFn: async () => {
      if (!moduleName) return [];
      const response = await axioslogin.get(`/therapyquestion/modulename/${encodeURIComponent(moduleName)}`);
      if (response.data && response.data.success === 1) {
        return response.data.data || [];
      }
      return [];
    },
    enabled: !!moduleName
  });
};

// 18. Query hook for Ellider / Oracle HIS Doctors List
export const useOracleDoctors = () => {
  return useQuery({
    queryKey: ['oracleDoctors'],
    queryFn: async () => {
      const response = await axiosellider.get('/admission/getCDCDoctors');
      if (response.data && (response.data.success === 1 || response.data.status === 1 || response.data.data)) {
        return Array.isArray(response.data.data)
          ? response.data.data
          : Array.isArray(response.data.result)
            ? response.data.result
            : Array.isArray(response.data)
              ? response.data
              : [];
      }
      return [];
    },
    staleTime: 5 * 60 * 1000
  });
};


// ============================================================================
// DEVELOPMENT ASSESSMENT FOLLOW-UP FORM API & REACT QUERY HOOKS
// ============================================================================

// API helper function to save/insert Development Assessment Follow-Up Form (Main + 3 Detail Tables)
export const saveDevFollowUpApi = async (formData) => {
  const response = await axioslogin.post('/therapydevfollowup', formData);
  return response.data;
};

// API helper function to update existing Development Assessment Follow-Up Form
export const updateDevFollowUpApi = async (followupId, formData) => {
  const response = await axioslogin.put(`/therapydevfollowup/${followupId}`, formData);
  return response.data;
};

// API helper function to fetch Follow-Up Form by Patient MRD Number (pt_no)
export const fetchDevFollowUpByPtNoApi = async (ptNo) => {
  if (!ptNo) return [];
  const response = await axioslogin.get('/therapydevfollowup/by-patient', {
    params: { pt_no: ptNo }
  });
  if (response.data && (response.data.success === 1 || response.data.status === 1)) {
    return response.data.data || [];
  }
  return [];
};

// API helper function to fetch all Follow-Up Assessment History
export const fetchDevFollowUpHistoryApi = async () => {
  const response = await axioslogin.get('/therapydevfollowup/history');
  if (response.data && (response.data.success === 1 || response.data.status === 1)) {
    return response.data.data || [];
  }
  return [];
};

// Query hook for fetching Follow-Up Assessment Records by Patient MRD No (pt_no)
export const useDevFollowUpByPtNo = (ptNo) => {
  return useQuery({
    queryKey: ['devFollowUpByPtNo', ptNo],
    queryFn: () => fetchDevFollowUpByPtNoApi(ptNo),
    enabled: !!ptNo
  });
};

// Query hook for fetching all Follow-Up Assessment History
export const useDevFollowUpHistory = () => {
  return useQuery({
    queryKey: ['devFollowUpHistory'],
    queryFn: () => fetchDevFollowUpHistoryApi(),
    staleTime: 60 * 1000
  });
};


// ============================================================================
// THERAPY OVERALL SUMMARY API & REACT QUERY HOOKS (therapy_overall_summary)
// ============================================================================

// API helper function to save / insert or upsert Therapy Overall Summary
export const saveOverallSummaryApi = async (data) => {
  const response = await axioslogin.post('/therapyoverallsummary', data);
  return response.data;
};

// API helper function to update Therapy Overall Summary by summary_slno
export const updateOverallSummaryApi = async (summarySlno, data) => {
  const response = await axioslogin.put(`/therapyoverallsummary/${summarySlno}`, data);
  return response.data;
};

// API helper function to fetch Therapy Overall Summaries by Patient MRD Number (pt_no)
export const fetchOverallSummaryByPatientApi = async (ptNo) => {
  if (!ptNo) return [];
  const response = await axioslogin.get('/therapyoverallsummary/by-patient', {
    params: { pt_no: ptNo }
  });
  if (response.data && (response.data.success === 1 || response.data.status === 1)) {
    return response.data.data || [];
  }
  return [];
};

// API helper function to delete Therapy Overall Summary by summary_slno
export const deleteOverallSummaryApi = async (summarySlno) => {
  const response = await axioslogin.delete(`/therapyoverallsummary/${summarySlno}`);
  return response.data;
};

// API helper function to fetch ALL Therapy Overall Summaries
export const fetchAllOverallSummariesApi = async () => {
  const response = await axioslogin.get('/therapyoverallsummary');
  if (response.data && (response.data.success === 1 || response.data.status === 1)) {
    return response.data.data || [];
  }
  return [];
};

// Query hook for fetching Therapy Overall Summaries by Patient MRD Number (pt_no)
export const useOverallSummaryByPatient = (ptNo) => {
  return useQuery({
    queryKey: ['overallSummaryByPatient', ptNo],
    queryFn: () => fetchOverallSummaryByPatientApi(ptNo),
    enabled: !!ptNo
  });
};

// Query hook for fetching ALL Therapy Overall Summaries
export const useAllOverallSummaries = () => {
  return useQuery({
    queryKey: ['allOverallSummaries'],
    queryFn: () => fetchAllOverallSummariesApi(),
    staleTime: 15 * 1000
  });
};







