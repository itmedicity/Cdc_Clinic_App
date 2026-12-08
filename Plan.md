# CDC Project - Implementation Plan & Progress Log

**Date**: 2026-08-13  
**Module**: CDC Master Management (Therapy Master, Therapist Master, Therapy Room Master, User Rights, Doctor Mapping, User Mapping)  
**Backend API**: Meliora_API (`/api/therapytype`, `/api/therapistmaster`, `/api/therapyroom`)

---

## 1. Database Schema Updates (`new_schema_table.sql`)

Created and verified MySQL table definitions for CDC Masters and Security/Mapping tables:

1. **`therapy_types`**:
   - `therapy_type_id` (INT AUTO_INCREMENT PRIMARY KEY)
   - `therapy_name` (VARCHAR(150) UNIQUE NOT NULL)
   - `description` (VARCHAR(255))
   - `is_active` (TINYINT(1) DEFAULT 1)
   - Audit fields: `created_by`, `created_date`, `edited_by`, `edited_date`

2. **`therapist_master`**:
   - `therapist_master_id` (INT AUTO_INCREMENT PRIMARY KEY)
   - `em_dept_id` (INT NOT NULL, FK to `co_department_mast`)
   - `em_dept_sec` (INT NOT NULL, FK to `co_deptsec_mast`)
   - `therapist_desig` (VARCHAR(45) DEFAULT NULL)
   - `em_id` (INT NOT NULL, FK to `co_employee_master`)
   - `therapist_name` (VARCHAR(150) UNIQUE NOT NULL)
   - `description` (VARCHAR(255))
   - `is_active` (TINYINT(1) DEFAULT 1)
   - Audit fields: `created_by`, `created_date`, `edited_by`, `edited_date`

3. **`therapy_rooms`**:
   - `room_id` (INT AUTO_INCREMENT PRIMARY KEY)
   - `room_number` (INT UNIQUE NOT NULL)
   - `room_name` (VARCHAR(100) NOT NULL)
   - `room_status` (INT NOT NULL - 1 for Active, 0 for Inactive)
   - Audit fields: `created_by`, `created_date`, `edited_by`, `edited_date`

4. **`user_rights`** [NEW]:
   - `user_slno` (INT AUTO_INCREMENT PRIMARY KEY)
   - `em_id` (INT NOT NULL)
   - `menuslno` (INT NOT NULL)
   - `status` (TINYINT(1) DEFAULT 1)
   - `created_usr`, `created_date`, `edited_usr`, `edited_date`

5. **`doctor_mapping`** [NEW]:
   - `doc_map_slno` (INT AUTO_INCREMENT PRIMARY KEY)
   - `em_id` (INT NOT NULL)
   - `doc_id` (INT NOT NULL)
   - `status` (TINYINT(1) DEFAULT 1)
   - `created_by`, `created_date`, `edited_by`, `edited_date`

6. **`user_mapping`** [NEW]:
   - `us_map_slno` (INT AUTO_INCREMENT PRIMARY KEY)
   - `doc_map_slno` (INT NOT NULL, FK to `doctor_mapping`)
   - `emp_id` (INT NOT NULL)
   - `status` (TINYINT(1) DEFAULT 1)
   - `created_by`, `created_date`, `edited_by`, `edited_date`

---

## 2. Backend API Architecture (`Meliora_API`)

Built CRUD routes, controllers, services, and Joi validation schemas:

- **Validation Schema (`validation_schema.js`)**:
  - `validateTherapyType`: Validates therapy type payload (`therapy_type_id` allows null/empty string for creation).
  - `validateTherapistMaster`: Validates therapist master payload including optional `therapist_desig` and allowing null `therapist_master_id`.
  - `validateTherapyRoom`: Validates therapy room payload including numeric `room_number` and `room_status` (allowing null `room_id`).

- **Therapy Type API (`api/cd_therapy_type/`)**:
  - `therapy_type.service.js`: SQL queries for `createTherapyType`, `updateTherapyType`, `getTherapyTypes`, `getTherapyTypeById`, `deleteTherapyType`.
  - `therapy_type.controller.js`: Request validation and response handling (`success: 1 | 0 | 2 | 7`).
  - `therapy_type.router.js`: Registered endpoints at `/api/therapytype`.

- **Therapist Master API (`api/cd_therapist_master/`)**:
  - `therapist_master.service.js`: Includes `getEmployeeByNo` query fetching employee details joined with `co_department_mast`, `co_deptsec_mast`, and `co_designation`. Supports `therapist_desig` column.
  - `therapist_master.controller.js`: Handlers for CRUD operations and `getEmployeeByNo` lookup (`GET /api/therapistmaster/empdetails/:em_no`).
  - `therapist_master.router.js`: Registered endpoints at `/api/therapistmaster`.

- **Therapy Room API (`api/cd_therapy_room/`)**:
  - `therapy_room.service.js`: SQL queries for `createTherapyRoom`, `updateTherapyRoom`, `getTherapyRooms`, `deleteTherapyRoom`.
  - `therapy_room.controller.js`: Handlers for room management.
  - `therapy_room.router.js`: Registered endpoints at `/api/therapyroom`.

- **Route Registration (`app.js`)**:
  - Registered `/api/therapytype`, `/api/therapistmaster`, `/api/therapyroom`.

---

## 3. Centralized Queries (`src/commonApi/commonApi.js`)

Created centralized custom hooks using TanStack React Query (`@tanstack/react-query`):

- **`useTherapyTypes()`**: React Query hook for fetching therapy types.
- **`useTherapists()`**: React Query hook for fetching therapist master records.
- **`useTherapyRooms()`**: React Query hook for fetching therapy room records.
- **`fetchEmployeeByNo(emNo)`**: Helper function for looking up employee details by `em_no`.

---

## 4. Reusable Common Data Table (`src/Views/CDC/Masters/MasterTableCommon.jsx`)

Created `MasterTableCommon.jsx` component:
- Accepts `columns` configuration, `data`, `loading`, `onEdit`, and `emptyMessage`.
- Encapsulates Joy UI `<Table stripe hoverRow size="sm">`, column alignment, header rendering, custom cell rendering, loading state, empty state, and edit button.
- Reduces duplicate table code across master pages.

---

## 5. Frontend Master Views (`src/Views/CDC/Masters/`)

1. **`MasterManagementPage.jsx`**:
   - Master Index grid displaying CDC Masters (Therapy Master, Therapist Master, Therapy Room Master).
   - Dynamic top bar with **"← Back to Master List"** button when a master view is active.

2. **`TherapyMaster.jsx`**:
   - 2-column split layout: Left Form panel (~30%) with `Therapy Name`, `Description`, `Status` checkbox, and solid `Save`/`Update` button; Right Panel (~70%) using `MasterTableCommon`.
   - Replaced `useEffect` with `useTherapyTypes()` and automatic cache invalidation (`queryClient.invalidateQueries`).

3. **`TherapistMaster.jsx`**:
   - Features top Employee Search input with integrated `<Search />` icon inside `endDecorator`.
   - Horizontal Form Row displaying auto-filled read-only fields: `Emp No`, `Employee / Therapist Name` (read-only), `Designation`, `Department`, `Department Section`, `Active` checkbox, and solid `Save`/`Update` button.
   - Consumes `useTherapists()` and `fetchEmployeeByNo()`.

4. **`TherapyRoomMaster.jsx`**:
   - Form fields: `Room Number`, `Room Name`, `Status` checkbox (`1` = Active, `0` = Inactive), and solid `Save`/`Update` button.
   - Consumes `useTherapyRooms()`.







## 6. Today's Completed Tasks (2026-08-13)

### 1. Created 3 Security & Mapping Database Tables (`src/script/new_schema_table.sql`)
- [x] **User Rights Table (`therapy_user_rights`)**: Manages employee menu access rights (`user_slno`, `em_id`, `menuslno`, `status`).
- [x] **Doctor Mapping Table (`therapy_doctor_mapping`)**: Maps employee records to doctor codes (`doc_map_slno`, `em_id`, `do_code`, `status`).
- [x] **User Mapping Table (`therapy_user_mapping`)**: Maps user employees to doctor mapping entries (`usr_map_slno`, `doc_map_slno`, `map_emp_id`, `status`).

### 2. Backend APIs & Validation (`Meliora_API`)
- [x] **User Rights API (`/api/therapyuserrights`)**: Services, Controllers, Routers for Insert, Update, Fetch, Delete.
- [x] **Doctor Mapping API (`/api/therapydoctormapping`)**: Services, Controllers, Routers for Insert, Update, Fetch, Delete.
- [x] **User Mapping API (`/api/therapyusermapping`)**: Services, Controllers, Routers for Insert, Update, Fetch, Delete.
- [x] **Joi Validation Schemas**: Added `validateTherapyUserRights`, `validateTherapyDoctorMapping`, `validateTherapyUserMapping` in `validation_schema.js`.
- [x] **Route Registration**: Registered endpoints in `app.js`.

### 3. Centralized React Query Hooks (`src/commonApi/commonApi.js`)
- [x] `useTherapyUserRights()`, `useTherapyDoctorMappings()`, `useTherapyUserMappings()`.

### 4. Frontend Masters in Settings under "User Masters" (`src/Views/CDC/Masters/`)
- [x] **`UserRightsMaster.jsx`**: User Rights allocation UI form & data table. Uses `<Select>` dropdown for Employee selection (`em_id`) and `<Select>` for CDC Menu (`menuslno`).
- [x] **`DoctorMappingMaster.jsx`**: Doctor Mapping UI form & data table. Uses direct `<Input type="number">` entry for `em_id` and string/alphanumeric `<Input type="text">` for `do_code` (supports codes like `b2235`, `02356`).
- [x] **`UserMappingMaster.jsx`**: User-Doctor Mapping UI form & data table. Uses `<Select>` for Doctor Mapping and `<Select>` dropdown for Mapped User Employee selection (`map_emp_id`).
- [x] **Live Patient & Visit DB Integration**: Created backend module `cd_therapy_patient` (`patient.service.js`, `patient.controller.js`, `patient.router.js`) exposing `/api/therapypatient/patients`, `/api/therapypatient/visits`, and `/api/therapypatient/visitdetails`. Connected Doctor View (`DoctorViewPage.jsx`, `TodayPatientsList.jsx`, `PatientClinicalSummaryModal.jsx`) via `useTherapyPatients()`, `useTherapyVisits()`, and `useTherapyVisitDetails()`, removing all static dummy data.
- [x] **`MasterManagementPage.jsx`**: Added "User Masters" category group alongside "Clinical & Therapy Masters" in Settings.

---







## 7. Today's Frontend & Backend Changes Plan & Implementation Log (2026-08-14)

**Module Focus**: Call Token Management, Token TV Display, Live Room Status Tracking, Therapist Session Control, and Real-Time WebSocket Announcements.

---

### A. Backend Architecture & API Enhancements (`Meliora_API`)

1. **Therapy Patient & Session Service (`api/cd_therapy_patient/patient.service.js`)**:
   - **`assignTherapy`**: Stores doctor-prescribed therapies into `therapy_visit_details` (`em_id` & `room_id` initially null/pending) and updates `therapy_visits` status (`therapy_required = 1`, `therapy_status = 'Pending'`).
   - **`getTherapyVisitDetails`**: Queries `therapy_visit_details` with LEFT JOINs to `therapy_patient`, `therapy_visits`, `therapy_types`, `therapist_master`, `therapy_rooms`, and `therapy_assignments` to serve prescribed therapy tasks to Therapist View.
   - **`startTherapySession`**: Executes multi-table transaction upon Start button click:
     - Updates `therapy_visit_details` with selected `em_id`, `room_id`, and `therapy_status = 'In Session'`.
     - Inserts record into `therapy_assignments` (`pt_no`, `vsc_slno`, `do_code`, `therapy_type_id`, `em_id`, `room_id`, `therapy_required = 1`, `therapy_status = 'In Session'`, `doctor_notes`).
     - Inserts active session into `therapy_sessions` table (`assignment_id`, `pt_no`, `vsc_slno`, `do_code`, `em_id`, `room_id`, `session_status = 'Ongoing'`, `vsn_token`).
     - Upserts live room occupancy into `therapy_room_live_status` (`room_status = 'In Session'`).
     - Updates `therapy_visits` status (`'In Session'`).
   - **`pauseTherapySession`**: Transactional handler updating `therapy_visit_details` & `therapy_assignments` to `Pending`, setting `therapy_room_live_status` to `Vacant`, and marking `therapy_sessions` as `Paused`.
   - **`completeTherapySession`**: Transactional handler marking visit detail as `Completed`, computing elapsed session duration (`session_duration_minutes`), and resetting room status to `Vacant`.

2. **WebSocket & Socket.IO Server (`socketio/socketUltil.js`)**:
   - Integrated real-time WebSocket broadcast handler for `call-token` event across all connected client interfaces and Token TV displays.

---

### B. Centralized Frontend Hooks (`src/commonApi/commonApi.js`)

- **`useTherapyVisitDetails()`**: React Query hook retrieving prescribed therapy details from `therapy_visit_details` joined with patient demographics and master labels.
- **`useTherapyAssignments()`**: React Query hook retrieving active/pending patient therapy assignments queue.
- **`useTherapyRoomLiveStatus()`**: React Query hook retrieving 5-room live room status with automatic 3-second polling interval for real-time Token TV Display sync.

---

### C. Frontend Call Token & TV Display Module (`src/Views/CDC/`)

1. **Call Token Management Console (`src/Views/CDC/CallToken/CallTokenPage.jsx`)**:
   - **5-Room Real-Time Status & Dispatch Grid**: Displays dynamic room cards for 5 therapy rooms showing live status (`Occupied` vs `Vacant`), active token number, patient name, MRD number, therapist, quick "Call Token" buttons, and a **Pause** action button for occupied rooms.
   - **Active Assigned Patient Tokens Queue**: Lists all prescribed and active patient tokens with session status badges (`Pending`, `Waiting`, `In Session`, `Paused`).
   - **Unified "Call Token" Button Action**: Clicking **Call Token** on a `Paused` or `Pending` session automatically restarts/starts the session (updating status back to `In Session` with ZERO table insertions) and broadcasts the real-time token announcement to Token TV Displays.
   - **Exclusion of Completed Sessions**: Completed sessions (`Completed` or `Therapy Not Required`) are automatically hidden from the active calling queue and preserved strictly in Therapy History & Log.
   - **Global "CALL NEXT TOKEN" Dispatcher**: Automatically picks top active room session or next waiting queue patient and broadcasts audio event.
   - **WebSocket Integration**: Connects with `socketClient.js` to dispatch `call-token` events across the network.

2. **Token TV Display Console (`src/Views/CDC/TokenTvDisplay/TokenTvDisplayPage.jsx`)**:
   - **Real-Time Display Banner**: Full-screen TV layout displaying actively called token, patient name, room title, and room description.
   - **Voice Speech Synthesis**: Integrated browser `window.speechSynthesis` API for automated vocal announcements (e.g. *"Token Number 5, Patient John Doe, please proceed to Room 1"*).
   - **Socket Event Listener**: Listens for live `call-token` events broadcasted from the Call Token Console to trigger TV popups and audio alerts instantly.
   - **5-Room Live Grid**: Shows real-time occupancy across all 5 therapy rooms with animated live badges.

3. **Therapist View & Session Management (`src/Views/CDC/TherapistView/`)**:
   - **Prescribed Therapy Worklist**: Fetches prescribed therapies from `therapy_visit_details` via `useTherapyVisitDetails()` grouped by patient.
   - **Therapist & Room Assignment**: Displays dropdown selectors for Therapist (`em_id`) and Therapy Room (`room_id`) per prescribed therapy card.
   - **Live Room Occupancy & Smart Dropdown Locking**: The Therapy Room dropdown checks real-time occupancy (`useTherapyRoomLiveStatus()`) and displays `Vacant` vs `Occupied (Patient Name)` for each room. Rooms occupied by another active session are automatically disabled until that therapy session is completed.
   - **Session Completion & Summary Insertion (`therapy_session_summaries`)**: Clicking **Done** opens the **Complete Therapy Session** modal. Submitting the modal saves `therapist_observation`, `patient_response`, `next_visit_date`, and `remarks`, inserting a full summary record into `therapy_session_summaries` while marking `therapy_visit_details`, `therapy_assignments`, and `therapy_sessions` as `'Completed'`.
   - **Cache Invalidation**: Triggers automatic React Query refetching (`therapyVisitDetails`, `therapyAssignments`, `therapyRoomLiveStatus`, `therapyVisits`) on state transitions.

---

## 4. Assessment Question Modules, Submodules & Questions Master Implementation

**Date**: 2026-08-18  
**Module**: Question Modules (`therapy_question_module_master`), Question Submodules (`therapy_question_submodule_master`), & Questions Master (`therapy_question_master`)  
**Backend API**: `Meliora_API` (`/api/therapyquestionmodule`, `/api/therapyquestionsubmodule`, `/api/therapyquestion`)  

### A. Database Schema (`new_schema_table.sql`)
1. **`therapy_question_module_master`**:
   - `quest_mod_slno` (INT AUTO_INCREMENT PRIMARY KEY)
   - `quest_mod_name` (VARCHAR(150) NOT NULL) e.g., 'M-CHAT-R', 'VSMS', 'LEST', 'TABC', 'TDSC', 'Denver II'
   - `quest_mod_status` (TINYINT(1) DEFAULT 1)
   - Audit fields: `created_by`, `created_date`, `edited_by`, `edited_date`

2. **`therapy_question_submodule_master`** [NEW]:
   - `quest_submodslno` (INT AUTO_INCREMENT PRIMARY KEY)
   - `quest_mod_slno` (INT NOT NULL, FK to `therapy_question_module_master(quest_mod_slno)`)
   - `quest_submod_name` (VARCHAR(150) NOT NULL)
   - `quest_submod_status` (TINYINT(1) DEFAULT 1)
   - Audit fields: `created_by`, `created_date`, `edited_by`, `edited_date`

3. **`therapy_question_master`**:
   - `quest_slno` (INT AUTO_INCREMENT PRIMARY KEY)
   - `quest_submodslno` (INT NOT NULL, FK to `therapy_question_submodule_master(quest_submodslno)`)
   - `quest_desc` (TEXT NOT NULL)
   - `quest_status` (TINYINT(1) DEFAULT 1)
   - Audit fields: `created_by`, `created_date`, `edited_by`, `edited_date`

---

### B. Backend API (`Meliora_API`)
- **Joi Validation (`validation_schema.js`)**:
  - `validateTherapyQuestionModule`: Validates module name and status.
  - `validateTherapyQuestionSubmodule`: Validates module ID selection, submodule name, and status.
  - `validateTherapyQuestionMaster`: Validates submodule ID selection (`quest_submodslno`), question description, and status.

- **Question Module API (`api/cd_therapy_question_module/`)**:
  - `question_module.service.js`, `question_module.controller.js`, `question_module.router.js` at `/api/therapyquestionmodule`.

- **Question Submodule API (`api/cd_therapy_question_submodule/`)**:
  - `question_submodule.service.js`: MySQL queries for `createQuestionSubmodule`, `updateQuestionSubmodule`, `getQuestionSubmodules` (JOINed with module name), `getSubmoduleByModuleId`, `deleteQuestionSubmodule`.
  - `question_submodule.controller.js` & `question_submodule.router.js` at `/api/therapyquestionsubmodule`.

- **Question Master API (`api/cd_therapy_question/`)**:
  - `question_master.service.js`: MySQL queries for `createQuestionMaster`, `updateQuestionMaster`, `getQuestionMasters` (JOINed with submodule & module names), `getQuestionBySubmoduleId`, `deleteQuestionMaster`.
  - `question_master.controller.js` & `question_master.router.js` at `/api/therapyquestion` and `/api/therapyquestion/submodule/:submod_slno`.

- **Route Registration (`app.js`)**:
  - Mounted `/api/therapyquestionmodule`, `/api/therapyquestionsubmodule`, and `/api/therapyquestion`.

---

### C. Frontend Masters UI & Custom Hooks (`src/`)
- **Centralized Custom Query Hooks (`src/commonApi/commonApi.js`)**:
  - `useQuestionModules()`: Hook for question modules.
  - `useQuestionSubmodules(modSlno)`: Hook for question submodules (with optional module filtering).
  - `useQuestionMasters(submodSlno)`: Hook for question masters (with optional submodule filtering).

- **Question Module Master UI (`src/Views/CDC/Masters/QuestionModuleMaster.jsx`)**:
  - Form UI & master table for creating & editing assessment question modules.

- **Question Submodule Master UI (`src/Views/CDC/Masters/QuestionSubmoduleMaster.jsx`)**:
  - Form UI & master table for creating & editing question submodules under selected modules.

- **Question Master UI (`src/Views/CDC/Masters/QuestionMaster.jsx`)**:
  - Form UI & master table for creating & editing questions under selected question submodules.

- **Master Navigation (`src/Views/CDC/Masters/MasterManagementPage.jsx`)**:
  - Added section **Assessment & Question Masters** containing **Question Module Master**, **Question Submodule Master**, and **Question Master**.

---

## 5. Growth Charts & Vitals Management Module

**Date**: 2026-08-25  
**Module**: Growth Charts & Growth Vitals (`therapy_growth_records`)  
**Backend API**: `Meliora_API` (`/api/therapygrowthrecord`)  

### A. Database Schema (`new_schema_table.sql`)
1. **`therapy_growth_records`**:
   - `growth_id` (INT AUTO_INCREMENT PRIMARY KEY)
   - `assignment_id` (INT NOT NULL, FK to `therapy_assignments(assignment_id)` ON DELETE CASCADE)
   - `pt_no` (CHAR(10) DEFAULT NULL)
   - `age_in_months` (INT NOT NULL)
   - `weight_kg` (DECIMAL(5,2))
   - `height_cm` (DECIMAL(5,2))
   - `head_circumference_cm` (DECIMAL(5,2))
   - `bmi` (DECIMAL(5,2))
   - `weight_percentile`, `height_percentile`, `head_percentile` (VARCHAR(20))
   - `recorded_date` (DATE NOT NULL)
   - `recorded_by` (VARCHAR(150))
   - Audit fields: `created_date`, `created_by`, `edited_date`, `edited_by`

### B. Modular Component Architecture & Soft Pastel Theme (`src/Views/CDC/GrowthChart/`)
- **`GrowthChartsView.jsx`**: Main Growth Charts view rendering patient header info, visit vitals history table, and child SVG curve cards.
- **`GrowthChartSvgCard.jsx`**: Dynamic reusable SVG curve card component rendering Head Circumference, Height/Length, Weight, and BMI percentile curves.
- **`AddGrowthVisitModal.jsx`**: Extracted standalone modal dialog for entering new visit growth vitals (Weight, Height, Head Circumference, BMI, Percentiles).
- **Soft Pastel Color Styling**: Applied soft pastel rose/pink palette (`#FFF1F2`, `#F472B6`, `#EC4899`) for Female/Girl patients and light pastel ice blue palette (`#F0F9FF`, `#38BDF8`, `#0EA5E9`) for Male/Boy patients.

---

## 6. Doctor & Therapist Worklist Date Filtering

**Date**: 2026-08-28  
**Module**: Consultation Dashboard & Worklist Views  

### Implementations:
- **Doctor View & Consultation Dashboard (`DoctorViewPage.jsx`)**: Enforced strict current-day patient filtering (`vsd_date = todayDateStr`) for Today's Registered Patients list.
- **Therapist View & Worklist (`TherapistViewPage.jsx`)**: Enforced strict current-day filtering for therapy required patient list (`groupedPatientAssignments`).

---

## 7. Standardized Scales — Dynamic Submodule & Database-Driven Questions Integration

**Date**: 2026-09-03  
**Module**: LEST (`LestForm.jsx`) & TDSC (`TdscForm.jsx`) Standardized Scales  

### A. Database Seed Data (`new_schema_table.sql`)
1. **Module Master (`therapy_question_module_master`)**:
   - `(1, 'LEST', 1, 1)`
   - `(2, 'TDSC', 1, 1)`
2. **Submodule Master (`therapy_question_submodule_master`)**:
   - LEST Submodules:
     - `(501, 1, '0-3 Years (1 to 36 Months)', 1, 1)`
     - `(502, 1, '3-6 Years (36 to 72 Months)', 1, 1)`
   - TDSC Submodules:
     - `(601, 2, '0-3 Years (1 to 36 Months)', 1, 1)`
     - `(602, 2, '3-6 Years (36 to 72 Months)', 1, 1)`
3. **Question Master (`therapy_question_master`)**:
   - LEST 0-3 Years (Questions 31–63 mapped to `quest_submodslno = 501`).
   - LEST 3-6 Years (Questions 91–100 mapped to `quest_submodslno = 502`).
   - TDSC 0-3 Years (Questions 64–90 mapped to `quest_submodslno = 601`).
   - TDSC 3-6 Years (Questions 101–110 mapped to `quest_submodslno = 602`).

### B. Frontend Submodule Chip Filtering & Dynamic Graph Scaling
- **LEST Assessment Form (`src/Views/CDC/StandardizedScales/LestForm.jsx`)**:
  - Connected to backend API `useQuestionsByModuleName('LEST')`.
  - Dynamically extracts submodules from `dbQuestions` / `therapy_question_submodule_master`.
  - Displays interactive Submodule Chips (`0-3 Years (1 to 36 Months)` and `3-6 Years (36 to 72 Months)`).
  - Clicking a Chip filters and renders **strictly the questions under that selected submodule**.
  - Dynamic X-axis scale (0 to 36 months for 0-3 Years; 36 to 72 months for 3-6 Years).
- **TDSC Assessment Form (`src/Views/CDC/StandardizedScales/TdscForm.jsx`)**:
  - Removed dummy fallback array.
  - Connected to backend API `useQuestionsByModuleName('TDSC')`.
  - Dynamically extracts submodules from `dbQuestions` / `therapy_question_submodule_master`.
  - Displays interactive Submodule Chips (`0-3 Years (1 to 36 Months)` and `3-6 Years (36 to 72 Months)`).
  - Clicking a Chip filters and renders **strictly the questions under that selected submodule**.
  - Dynamic X-axis scale (0 to 36 months for 0-3 Years; 36 to 72 months for 3-6 Years).

---

## 8. Development Assessment Follow-Up Form (`AssessmentFollowUpPage.jsx`)

**Date**: 2026-09-11  
**Module**: CDC Assessment Follow-Up (`AssessmentFollowUpPage.jsx` & `AssessmentFollowUpPrintModal.jsx`)  

### A. Core Features & Demographic Integration
- **Patient Lookup & Auto-Population**:
  - Integrated `SelectPatientRecord` component to search and load patient demographics directly from the database / Oracle HIS sync.
  - Auto-maps patient details including `MRD No`, `Child Name`, `DOB`, `Age`, `Gender`, `EDD`, `Informant`, and `Referred By`.
- **Dynamic Date-wise Follow-up Entry**:
  - Supports date-wise longitudinal tracking of child development assessments.
  - Captures visit-by-visit parameters:
    - **Physical Growth & Age**: Visit Date, Corrected Age (Months), Weight (kg), Height/Length (cm), Head Circumference (cm).
    - **Motor Milestones**: Head Control, Sitting, Standing grades.
    - **Tone & Muscle Angles**: Adductor Angle, Heel to Ear, Popliteal Angle, Dorsiflexion, Scarf Sign.
    - **Developmental Domains**: TDSC status, Personal-Social, Fine Motor, Language, and Gross Motor outcomes.
    - **Clinical Impression & Notes**: Per-visit clinician observations and progress remarks.

### B. UI Cleanup & Refinements
- Cleaned top header UI by removing obsolete document code tags (`TMCH/CDC/DAF/013`, `04/2024_Ver01`) and unwanted dummy data controls.
- Structured page navigation with 2 main tabs:
  - **Follow-Up Assessment Form**: Interactive entry form with demographic auto-fill and visit tracking grid.
  - **Submissions History**: Searchable list of saved follow-up forms with print & review capability.

### C. State Management & Print Preview Modal
- **Context Integration**: Integrated with `CDCContext` state management via `submittedFollowUpAssessments` state array and `saveFollowUpForm` handler.
- **Print Preview Modal (`AssessmentFollowUpPrintModal.jsx`)**:
  - Provides a clean print-ready layout formatted for hospital clinical records.
  - Renders full longitudinal visit tracking tables with patient demographic headers for clinical printing.

---

## 9. CDC Growth Charts Module (`GrowthChartsView.jsx`, `GrowthChartSvgCard.jsx`, `AddGrowthVisitModal.jsx`, `GrowthChartsPdfDocument.jsx`)

**Date**: 2026-09-17  
**Module**: CDC Child Growth Charts & Anthropometric Tracking  

### A. Core Features & Demographic Integration
- **Patient Lookup & Auto-Population**:
  - Integrated `SelectPatientRecord` to search and load patient demographics directly from backend database/Oracle HIS.
  - Auto-populates `MRD No`, `Patient Name`, `Age`, `Gender`, `Head Circumference`, `Height`, and `Weight`.
  - Dynamic gender-based color themes (`BOY` -> Blue Theme, `GIRL` -> Pink Theme).
- **Date-wise Growth Visit Tracking**:
  - Add Growth Visit Modal (`AddGrowthVisitModal.jsx`) for saving datewise longitudinal visits with height, weight, head circumference, and age.
  - Backend integration with API endpoints (`fetchGrowthRecordsByPatientApi`, `saveGrowthRecordApi`, `deleteGrowthRecordApi`).

### B. Standardized Growth Curves & Calculators
- **WHO 2006 & IAP 2015 Growth Standards**:
  - **0–2 Years (Birth to 24 Months)**: WHO percentiles (3rd, 15th, 50th Median, 85th, 97th) for Head Circumference, Length/Height, Weight, and BMI.
  - **0–18 Years (WHO 2006 & IAP 2015 Combined)**: Expanded 0–18 Years growth charts with anti-collision percentile curve end-labels.
  - **5–18 Years IAP BMI Chart**: Includes adult equivalent cutoffs (Overweight 23, Obese 27).
- **Parent Heights & Mid-Parental Height (MPH) Calculator**:
  - Captures Mother's and Father's heights with persistence via `saveParentVitalsApi` and `fetchParentVitalsByPatientApi`.
  - Calculates live Mid-Parental Target Height (MPH cm), Target Centile, Projected Adult Range (±5 cm), and plots the MPH Target line & band directly on the growth charts.

### C. Multi-Layout Dashboard & Interactive Chart Tools
- **Multiple Viewing Modes**:
  - **WHO/IAP Combined Chart & MPH Calculator**: All-in-one comprehensive growth chart view.
  - **Full Width (100% Stack)**: Stacked full-width individual charts.
  - **2x2 Grid View**: Quad-grid layout displaying all 4 growth parameters simultaneously.
  - **Single Focus Chart**: Interactive switcher for single parameter focus (HC, Height, Weight, BMI).
  - **Reference Table**: Detailed percentile lookup matrix for clinical reference.
- **Interactive Graph Tools**:
  - Smooth Zoom controls (Zoom In, Zoom Out, Reset 100%).
  - Inset Tool toggle for BMI quick assessment.
  - Expanded Detailed View (Full-Screen Modal).

### D. Per-Graph Download & Print Options
- **High-Resolution PNG Download**:
  - Client-side SVG-to-Canvas export engine (`exportChartSvg`) generating 2x High-DPI PNG image files.
  - One-click **Download Graph** button on every individual growth chart card and combined chart.
- **Dedicated Single-Graph Printing**:
  - **Print Graph** option opens a clean landscape pop-up window containing only the selected graph and automatically triggers `window.print()`.
- **Full PDF Report Download**:
  - Integrated `@react-pdf/renderer` document (`GrowthChartsPdfDocument.jsx`) for generating complete clinical PDF reports.

---

## 10. CDC Therapy Overall Assessment Summary (`therapy_overall_summary`)

**Date**: 2026-09-18  
**Module**: CDC Overall Assessment Summary & Consolidated Evaluation  

### A. Database Schema (`therapy_overall_summary`)
- Added SQL DDL for `therapy_overall_summary` table in `new_schema_table.sql`:
  - `summary_slno` (INT AUTO_INCREMENT PRIMARY KEY)
  - `pt_no` (VARCHAR(50) NOT NULL)
  - `assessment_date` (DATE NOT NULL)
  - `overall_summary` (LONGTEXT DEFAULT NULL)
  - `create_date` (DATETIME DEFAULT CURRENT_TIMESTAMP)
  - `created_by` (INT DEFAULT NULL)
  - `last_edited_date` (DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP)
  - `last_edited_by` (INT DEFAULT NULL)

### B. Backend API Integration (`Meliora_API`)
- **API Service (`overall_summary.service.js`)**: SQL handlers for `createOverallSummary` (upsert for same date), `updateOverallSummary`, `getOverallSummaryByPtNo`, `getOverallSummaryById`, and `deleteOverallSummary`.
- **API Controller (`overall_summary.controller.js`)**: Handlers validating `pt_no` and returning JSON responses.
- **API Router (`overall_summary.router.js`)**: Endpoints mapped at `/api/therapyoverallsummary`.
- **App Registration (`app.js`)**: Registered `/api/therapyoverallsummary` endpoint in Express server.

### C. Centralized React Query Hooks (`commonApi.js`)
- Added `saveOverallSummaryApi`, `updateOverallSummaryApi`, `fetchOverallSummaryByPatientApi`, `deleteOverallSummaryApi`, and `useOverallSummaryByPatient(ptNo)`.

### D. Frontend View & Aggregator (`TherapyOverallSummaryView.jsx`)
- **Patient Record & Date Lookup**: Integrated `SelectPatientRecord` to search patients by name / MRD.
- **Auto-Compile Summary Engine**: Automatically compiles comprehensive reports from:
  1. Initial Assessment Form
  2. Developmental Assessment Form (DQ Score & Domain Status)
  3. LEST (Language Evaluation Scale Trivandrum)
  4. TDSC (Trivandrum Developmental Screening Chart)
  5. Denver II Screening
  6. M-CHAT-R/F Autism Risk Classification
  7. VSMS (Vineland Social Maturity Scale - SQ & Social Age)
  8. TABC (Trivandrum Autism Behavior Checklist)
  9. Growth Charts (Head Circumference, Height, Weight, WHO 2006 & IAP 2015 Combined, Mid-Parental Target Height)
- **Rich Editor & History List**: Supports manual editing, quick clinical template inserts, history loading, deletion, and clean landscape printing.
- **Navigation Registration (`SidebarMenus.jsx`, `App.js`)**: Registered `/overall-summary` route under Clinical Assessment menu.

---

## 11. Architecture Refactoring: Reusable Utilities & Deduplication

**Date**: 2026-10-15  
**Module**: Codebase Optimization, DRY Architecture & Reusable CDC Utilities  

### A. Patient Normalization & Demographic Extraction (`src/Views/CDC/utils/patientUtils.js`)
- Extracted redundant patient demographic extraction, date parsing, gender normalization, and age calculation repeated across 8+ clinical assessment views.
- Added utilities:
  - `getTodayDateStr()`: Standardized ISO date helper (`YYYY-MM-DD`).
  - `formatDateToISO(rawDate)`: Safe multi-type date parser.
  - `normalizeGender(rawSex)`: Robust mapping for `'M' | 'F' | '1' | '2' | 'Male' | 'Female'`.
  - `calculateAgeInMonths(years, months)` & `formatAgeDisplay(years, months)`.
  - `extractPatientDemographics(target)`: Single source of truth returning `{ patientId, ptNo, mrdNo, name, dob, gender, ageYears, ageMonths, totalAgeMonths, ageDisplay, informant, assignmentId, doctorName, ... }`.
  - `formatAssignedPatient(pt)`: Standardizes assigned patient objects for selection dropdowns.

### B. Centralized React Query Hook for Assigned Patients (`src/commonApi/commonApi.js`)
- Added `useAssignedPatientsFormatted(date)` hook wrapping `useAssignedPatientsByDate`.
- Replaced ~25 lines of duplicate `rawAssignedPatients.map(...)` logic across `LestForm.jsx`, `TdscForm.jsx`, `DenverIIForm.jsx`, `MChatForm.jsx`, `TabcForm.jsx`, `VsmsForm.jsx`, and `GrowthChartsView.jsx`.

### C. Reusable PDF Generation & Download Utility (`src/Views/CDC/utils/pdfExportUtils.js`)
- Centralized `exportAndDownloadPdf(documentElement, fileName, options)`.
- Replaced duplicated `@react-pdf/renderer` blob generation, DOM anchor download, error catching, and object URL revoking across 10 assessment forms and history modals, preventing browser memory leaks.

### D. Standardized Scales Reusable PDF Elements & Styling (`src/Views/CDC/StandardizedScales/pdf/`)
- Created `commonPdfStyles.js` consolidating 100+ lines of duplicate StyleSheet rules (page, header, demographics grid, score banner, tables, and signature blocks).
- Created `PdfCommonElements.jsx` exporting modular components:
  - `<PdfHospitalHeader title="..." docCode="..." />`
  - `<PdfPatientMetaGrid demo={...} />`
  - `<PdfScoreBanner leftText="..." rightText="..." />`
  - `<PdfRemarksSection remarks={...} />`
  - `<PdfSignatureFooter examinerName="..." signature="..." date="..." />`
- Refactored `LestPdfDocument.jsx`, `TdscPdfDocument.jsx`, and `DenverIIPdfDocument.jsx` to consume shared components, eliminating over 450 lines of duplicate layout code.

### E. Standardized Scale Scoring Constants (`src/Views/CDC/StandardizedScales/utils/scaleConstants.js`)
- Consolidated duplicated `SCORE_TEXT_TO_NUMERIC`, `SCORE_NUMERIC_TO_TEXT`, `SCORE_DESCRIPTIONS`, and `VISIT_COLORS`.
- Added `getNumericScore()` and `getTextScore()` helper functions.

### F. Master Select & Constants Deduplication
- Re-exported `DoctorMappingSelect.jsx` from `DoctorMapSelect.jsx` and `TherapyDoctorMappingSelect.jsx`, eliminating 3 duplicate master components.
- Re-exported `Constant.js` from `Common.js`, eliminating 157 duplicate lines.

### G. Automated Test Suite Integration
- Created `patientUtils.test.js` and `scaleConstants.test.js` under `src/Test/Views/CDC/`.
- Ran test suite: **13 test suites passed, 47 tests passed (100% pass rate)**.






