import React, { createContext, useContext, useState, useEffect } from 'react';
import { succesNofity, errorNofity, infoNofity } from '../Constant/Constant';
import { saveDenverAssessmentApi, fetchDenverAssessmentsByDate, saveMChatAssessmentApi, saveVsmsAssessmentApi, fetchVsmsAssessmentsByDate, saveTabcAssessmentApi, fetchTabcAssessmentsByDate } from '../../commonApi/commonApi';

const CDCContext = createContext(null);

export const useCDC = () => {
  const context = useContext(CDCContext);
  if (!context) {
    throw new Error('useCDC must be used within a CDCProvider');
  }
  return context;
};

// Doctors list (loaded dynamically from Oracle HIS / DB)
const mockDoctors = [];

// Initial Patients (Loaded dynamically from DB)
const initialPatients = [];

// Initial therapy room status
const initialRooms = [
  { id: 1, name: 'Therapy Room 1', patientId: null, patientName: '', tokenNo: null, doctorName: '', therapistName: '', therapyType: '', currentStatus: 'Waiting' },
  { id: 2, name: 'Therapy Room 2', patientId: null, patientName: '', tokenNo: null, doctorName: '', therapistName: '', therapyType: '', currentStatus: 'Waiting' },
  { id: 3, name: 'Therapy Room 3', patientId: null, patientName: '', tokenNo: null, doctorName: '', therapistName: '', therapyType: '', currentStatus: 'Waiting' },
  { id: 4, name: 'Therapy Room 4', patientId: null, patientName: '', tokenNo: null, doctorName: '', therapistName: '', therapyType: '', currentStatus: 'Waiting' },
  { id: 5, name: 'Therapy Room 5', patientId: null, patientName: '', tokenNo: null, doctorName: '', therapistName: '', therapyType: '', currentStatus: 'Waiting' }
];

export const CDCProvider = ({ children }) => {
  const [patients, setPatients] = useState(initialPatients);
  const [rooms, setRooms] = useState(initialRooms);
  const [currentView, setCurrentView] = useState('doctor');
  const [selectedDoctorId, setSelectedDoctorId] = useState(1);
  const [selectedPatientId, setSelectedPatientId] = useState(null);
  const [selectedHistoryDate, setSelectedHistoryDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [lastCalledAnnouncement, setLastCalledAnnouncement] = useState('');
  const [submittedAssessments, setSubmittedAssessments] = useState([]);
  const [submittedDevAssessments, setSubmittedDevAssessments] = useState([]);
  const [submittedDenverAssessments, setSubmittedDenverAssessments] = useState([]);
  const [submittedTdscAssessments, setSubmittedTdscAssessments] = useState([]);
  const [submittedLestAssessments, setSubmittedLestAssessments] = useState([]);
  const [submittedMChatAssessments, setSubmittedMChatAssessments] = useState([]);
  const [submittedVsmsAssessments, setSubmittedVsmsAssessments] = useState([]);
  const [submittedTabcAssessments, setSubmittedTabcAssessments] = useState([]);
  const [submittedFollowUpAssessments, setSubmittedFollowUpAssessments] = useState([]);
  const [formSection, setFormSection] = useState(0);

  // Fetch saved Denver II assessments from backend on initial mount
  useEffect(() => {
    fetchDenverAssessmentsByDate()
      .then(data => {
        if (data && Array.isArray(data)) {
          setSubmittedDenverAssessments(data);
        }
      })
      .catch(err => {
        console.warn("Failed to load Denver II assessments from server:", err?.message);
      });

    fetchVsmsAssessmentsByDate()
      .then(data => {
        if (data && Array.isArray(data)) {
          setSubmittedVsmsAssessments(data);
        }
      })
      .catch(err => {
        console.warn("Failed to load VSMS assessments from server:", err?.message);
      });
  }, []);
  const [activeSessionPatientId, setActiveSessionPatientId] = useState(null);



  // Text-To-Speech announcement
  const speakAnnouncement = (tokenNo, roomName) => {
    const text = `Token Number ${tokenNo}, please proceed to ${roomName}.`;
    setLastCalledAnnouncement(text);

    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.85;
      utterance.pitch = 1.0;
      // Find a female/professional english voice if possible
      const voices = window.speechSynthesis.getVoices();
      const defaultVoice = voices.find(v => v.lang.includes('en-US') || v.lang.includes('en-GB') || v.lang.includes('en'));
      if (defaultVoice) utterance.voice = defaultVoice;

      window.speechSynthesis.speak(utterance);
    } else {
      console.warn("Speech synthesis not supported in this browser.");
    }
  };

  // Doctor Action: Assign Therapy details
  const assignTherapy = (patientId, details) => {
    setPatients(prev => prev.map(p => {
      if (p.id === patientId) {
        const therapyTypes = details.therapyTypes || details.therapies || [];
        const existingAllocations = p.therapyAllocations || {};
        const newAllocations = {};
        therapyTypes.forEach(t => {
          newAllocations[t] = existingAllocations[t] || { therapist: '', room: '' };
        });

        return {
          ...p,
          therapyRequired: true,
          therapyStatus: 'Waiting', // Moves to Waiting in queue
          assignedTherapies: therapyTypes,
          doctorNotes: details.notes || details.remarks || '',
          therapyAllocations: newAllocations
        };
      }
      return p;
    }));
    succesNofity("Therapy program saved successfully!");
  };

  // Doctor Action: Set Therapy Required = False
  const setTherapyNotRequired = (patientId) => {
    setPatients(prev => prev.map(p => {
      if (p.id === patientId) {
        return {
          ...p,
          therapyRequired: false,
          therapyStatus: 'None',
          assignedTherapies: [],
          assignedTherapist: '',
          assignedRoom: '',
          doctorNotes: '',
          therapyAllocations: {},
          sessionSummary: null
        };
      }
      return p;
    }));
    infoNofity("Therapy set as Not Required for this patient.");
  };

  // Therapist Action: Update Therapist & Room Allocation for a specific therapy
  const updateTherapyAllocation = (patientId, therapyName, therapist, room) => {
    setPatients(prev => prev.map(p => {
      if (p.id === patientId) {
        const updatedAllocations = {
          ...(p.therapyAllocations || {}),
          [therapyName]: {
            therapist: therapist !== undefined ? therapist : (p.therapyAllocations?.[therapyName]?.therapist || ''),
            room: room !== undefined ? room : (p.therapyAllocations?.[therapyName]?.room || '')
          }
        };

        const firstTherapy = p.assignedTherapies?.[0];
        const summaryTherapist = firstTherapy ? updatedAllocations[firstTherapy]?.therapist : '';
        const summaryRoom = firstTherapy ? updatedAllocations[firstTherapy]?.room : '';

        return {
          ...p,
          therapyAllocations: updatedAllocations,
          assignedTherapist: summaryTherapist || p.assignedTherapist || '',
          assignedRoom: summaryRoom || p.assignedRoom || ''
        };
      }
      return p;
    }));
  };

  const updatePatientTherapistRoom = (patientId, therapist, room) => {
    setPatients(prev => prev.map(p => {
      if (p.id === patientId) {
        return {
          ...p,
          assignedTherapist: therapist !== undefined ? therapist : p.assignedTherapist,
          assignedRoom: room !== undefined ? room : p.assignedRoom
        };
      }
      return p;
    }));
  };

  // Therapist Action: Start Therapy
  const startTherapy = (patientId, allocations, singleTherapist, singleRoom) => {
    setPatients(prev => prev.map(p => {
      if (p.id === patientId) {
        const finalAllocations = allocations || p.therapyAllocations || {};
        const firstTherapy = p.assignedTherapies?.[0];
        const summaryTherapist = singleTherapist || (firstTherapy ? finalAllocations[firstTherapy]?.therapist : p.assignedTherapist);
        const summaryRoom = singleRoom || (firstTherapy ? finalAllocations[firstTherapy]?.room : p.assignedRoom);

        return {
          ...p,
          therapyStatus: 'Ongoing',
          therapyAllocations: finalAllocations,
          assignedTherapist: summaryTherapist || '',
          assignedRoom: summaryRoom || ''
        };
      }
      return p;
    }));
    setActiveSessionPatientId(patientId);
    setFormSection(0);
    setCurrentView('forms');
    succesNofity("Therapy session started. Redirecting to Assessment Form.");
  };

  // Therapist Action: Pause Therapy
  const pauseTherapy = (patientId) => {
    setPatients(prev => prev.map(p => {
      if (p.id === patientId) {
        return { ...p, therapyStatus: 'Pending' };
      }
      return p;
    }));
    setActiveSessionPatientId(null);
    infoNofity("Therapy session paused.");
  };

  // Therapist Action: Complete Therapy and Save Summary
  const completeTherapy = (patientId, sessionSummary, options = {}) => {
    let completedPatientToken = null;
    let completedRoomName = '';

    setPatients(prev => {
      const updated = prev.map(p => {
        if (p.id === patientId) {
          completedPatientToken = p.tokenNo;
          completedRoomName = p.assignedRoom;
          return {
            ...p,
            therapyStatus: 'Completed',
            visitStatus: 'Completed',
            sessionSummary: sessionSummary
          };
        }
        return p;
      });

      // Implement Automatic Token Calling
      // Look for the next patient who is waiting (status 'Waiting')
      setTimeout(() => {
        const targetDate = selectedHistoryDate || new Date().toISOString().split('T')[0];
        const waitingPatients = updated.filter(p =>
          p.date === targetDate &&
          p.therapyStatus === 'Waiting' &&
          p.id !== patientId
        );

        if (waitingPatients.length > 0) {
          // Pull the first waiting patient from the queue
          const nextPatient = waitingPatients.reduce((prev, curr) => (prev.tokenNo < curr.tokenNo ? prev : curr));

          // Reassign or keep their room, and transition them to 'Ongoing' or 'Waiting' active calling
          speakAnnouncement(nextPatient.tokenNo, nextPatient.assignedRoom);
          infoNofity(`Calling Token ${nextPatient.tokenNo} to ${nextPatient.assignedRoom}`);
        } else {
          infoNofity("Therapy session completed. No more patients in the waiting queue.");
        }
      }, 1000);

      return updated;
    });

    setActiveSessionPatientId(null);
    setCurrentView('therapist');
    if (!options?.silent) {
      succesNofity("Therapy session summary saved successfully.");
    }
  };

  // Save new assessment form submission
  const saveAssessmentForm = (formData, options = {}) => {
    setSubmittedAssessments(prev => [
      {
        id: 'asm_' + Date.now(),
        submittedAt: new Date().toISOString(),
        ...formData
      },
      ...prev
    ]);
    if (!options?.silent) {
      succesNofity("Assessment Form saved successfully!");
    }
  };

  return (
    <CDCContext.Provider
      value={{
        doctors: mockDoctors,
        patients,
        rooms,
        currentView,
        setCurrentView,
        selectedDoctorId,
        setSelectedDoctorId,
        selectedPatientId,
        setSelectedPatientId,
        selectedHistoryDate,
        setSelectedHistoryDate,
        lastCalledAnnouncement,
        assignTherapy,
        assignTherapyToPatient: assignTherapy,
        setTherapyNotRequired,
        updateTherapyAllocation,
        updatePatientTherapistRoom,
        startTherapy,
        pauseTherapy,
        completeTherapy,
        speakAnnouncement,
        submittedAssessments,
        saveAssessmentForm,
        submittedDevAssessments,
        saveDevAssessmentForm: (formData) => {
          setSubmittedDevAssessments(prev => [
            {
              id: 'dva_' + Date.now(),
              submittedAt: new Date().toISOString(),
              ...formData
            },
            ...prev
          ]);
          succesNofity("Developmental Assessment Form saved successfully!");
        },
        submittedDenverAssessments,
        saveDenverForm: async (formData) => {
          try {
            const res = await saveDenverAssessmentApi(formData);
            if (res && (res.success === 1 || res.status === 1)) {
              const savedItem = {
                id: (res.data && res.data.denver_id) ? res.data.denver_id : ('denver_' + Date.now()),
                submittedAt: new Date().toISOString(),
                ...formData
              };
              setSubmittedDenverAssessments(prev => [savedItem, ...prev]);
              succesNofity("Denver II Assessment Form saved to database successfully!");
              fetchDenverAssessmentsByDate()
                .then(data => { if (data && Array.isArray(data)) setSubmittedDenverAssessments(data); })
                .catch(() => { });
              return res;
            } else {
              errorNofity(res?.message || "Failed to save Denver II Assessment Form to database.");
              return res;
            }
          } catch (err) {
            console.error("Error saving Denver II form to API:", err);
            errorNofity(err.response?.data?.message || err.message || "Failed to save Denver II Assessment Form.");
            throw err;
          }
        },
        submittedTdscAssessments,
        saveTdscForm: (formData) => {
          setSubmittedTdscAssessments(prev => [
            {
              id: 'tdsc_' + Date.now(),
              submittedAt: new Date().toISOString(),
              ...formData
            },
            ...prev
          ]);
        },
        submittedLestAssessments,
        saveLestForm: (formData) => {
          setSubmittedLestAssessments(prev => [
            {
              id: 'lest_' + Date.now(),
              submittedAt: new Date().toISOString(),
              ...formData
            },
            ...prev
          ]);
        },
        submittedMChatAssessments,
        saveMChatForm: async (formData) => {
          try {
            const res = await saveMChatAssessmentApi(formData);
            if (res && (res.success === 1 || res.status === 1)) {
              setSubmittedMChatAssessments(prev => [
                {
                  id: 'mchat_' + Date.now(),
                  submittedAt: new Date().toISOString(),
                  ...formData
                },
                ...prev
              ]);
              succesNofity("M-CHAT-R Screening Chart saved successfully!");
              return res;
            } else {
              errorNofity(res?.message || "Failed to save M-CHAT-R Screening Chart.");
              return res;
            }
          } catch (err) {
            console.error("Error calling saveMChatAssessmentApi:", err?.message);
            errorNofity(err.response?.data?.message || err.message || "Error saving M-CHAT-R Screening Chart.");
            throw err;
          }
        },
        submittedVsmsAssessments,
        saveVsmsForm: async (formData) => {
          try {
            const res = await saveVsmsAssessmentApi(formData);
            if (res && (res.success === 1 || res.status === 1)) {
              setSubmittedVsmsAssessments(prev => [
                {
                  id: 'vsms_' + Date.now(),
                  submittedAt: new Date().toISOString(),
                  ...formData
                },
                ...prev
              ]);
              succesNofity("VSMS Record Sheet saved successfully!");
              return res;
            } else {
              errorNofity(res?.message || "Failed to save VSMS Record Sheet.");
              return res;
            }
          } catch (err) {
            console.error("Error calling saveVsmsAssessmentApi:", err?.message);
            errorNofity(err.response?.data?.message || err.message || "Error saving VSMS Record Sheet.");
            throw err;
          }
        },
        submittedTabcAssessments,
        saveTabcForm: async (formData) => {
          try {
            const res = await saveTabcAssessmentApi(formData);
            if (res && (res.success === 1 || res.status === 1)) {
              setSubmittedTabcAssessments(prev => [
                {
                  id: 'tabc_' + Date.now(),
                  submittedAt: new Date().toISOString(),
                  ...formData
                },
                ...prev
              ]);
              succesNofity(`TABC Assessment for ${formData.name || 'Patient'} Updated to Ellider!`);
              return res;
            } else {
              errorNofity(res?.message || "Failed to save TABC Assessment.");
              return res;
            }
          } catch (err) {
            console.error("Error calling saveTabcAssessmentApi:", err?.message);
            errorNofity(err.response?.data?.message || err.message || "Error saving TABC Assessment.");
            throw err;
          }
        },
        submittedFollowUpAssessments,
        saveFollowUpForm: (formData) => {
          setSubmittedFollowUpAssessments(prev => {
            const existingIdx = prev.findIndex(item => item.mrdNo === formData.mrdNo || (item.patientId && item.patientId === formData.patientId));
            if (existingIdx >= 0) {
              const updated = [...prev];
              updated[existingIdx] = {
                ...updated[existingIdx],
                ...formData,
                updatedAt: new Date().toISOString()
              };
              return updated;
            } else {
              return [
                {
                  id: 'daf_' + Date.now(),
                  submittedAt: new Date().toISOString(),
                  ...formData
                },
                ...prev
              ];
            }
          });
        },
        formSection,
        setFormSection,
        activeSessionPatientId,
        setActiveSessionPatientId
      }}
    >
      {children}
    </CDCContext.Provider>
  );
};
