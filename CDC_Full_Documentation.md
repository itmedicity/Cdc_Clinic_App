# Child Development Centre (CDC) System — Comprehensive Technical & Clinical Documentation

> **System Title**: Meliora DietCare / Child Development Centre (CDC) EMR & Standardized Developmental Assessment System  
> **Application Domain**: Pediatric Developmental Neurology, Early Child Intervention, Multidisciplinary Therapy & Clinical Queue Management  
> **Architecture**: Distributed Multi-Tier Architecture (React / Joy UI Frontend + Node.js / Express Backend + MySQL Relational Database + Socket.IO Real-Time Dispatch)  
> **Database**: MySQL / MariaDB (`meliora`)  
> **Repository Base**: `f:\CDC_PROJECT` (`cdc_project` Frontend & `Meliora_API` Backend)  

---

## 1. Executive Summary & Module Descriptions

The **Child Development Centre (CDC) System** is an enterprise-grade pediatric clinical workflow and multidisciplinary therapy dispatch platform. It automates child development intake, developmental milestone assessments, digitalized standardized scales, room queue management with audio-visual token announcements, longitudinal follow-ups, and growth monitoring.

### 1.1 Module 1: Patient Intake, Registration & Visit Synchronization
- **Purpose**: Serves as the gateway for pediatric patients entering the CDC department.
- **Key Capabilities**:
  - Integration with hospital information systems (HIS / Oracle / Ellider) for patient demographics (`therapy_patient`).
  - Auto-captures MRD Number (`pt_no`), child full name (`ptc_ptname`), date of birth (`ptd_dob`), calculated age in years, months, days, gender (`ptc_sex`), and primary guardian mobile number.
  - Daily appointment visit token generation (`therapy_visits`) with consulting pediatrician code (`do_code`), visit status (`Checked-In`, `In-Consultation`, `Completed`), and therapy necessity flags.

### 1.2 Module 2: Doctor Consultation & Clinical Assessment
- **Purpose**: Pediatrician examination and clinical record entry.
- **Sub-Components**:
  1. **Initial Clinical Assessment** (`therapy_initial_assessment_main`):
     - Captures informant, referred physician, chief complaints, birth order, birth weight, antenatal/natal/postnatal medical history (`therapy_assessment_medical_history`).
     - Physical development milestones: Gross motor age, fine motor age, expressive language age, personal-social age, weight, height, and head circumference (`therapy_assessment_development_physical`).
     - Clinical examination findings, physician comments, clinical impression, treatment plan, and follow-up appointment date (`therapy_assessment_plan_impressions`).
  2. **Developmental Assessment Form** (`therapy_dev_assessment_main`):
     - In-depth neurodevelopmental intake recording Estimated Due Date (EDD), presenting complaints, and diagnostic red-flag toggles: Screen Time Flag, Speech Regression Flag, and Inattention Flag (`therapy_dev_assessment_complaints`).
     - Summary score matrices for standardized scales (TDSC, LEST, DDST, VSMS, TABC, M-CHAT) (`therapy_dev_assessment_matrices` & `therapy_dev_assessment_matrices_extra`).
     - Anthropometric grading, AT angles tone evaluation, and physician sign-off (`therapy_dev_assessment_growth_plan`).

### 1.3 Module 3: Digitally Standardized Developmental Scales
The CDC platform features 6 standardized developmental screening and clinical evaluation instruments:
1. **Trivandrum Developmental Screening Chart (TDSC)**:
   - Target age: 0 to 3 Years (0 to 36 Months); 27 validated milestone items.
   - Evaluates developmental delay (Pass = 1, Fail = 2, Refused = 3).
   - Generates age line test results: Normal, Mild Lag, or Significant Developmental Delay.
2. **Language Evaluation Scale Trivandrum (LEST)**:
   - Two submodules: 0 to 3 Years (33 items) and 3 to 6 Years (items 91–100).
   - Evaluates expressive and receptive speech lag, language delay flags, and clinical speech recommendations.
3. **Denver Developmental Screening Test II (Denver II / DDST)**:
   - 0 to 6 Years; 125 milestone items across 4 developmental streams: Personal-Social, Fine Motor-Adaptive, Language, and Gross Motor.
   - Separate child test compliance and behavior assessment (`therapy_denver_behavior_eval`): Compliance, interest, fearfulness, attention, passed count, delays count, and refusals count.
4. **Modified Checklist for Autism in Toddlers, Revised (M-CHAT-R™)**:
   - Target age: 16 to 30 Months; 20-item screening checklist.
   - Categorizes autism spectrum risk: Low Risk (0–2), Medium Risk (3–7), or High Risk (8–20) with immediate automated clinical referral advisories.
5. **Vineland Social Maturity Scale (VSMS)**:
   - Target age: 0 to 15 Years; 117 items.
   - Computes child Social Age (SA) and Social Quotient (SQ = [SA / CA] × 100) across self-help general, self-help eating, self-help dressing, self-direction, occupation, communication, locomotion, and socialization.
6. **Trivandrum Autism Behavior Checklist (TABC)**:
   - Target age: 0 to 6 Years; 15 behavioral rating items.
   - Generates total cumulative score and spectrum interpretation.

### 1.4 Module 4: Multidisciplinary Therapy Prescription & Dispatch
- **Purpose**: Doctor prescribes specific therapies based on evaluation.
- **Therapy Types**: Speech Pathology, Physiotherapy, Sensory Integration (SI), Occupational Therapy (OT), and Child Psychology.
- **Requisition Engine**:
  - Doctor creates therapy orders via `therapy_visit_details` and `therapy_assignments`.
  - Sets visit therapy status to `Pending` and alerts the therapy department.
  - Supports marking patients as `Therapy Not Required` when clinical discharge or medical-only management is indicated.

### 1.5 Module 5: Real-Time Call Token Management & Room Queue
- **Purpose**: Centralized dispatch console for CDC staff and head therapists.
- **Capabilities**:
  - Monitors real-time status across all 5 therapy rooms (`therapy_room_live_status`): `Vacant`, `Now Calling`, `In Session`, `Completed`.
  - Smart room assignment preventing double-booking conflicts across rooms and therapists.
  - Dedicated controls: "Call Token", "Pause Session", "Restart Session", and "Call Next Token".
  - Excludes finished sessions (`Completed` / `Therapy Not Required`) from the active queue to maintain optimal clinic flow.

### 1.6 Module 6: Token TV Display & Real-Time WebSockets
- **Purpose**: Full-screen TV waiting area console for patients and guardians.
- **Key Capabilities**:
  - Real-time animated room cards displaying active token number, child name, room title, and attending therapist.
  - Integrated browser Web Speech Synthesis (`window.speechSynthesis`) announcing calls vocally (e.g., *"Token 12, Patient Aarav Sharma, please proceed to Therapy Room 2"*).
  - Bi-directional Socket.IO integration (`call-token` event) for instant zero-latency updates.
  - OPD Waiting Queue panel displaying forthcoming tokens.

### 1.7 Module 7: Therapist Worklist & Session Execution
- **Purpose**: Dedicated workspace for therapists in therapy rooms.
- **Capabilities**:
  - Live patient worklist grouped by patient from `therapy_visit_details` and `therapy_assignments`.
  - Dynamic therapy room dropdown indicating `Vacant` vs. `Occupied (Patient Name)` with automatic disablement of occupied rooms.
  - Session execution tracking (`therapy_sessions`) recording start time, end time, elapsed duration, and status (`Ongoing`, `Paused`, `Completed`).
  - Session completion modal (`therapy_session_summaries`) recording therapist observations, child engagement, next scheduled visit date, and clinical remarks.

### 1.8 Module 8: Child Growth Charts & Anthropometrics
- **Purpose**: Pediatric physical growth tracking and trajectory plotting.
- **Standards & Curves**:
  - WHO 2006 Standards (0 to 2 Years / 0 to 24 Months) and IAP 2015 Combined Standards (0 to 18 Years).
  - 4 Anthropometric Curves: Length/Height, Weight, Head Circumference (HC), and Body Mass Index (BMI).
  - Mid-Parental Target Height (MPH) Calculator: Captures maternal and paternal heights, computes MPH Target (cm), Target Centile, and ±5 cm projected adult height band.
  - Soft pastel gender-based visual theme: Rose/Pink for girls, Ice Blue for boys.
  - Multi-layout dashboard: Quad 2x2 grid, stacked full-width view, single focus chart, and high-DPI PNG/PDF export.

### 1.9 Module 9: Longitudinal Developmental Assessment Follow-Up
- **Purpose**: Date-wise developmental tracking across consecutive follow-up visits.
- **Components**:
  - Header table (`therapy_dev_followup_main`) storing baseline demographics, gestational age, birth weight, and head circumference.
  - Physical Growth & Motor Visits (`therapy_dev_followup_visits`): Date, corrected age in months, weight, height, HC, head control grade, sitting grade, standing grade, and TDSC status.
  - Tone & Flexibility Evaluation (`therapy_dev_followup_at_angles`): Adductor angle, Heel-to-ear, Popliteal angle, Dorsiflexion, and Scarf sign.
  - DDST Domain Progress (`therapy_dev_followup_ddst_domains`): Personal-Social, Fine Motor, Language, Gross Motor, and clinician impression.
  - Printable clinical reports and searchable historical record repository.

### 1.10 Module 10: Therapy Overall Assessment Summary Engine
- **Purpose**: One-click consolidation of a patient's complete developmental dossier (`therapy_overall_summary`).
- **Capabilities**:
  - Auto-compilation engine that pulls findings across Initial Assessment, Developmental Assessment, LEST, TDSC, Denver II, M-CHAT-R, VSMS, TABC, and Growth Charts.
  - Rich text clinical editor with preset diagnostic summary templates.
  - Historical versioning, date-wise audit logs, and landscape clinical printing.

### 1.11 Module 11: Master Management & Security / Access Rights
- **Purpose**: System administration and role-based access control.
- **Master Tables**:
  - Therapy Types Master (`therapy_types`): Speech, Physio, OT, SI, Psychology.
  - Therapist Master (`therapist_master`): Employee linkage, department section, designation.
  - Therapy Rooms Master (`therapy_rooms`): Rooms 1 through 5, active/inactive status.
  - Assessment Question Masters (`therapy_question_module_master`, `therapy_question_submodule_master`, `therapy_question_master`): Dynamic question banks.
  - User Rights Master (`therapy_user_rights`): Employee-level menu permissions.
  - Doctor Mapping (`therapy_doctor_mapping`) & User Mapping (`therapy_user_mapping`): Links system login accounts to consulting doctor codes.

---

## 2. End-to-End Clinical & Operational Workflow

```mermaid
sequenceDiagram
    autonumber
    actor Parent as Parent & Child
    actor Reception as Reception / HIS
    actor Doctor as Pediatrician (Doctor)
    actor Queue as Call Token & TV Display
    actor Therapist as Attending Therapist
    participant MelioraAPI as Meliora Backend API
    participant MySQL as MySQL Database (meliora)

    Parent->>Reception: Patient Check-In & Token Registration
    Reception->>MelioraAPI: Sync Patient (pt_no) & Generate Visit (vsn_token)
    MelioraAPI->>MySQL: INSERT INTO therapy_patient & therapy_visits
    
    Doctor->>MelioraAPI: Fetch Today's Checked-In Patients
    MelioraAPI->>MySQL: SELECT FROM therapy_visits WHERE vsd_date = TODAY
    Doctor->>Parent: Clinical Intake, Physical Exam & Developmental Screening
    Doctor->>MelioraAPI: Save Initial & Dev Assessment (Complaints, Milestones, Matrices)
    MelioraAPI->>MySQL: INSERT INTO therapy_initial_assessment & therapy_dev_assessment
    
    Doctor->>MelioraAPI: Prescribe Therapies (Speech, Physio, OT, etc.)
    MelioraAPI->>MySQL: INSERT INTO therapy_visit_details (status='Pending')
    
    Queue->>MelioraAPI: Query Active Room Status & Assigned Worklist
    MelioraAPI->>MySQL: SELECT FROM therapy_room_live_status & therapy_visit_details
    Queue->>Parent: Vocal Call Announcement & TV Display (Room X, Token Y)
    
    Therapist->>MelioraAPI: Start Session (Select Room & Therapist)
    MelioraAPI->>MySQL: UPDATE therapy_room_live_status ('In Session') & INSERT therapy_sessions
    Therapist->>Parent: Conduct Therapy & Administer Standardized Scales
    Therapist->>MelioraAPI: Save Standardized Scale Scores (TDSC / LEST / Denver / M-CHAT)
    MelioraAPI->>MySQL: INSERT INTO therapy_scale_headers & therapy_scale_details
    
    Therapist->>MelioraAPI: Complete Session (Observations, Response, Next Visit)
    MelioraAPI->>MySQL: INSERT therapy_session_summaries & SET room_status='Vacant'
    
    Doctor->>MelioraAPI: Auto-Compile Overall Assessment Dossier & Growth Curves
    MelioraAPI->>MySQL: INSERT / UPDATE therapy_overall_summary
    MelioraAPI-->>Parent: Export Consolidated CDC Clinical Report & Growth Chart PDF
```

---

## 3. Data Flow Diagrams (DFD)

### 3.1 DFD Level 0 — Context Diagram
The Level 0 Context Diagram establishes the CDC system boundary, external entities, and primary input/output data flows.

```mermaid
graph TD
    Parent["PATIENT / PARENT"]
    Reception["RECEPTION / REGISTRATION"]
    Doctor["PEDIATRICIAN / DOCTOR"]
    Therapist["THERAPIST / CLINICIAN"]
    Admin["ADMINISTRATOR"]
    
    CDC(("0.0 CDC EMR & DEVELOPMENTAL SYSTEM"))
    
    Parent -- "Demographics, Child History, Responses" --> CDC
    CDC -- "Printed Clinical Dossiers, Growth Charts, PDF Scales" --> Parent
    
    Reception -- "OPD Token Generation, Patient Check-In" --> CDC
    CDC -- "Live OPD Queue Status, Token Schedules" --> Reception
    
    Doctor -- "Clinical Assessments, Prescriptions, Scale Scores" --> CDC
    CDC -- "Patient History, Scale Milestones, Consolidated Summary" --> Doctor
    
    Therapist -- "Session Logs, Milestones, Session Summaries" --> CDC
    CDC -- "Worklist Queue, Room Availability, Prescribed Orders" --> Therapist
    
    Admin -- "Masters Config, Question Banks, User Rights" --> CDC
    CDC -- "Audit Trail, User Access Grids, Master Lists" --> Admin
```

### 3.2 DFD Level 1 — Subsystem Process Decomposition
The Level 1 DFD decomposes the system into 6 core operational processes and shows their data interactions with normalized database tables.

```mermaid
graph TD
    Parent["Patient / Parent"]
    Doctor["Doctor / Pediatrician"]
    Therapist["Therapist"]
    Admin["Administrator"]

    P1["1.0 Patient Intake & Visit Ingestion"]
    P2["2.0 Clinical Assessment & Order Dispatch"]
    P3["3.0 Standardized Scales & Milestones Evaluation"]
    P4["4.0 Call Token & Real-Time TV Dispatch"]
    P5["5.0 Therapy Session Execution & Summaries"]
    P6["6.0 Growth Tracking & Longitudinal Follow-Up"]

    D_Patient[("D1: therapy_patient / therapy_visits")]
    D_Assessment[("D2: therapy_initial_assessment / dev_assessment")]
    D_Orders[("D3: therapy_visit_details / therapy_assignments")]
    D_Scales[("D4: therapy_scale_headers & details")]
    D_LiveRoom[("D5: therapy_room_live_status")]
    D_Sessions[("D6: therapy_sessions / session_summaries")]
    D_Growth[("D7: therapy_growth_records / dev_followup")]
    D_Masters[("D8: CDC Masters & User Rights")]

    Parent --> P1
    P1 --> D_Patient
    
    D_Patient --> P2
    Doctor --> P2
    P2 --> D_Assessment
    P2 --> D_Orders
    
    D_Orders --> P3
    Therapist --> P3
    P3 --> D_Scales
    
    D_Orders --> P4
    P4 <--> D_LiveRoom
    P4 -- "Socket Broadcast & Audio Call" --> Parent
    
    D_LiveRoom --> P5
    Therapist --> P5
    P5 --> D_Sessions
    
    D_Patient --> P6
    Doctor --> P6
    P6 --> D_Growth

    Admin --> D_Masters
    D_Masters -.-> P2
    D_Masters -.-> P4
    D_Masters -.-> P5
```

### 3.3 DFD Level 2 — Standardized Scales Processing (Sub-Process 3.0)

```mermaid
graph TD
    Therapist["Therapist / Physician"]
    
    P31["3.1 Age Resolution & Range Verification"]
    P32["3.2 Question Bank Retrieval (LEST/TDSC/Denver/M-CHAT)"]
    P33["3.3 Item Scoring Engine (Pass=1, Fail=2, Refused=3)"]
    P34["3.4 Diagnostic Score & Cutoff Interpretation"]
    P35["3.5 Header & Item Detail Transactional Persistence"]
    P36["3.6 Multi-Visit Trajectory Graph Overlay & PDF Report"]

    DB_Q[("therapy_question_master")]
    DB_H[("therapy_*_scale")]
    DB_D[("therapy_*_details")]

    Therapist --> P31
    P31 --> P32
    DB_Q --> P32
    P32 --> P33
    Therapist --> P33
    P33 --> P34
    P34 --> P35
    P35 --> DB_H
    P35 --> DB_D
    P35 --> P36
    P36 -- "Exported PDF & Chart" --> Therapist
```

---

## 4. Entity-Relationship (ER) Diagrams

### 4.1 Core Clinical Encounter & Therapy Dispatch ERD

```mermaid
erDiagram
    therapy_patient ||--o{ therapy_visits : "has visits"
    therapy_patient ||--o{ therapy_visit_details : "assigned requisitions"
    therapy_patient ||--o{ therapy_assignments : "therapy orders"
    therapy_visits ||--o{ therapy_visit_details : "contains details"
    therapy_types ||--o{ therapy_visit_details : "specifies modality"
    therapist_master ||--o{ therapy_visit_details : "assigned therapist"
    therapy_rooms ||--o{ therapy_visit_details : "conducted in room"
    
    therapy_assignments ||--o{ therapy_room_live_status : "monitors occupancy"
    therapy_assignments ||--o{ therapy_sessions : "tracks sessions"
    therapy_sessions ||--o{ therapy_session_summaries : "generates summary"
    therapy_assignments ||--o{ therapy_initial_assessment_main : "links intake"
    therapy_assignments ||--o{ therapy_dev_assessment_main : "links dev form"

    therapy_patient {
        int patient_id PK
        char(10) pt_no UK "MRD Number"
        varchar(100) ptc_ptname
        date ptd_dob
        int ptn_yearage
        int ptn_monthage
        int ptn_dayage
        char(1) ptc_sex
        varchar(25) ptc_mobile
    }

    therapy_visits {
        int visit_slno PK
        char(10) vsc_slno
        char(10) pt_no FK
        int vsn_token
        date vsd_date
        char(4) do_code
        varchar(50) doctor_name
        varchar(50) visit_status
        tinyint(1) therapy_required
        varchar(50) therapy_status
    }

    therapy_visit_details {
        int detail_slno PK
        char(10) vsc_slno
        char(10) pt_no FK
        int vsn_token
        date vsd_date
        int therapy_type_id FK
        int em_id FK
        int room_id FK
        enum therapy_status
        varchar(255) remarks
    }

    therapy_assignments {
        int assignment_id PK
        char(10) pt_no FK
        char(10) vsc_slno
        char(4) do_code
        int therapy_type_id FK
        int em_id FK
        int room_id FK
        tinyint therapy_required
        enum therapy_status
        text doctor_notes
        date assignment_date
    }

    therapy_room_live_status {
        int status_id PK
        int assignment_id FK
        int room_id FK
        int therapy_type_id FK
        int vsn_token
        varchar(100) ptc_ptname
        char(4) pt_no
        int em_id FK
        enum room_status
    }

    therapy_sessions {
        int session_id PK
        int assignment_id FK
        char(4) pt_no
        int vsc_slno
        char(4) do_code
        int em_id FK
        int room_id FK
        date therapy_date
        time therapy_start_time
        time therapy_end_time
        int session_duration_minutes
        enum session_status
        int vsn_token
    }

    therapy_session_summaries {
        int summary_id PK
        int session_id FK
        int assignment_id FK
        text therapist_observation
        varchar(100) patient_response
        date next_visit_date
        text remarks
    }
```

### 4.2 Standardized Developmental Scales & Question Masters ERD

```mermaid
erDiagram
    therapy_question_module_master ||--o{ therapy_question_submodule_master : "has submodules"
    therapy_question_submodule_master ||--o{ therapy_question_master : "contains questions"

    therapy_tdsc_scale ||--o{ therapy_tdsc_details : "records milestone scores"
    therapy_lest_scale ||--o{ therapy_lest_details : "records speech scores"
    therapy_denver_scale ||--o{ therapy_denver_details : "records sector items"
    therapy_denver_scale ||--|| therapy_denver_behavior_eval : "behavior summary"
    therapy_mchat_scale ||--o{ therapy_mchat_details : "records responses"
    therapy_vsms_scale ||--o{ therapy_vsms_details : "records social scores"
    therapy_tabc_scale ||--o{ therapy_tabc_details : "records checklist"

    therapy_question_module_master {
        int quest_mod_slno PK
        varchar(150) quest_mod_name
        tinyint(1) quest_mod_status
    }

    therapy_question_submodule_master {
        int quest_submodslno PK
        int quest_mod_slno FK
        varchar(150) quest_submod_name
        tinyint(1) quest_submod_status
    }

    therapy_question_master {
        int quest_slno PK
        int quest_submodslno FK
        text quest_desc
        tinyint(1) quest_status
    }

    therapy_tdsc_scale {
        int tdsc_id PK
        int assignment_id FK
        int pt_no FK
        int age_in_months
        int quest_submodslno
        int scores
        varchar(100) tdsc_result
        text remarks
        date assessment_date
    }

    therapy_tdsc_details {
        int tdsc_dlt_slno PK
        int tdsc_id FK
        int quest_slno FK
        int scores "0=Unassessed, 1=P, 2=F, 3=R"
    }

    therapy_lest_scale {
        int lest_id PK
        int assignment_id FK
        int pt_no FK
        int chronological_age_months
        int language_age_months
        int scores
        tinyint(1) language_delay_flag
        varchar(255) interpretation
        date assessment_date
    }

    therapy_lest_details {
        int lest_dlt_slno PK
        int lest_id FK
        int quest_slno FK
        int scores "1=P, 2=F, 3=R"
    }

    therapy_denver_scale {
        int denver_id PK
        int assignment_id FK
        char(10) pt_no FK
        date assessment_date
        varchar(50) age_in_months
        int age_years
    }

    therapy_denver_behavior_eval {
        int behavior_id PK
        int denver_id FK UK
        varchar(50) compliance
        varchar(50) interest
        varchar(50) attention
        int total_passed_count
        int total_delays_count
        varchar(150) test_result
    }
```

### 4.3 Longitudinal Developmental Follow-Up & Child Growth Records ERD

```mermaid
erDiagram
    therapy_patient ||--o{ therapy_dev_followup_main : "longitudinal tracking"
    therapy_dev_followup_main ||--o{ therapy_dev_followup_visits : "visit growth records"
    therapy_dev_followup_main ||--o{ therapy_dev_followup_at_angles : "visit AT angles"
    therapy_dev_followup_main ||--o{ therapy_dev_followup_ddst_domains : "visit DDST domains"
    
    therapy_patient ||--o{ therapy_growth_records : "anthropometric curves"
    therapy_patient ||--o{ therapy_overall_summary : "consolidated dossier"

    therapy_dev_followup_main {
        int followup_id PK
        int assignment_id FK
        char(10) pt_no FK
        varchar(100) informant
        date edd
        date assessment_date
        decimal(5,2) birth_weight_kg
        decimal(5,2) birth_hc_cm
        varchar(50) gestational_age
        varchar(150) examiner_name
        tinyint(1) is_active
    }

    therapy_dev_followup_visits {
        int visit_id PK
        int followup_id FK
        int visit_order
        date visit_date
        varchar(50) corrected_age_mos
        decimal(5,2) weight_kg
        decimal(5,2) head_circumference_cm
        decimal(5,2) length_cm
        varchar(50) head_control_gr
        varchar(50) sitting_gr
        varchar(50) standing_gr
        varchar(100) tdsc_result
    }

    therapy_dev_followup_at_angles {
        int at_angles_id PK
        int followup_id FK
        int visit_order
        date visit_date
        varchar(50) add_angle
        varchar(50) heel_to_ear
        varchar(50) pop_angle
        varchar(50) dorsiflexion
        varchar(50) scarf_sign
    }

    therapy_dev_followup_ddst_domains {
        int ddst_domain_id PK
        int followup_id FK
        int visit_order
        date visit_date
        varchar(100) personal_social
        varchar(100) fine_motor
        varchar(100) language
        varchar(100) gross_motor
        text impression
    }

    therapy_growth_records {
        int growth_id PK
        int assignment_id FK
        char(10) pt_no FK
        int age_in_months
        decimal(5,2) weight_kg
        decimal(5,2) height_cm
        decimal(5,2) head_circumference_cm
        decimal(5,2) bmi
        varchar(20) weight_percentile
        varchar(20) height_percentile
        varchar(20) head_percentile
        date recorded_date
        varchar(150) recorded_by
    }

    therapy_overall_summary {
        int summary_slno PK
        varchar(50) pt_no FK
        date assessment_date
        longtext overall_summary
        datetime create_date
        int created_by
        datetime last_edited_date
        int last_edited_by
    }
```

---

## 5. Comprehensive SQL Query List

Below is the complete, categorized repository of SQL queries implemented across the CDC backend services in `Meliora_API`.

### 5.1 Therapist Master Management (`cd_therapist_master`)
```sql
-- 1. Create Therapist Master Record
INSERT INTO therapist_master (em_dept_id, em_dept_sec, therapist_desig, em_id, therapist_name, description, is_active, created_by, edited_by)
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);

-- 2. Validate Duplicate Therapist on Insert
SELECT therapist_master_id, therapist_name FROM therapist_master WHERE therapist_name = ?;

-- 3. Validate Duplicate Therapist on Update
SELECT therapist_master_id, therapist_name FROM therapist_master WHERE therapist_name = ? AND therapist_master_id != ?;

-- 4. Update Therapist Master Record
UPDATE therapist_master 
SET em_dept_id = ?, em_dept_sec = ?, therapist_desig = ?, em_id = ?, therapist_name = ?, description = ?, is_active = ?, edited_by = ?, edited_date = CURRENT_TIMESTAMP 
WHERE therapist_master_id = ?;

-- 5. Lookup Employee Details by Employee Number
SELECT em_id, em_no, em_name, em_department, em_dept_section, em_designation, dept_name, sec_name, desg_name 
FROM co_employee_master 
LEFT JOIN co_department_mast ON co_department_mast.dept_id = co_employee_master.em_department 
LEFT JOIN co_deptsec_mast ON co_deptsec_mast.sec_id = co_employee_master.em_dept_section 
LEFT JOIN co_designation ON co_designation.desg_slno = co_employee_master.em_designation 
WHERE em_no = ? AND em_status = 1;

-- 6. Fetch All Therapist Masters
SELECT tm.therapist_master_id, tm.em_dept_id, tm.em_dept_sec, tm.therapist_desig, tm.em_id, tm.therapist_name, tm.description, 
       tm.is_active, tm.created_by, tm.created_date, tm.edited_by, tm.edited_date, dept.dept_name, sec.sec_name, emp.em_no, emp.em_name, desg.desg_name 
FROM therapist_master tm 
LEFT JOIN co_department_mast dept ON tm.em_dept_id = dept.dept_id 
LEFT JOIN co_deptsec_mast sec ON tm.em_dept_sec = sec.sec_id 
LEFT JOIN co_employee_master emp ON tm.em_id = emp.em_id 
LEFT JOIN co_designation desg ON emp.em_designation = desg.desg_slno 
ORDER BY tm.therapist_name ASC;

-- 7. Fetch Therapist Master by ID
SELECT tm.therapist_master_id, tm.em_dept_id, tm.em_dept_sec, tm.therapist_desig, tm.em_id, tm.therapist_name, tm.description, 
       tm.is_active, tm.created_by, tm.created_date, tm.edited_by, tm.edited_date, dept.dept_name, sec.sec_name, emp.em_no, emp.em_name, desg.desg_name 
FROM therapist_master tm 
LEFT JOIN co_department_mast dept ON tm.em_dept_id = dept.dept_id 
LEFT JOIN co_deptsec_mast sec ON tm.em_dept_sec = sec.sec_id 
LEFT JOIN co_employee_master emp ON tm.em_id = emp.em_id 
LEFT JOIN co_designation desg ON emp.em_designation = desg.desg_slno 
WHERE tm.therapist_master_id = ?;

-- 8. Delete Therapist Master
DELETE FROM therapist_master WHERE therapist_master_id = ?;
```

### 5.2 Therapy Type Master Management (`cd_therapy_type`)
```sql
-- 1. Create Therapy Type
INSERT INTO therapy_types (therapy_name, description, is_active, created_by, edited_by) VALUES (?, ?, ?, ?, ?);

-- 2. Validate Duplicate Therapy Type on Insert
SELECT therapy_type_id, therapy_name FROM therapy_types WHERE therapy_name = ?;

-- 3. Validate Duplicate Therapy Type on Update
SELECT therapy_type_id, therapy_name FROM therapy_types WHERE therapy_name = ? AND therapy_type_id != ?;

-- 4. Update Therapy Type
UPDATE therapy_types SET therapy_name = ?, description = ?, is_active = ?, edited_by = ?, edited_date = CURRENT_TIMESTAMP WHERE therapy_type_id = ?;

-- 5. Fetch All Therapy Types
SELECT therapy_type_id, therapy_name, description, is_active, created_by, created_date, edited_by, edited_date FROM therapy_types ORDER BY therapy_name ASC;

-- 6. Fetch Therapy Type by ID
SELECT therapy_type_id, therapy_name, description, is_active, created_by, created_date, edited_by, edited_date FROM therapy_types WHERE therapy_type_id = ?;

-- 7. Delete Therapy Type
DELETE FROM therapy_types WHERE therapy_type_id = ?;
```

### 5.3 Therapy Room Master Management (`cd_therapy_room`)
```sql
-- 1. Create Therapy Room
INSERT INTO therapy_rooms (room_number, room_name, room_status, created_by, edited_by) VALUES (?, ?, ?, ?, ?);

-- 2. Validate Room Number on Insert
SELECT room_id, room_number FROM therapy_rooms WHERE room_number = ?;

-- 3. Validate Room Number on Update
SELECT room_id, room_number FROM therapy_rooms WHERE room_number = ? AND room_id != ?;

-- 4. Update Therapy Room Details
UPDATE therapy_rooms SET room_number = ?, room_name = ?, room_status = ?, edited_by = ?, edited_date = CURRENT_TIMESTAMP WHERE room_id = ?;

-- 5. Update Therapy Room Status Only
UPDATE therapy_rooms SET room_status = ?, edited_by = ?, edited_date = CURRENT_TIMESTAMP WHERE room_id = ?;

-- 6. Fetch All Therapy Rooms
SELECT room_id, room_number, room_name, room_status, created_date, created_by, edited_by, edited_date FROM therapy_rooms ORDER BY room_number ASC;

-- 7. Fetch Therapy Room by ID
SELECT room_id, room_number, room_name, room_status, created_date, created_by, edited_by, edited_date FROM therapy_rooms WHERE room_id = ?;

-- 8. Delete Therapy Room
DELETE FROM therapy_rooms WHERE room_id = ?;
```

### 5.4 Doctor Mapping Master (`cd_therapy_doctor_mapping`)
```sql
-- 1. Create Doctor Mapping
INSERT INTO therapy_doctor_mapping (em_id, do_code, do_name, status, created_by, edited_by) VALUES (?, ?, ?, ?, ?, ?);

-- 2. Validate Doctor Mapping Insert
SELECT doc_map_slno FROM therapy_doctor_mapping WHERE em_id = ? AND do_code = ?;

-- 3. Validate Doctor Mapping Update
SELECT doc_map_slno FROM therapy_doctor_mapping WHERE em_id = ? AND do_code = ? AND doc_map_slno != ?;

-- 4. Update Doctor Mapping
UPDATE therapy_doctor_mapping SET em_id = ?, do_code = ?, do_name = ?, status = ?, edited_by = ?, edited_date = CURRENT_TIMESTAMP WHERE doc_map_slno = ?;

-- 5. Fetch All Doctor Mappings
SELECT dm.doc_map_slno, dm.em_id, em.em_no, dm.do_name AS em_name, dm.do_code, dm.do_name, dm.status, dm.created_by, dm.created_date, dm.edited_by, dm.edited_date 
FROM therapy_doctor_mapping dm 
LEFT JOIN co_employee_master em ON em.em_id = dm.em_id 
ORDER BY dm.doc_map_slno DESC;

-- 6. Fetch Doctor Mapping by ID
SELECT dm.doc_map_slno, dm.em_id, em.em_no, COALESCE(dm.do_name, em.em_name) AS em_name, dm.do_code, dm.do_name, dm.status, dm.created_by, dm.created_date, dm.edited_by, dm.edited_date 
FROM therapy_doctor_mapping dm 
LEFT JOIN co_employee_master em ON em.em_id = dm.em_id 
WHERE dm.doc_map_slno = ?;

-- 7. Delete Doctor Mapping
DELETE FROM therapy_doctor_mapping WHERE doc_map_slno = ?;

-- 8. Fetch Doctor Employees (Department 100)
SELECT em_id, em_no, em_name, em_department, em_dept_section, em_designation, dept_name, sec_name, desg_name 
FROM co_employee_master 
LEFT JOIN co_department_mast ON co_department_mast.dept_id = co_employee_master.em_department 
LEFT JOIN co_deptsec_mast ON co_deptsec_mast.sec_id = co_employee_master.em_dept_section 
LEFT JOIN co_designation ON co_designation.desg_slno = co_employee_master.em_designation 
WHERE em_status = 1 AND co_employee_master.em_department = 100 
ORDER BY em_name ASC;
```

### 5.5 User-Doctor Mapping Master (`cd_therapy_user_mapping`)
```sql
-- 1. Create User-Doctor Mapping
INSERT INTO therapy_user_mapping (doc_map_slno, map_emp_id, status, created_by, edited_by) VALUES (?, ?, ?, ?, ?);

-- 2. Validate Duplicate User Mapping on Insert
SELECT usr_map_slno FROM therapy_user_mapping WHERE doc_map_slno = ? AND map_emp_id = ?;

-- 3. Validate Duplicate User Mapping on Update
SELECT usr_map_slno FROM therapy_user_mapping WHERE doc_map_slno = ? AND map_emp_id = ? AND usr_map_slno != ?;

-- 4. Update User Mapping
UPDATE therapy_user_mapping SET doc_map_slno = ?, map_emp_id = ?, status = ?, edited_by = ?, edited_date = CURRENT_TIMESTAMP WHERE usr_map_slno = ?;

-- 5. Fetch All User Mappings
SELECT um.usr_map_slno, um.doc_map_slno, dm.do_code, doc_em.em_name AS doctor_name, doc_em.em_no AS doctor_emp_no, 
       um.map_emp_id, map_em.em_name AS mapped_user_name, map_em.em_no AS mapped_user_emp_no, um.status, um.created_by, um.created_date, um.edited_by, um.edited_date 
FROM therapy_user_mapping um 
LEFT JOIN therapy_doctor_mapping dm ON dm.doc_map_slno = um.doc_map_slno 
LEFT JOIN co_employee_master doc_em ON doc_em.em_id = dm.em_id 
LEFT JOIN co_employee_master map_em ON map_em.em_id = um.map_emp_id 
ORDER BY um.usr_map_slno DESC;

-- 6. Fetch User Mapping by ID
SELECT um.usr_map_slno, um.doc_map_slno, dm.do_code, doc_em.em_name AS doctor_name, doc_em.em_no AS doctor_emp_no, 
       um.map_emp_id, map_em.em_name AS mapped_user_name, map_em.em_no AS mapped_user_emp_no, um.status, um.created_by, um.created_date, um.edited_by, um.edited_date 
FROM therapy_user_mapping um 
LEFT JOIN therapy_doctor_mapping dm ON dm.doc_map_slno = um.doc_map_slno 
LEFT JOIN co_employee_master doc_em ON doc_em.em_id = dm.em_id 
LEFT JOIN co_employee_master map_em ON map_em.em_id = um.map_emp_id 
WHERE um.usr_map_slno = ?;

-- 7. Delete User Mapping
DELETE FROM therapy_user_mapping WHERE usr_map_slno = ?;
```

### 5.6 User Rights Master (`cd_therapy_user_rights`)
```sql
-- 1. Create User Rights Entry
INSERT INTO therapy_user_rights (em_id, menuslno, status, created_usr, edited_usr) VALUES (?, ?, ?, ?, ?);

-- 2. Validate Duplicate User Right on Insert
SELECT user_slno FROM therapy_user_rights WHERE em_id = ? AND menuslno = ?;

-- 3. Validate Duplicate User Right on Update
SELECT user_slno FROM therapy_user_rights WHERE em_id = ? AND menuslno = ? AND user_slno != ?;

-- 4. Update User Rights Entry
UPDATE therapy_user_rights SET em_id = ?, menuslno = ?, status = ?, edited_usr = ?, edited_date = CURRENT_TIMESTAMP WHERE user_slno = ?;

-- 5. Fetch All User Rights
SELECT ur.user_slno, ur.em_id, em.em_name, em.em_no, ur.menuslno, mm.menu_name, ur.status, ur.created_usr, ur.created_date, ur.edited_usr, ur.edited_date 
FROM therapy_user_rights ur 
LEFT JOIN co_employee_master em ON em.em_id = ur.em_id 
LEFT JOIN menu_master mm ON mm.menu_slno = ur.menuslno 
ORDER BY ur.user_slno DESC;

-- 6. Fetch User Rights by ID
SELECT ur.user_slno, ur.em_id, em.em_name, em.em_no, ur.menuslno, mm.menu_name, ur.status, ur.created_usr, ur.created_date, ur.edited_usr, ur.edited_date 
FROM therapy_user_rights ur 
LEFT JOIN co_employee_master em ON em.em_id = ur.em_id 
LEFT JOIN menu_master mm ON mm.menu_slno = ur.menuslno 
WHERE ur.user_slno = ?;

-- 7. Delete User Rights Entry
DELETE FROM therapy_user_rights WHERE user_slno = ?;

-- 8. Fetch CDC Submodule Menus
SELECT menu_slno, menu_name FROM menu_master WHERE sub_module_slno = 32 AND menu_status = 1;
```

### 5.7 Assessment Question Bank Masters (`cd_therapy_question*`)
```sql
-- 1. Create Question Module
INSERT INTO therapy_question_module_master (quest_mod_name, quest_mod_status, created_by, edited_by) VALUES (?, ?, ?, ?);

-- 2. Fetch Question Modules
SELECT quest_mod_slno, quest_mod_name, quest_mod_status, created_by, created_date, edited_by, edited_date FROM therapy_question_module_master ORDER BY quest_mod_slno DESC;

-- 3. Create Question Submodule
INSERT INTO therapy_question_submodule_master (quest_mod_slno, quest_submod_name, quest_submod_status, created_by, edited_by) VALUES (?, ?, ?, ?, ?);

-- 4. Fetch Submodules by Module ID
SELECT s.quest_submodslno, s.quest_mod_slno, s.quest_submod_name, s.quest_submod_status, s.created_by, s.created_date, s.edited_by, s.edited_date, m.quest_mod_name 
FROM therapy_question_submodule_master s 
LEFT JOIN therapy_question_module_master m ON s.quest_mod_slno = m.quest_mod_slno 
WHERE s.quest_mod_slno = ? 
ORDER BY s.quest_submodslno ASC;

-- 5. Create Question Master Item
INSERT INTO therapy_question_master (quest_submodslno, quest_desc, quest_status, created_by, edited_by) VALUES (?, ?, ?, ?, ?);

-- 6. Fetch Questions Filtered by Module Name (e.g., 'LEST', 'TDSC')
SELECT q.quest_slno, q.quest_submodslno, q.quest_desc, q.quest_status, q.created_by, q.created_date, q.edited_by, q.edited_date, s.quest_submod_name, s.quest_mod_slno, m.quest_mod_name 
FROM therapy_question_master q 
LEFT JOIN therapy_question_submodule_master s ON q.quest_submodslno = s.quest_submodslno 
LEFT JOIN therapy_question_module_master m ON s.quest_mod_slno = m.quest_mod_slno 
WHERE LOWER(m.quest_mod_name) LIKE LOWER(?) AND q.quest_status = 1 
ORDER BY s.quest_submodslno ASC, q.quest_slno ASC;
```

### 5.8 Patient Demographics, Visits & Clinical Requisitions (`cd_therapy_patient`)
```sql
-- 1. Get All Patients Master List
SELECT patient_id, ptc_ptname, pt_no, ptd_dob, ptn_yearage, ptn_monthage, ptn_dayage, ptc_sex, ptc_mobile, 
       ptd_loadd1, ptd_loadd2, ptd_loadd3, created_date, created_by, edited_date, edited_by 
FROM therapy_patient 
ORDER BY patient_id DESC;

-- 2. Get All Patient Visits
SELECT visit_slno, vsc_slno, pt_no, vsn_token, vsd_date, do_code, doctor_name, visit_status, therapy_required, therapy_status, created_date, created_by, edited_date, edited_by 
FROM therapy_visits 
ORDER BY visit_slno DESC;

-- 3. Get Prescribed Therapy Visit Details Joined with Demographics, Assignments & Summaries
SELECT tvd.detail_slno, tvd.vsc_slno, tvd.pt_no, tvd.vsn_token, tvd.vsd_date, tvd.visit_status, 
       tvd.therapy_type_id, tvd.em_id, tvd.room_id, tvd.therapy_status, tvd.remarks, tvd.created_date, tvd.created_by, tvd.edited_date, tvd.edited_by,
       tp.ptc_ptname, tp.ptd_dob, tp.ptn_yearage, tp.ptn_monthage, tp.ptn_dayage, tp.ptc_sex, tp.ptc_mobile,
       tv.doctor_name, tv.do_code, tt.therapy_name, tm.therapist_name, tr.room_name, ta.assignment_id,
       tss.therapist_observation, tss.patient_response, tss.next_visit_date, tss.remarks AS summary_remarks 
FROM therapy_visit_details tvd 
LEFT JOIN therapy_patient tp ON tvd.pt_no = tp.pt_no 
LEFT JOIN therapy_visits tv ON (tvd.vsc_slno IS NOT NULL AND tvd.vsc_slno != '' AND tvd.vsc_slno = tv.vsc_slno) 
LEFT JOIN therapy_types tt ON tvd.therapy_type_id = tt.therapy_type_id 
LEFT JOIN therapist_master tm ON tvd.em_id = tm.em_id 
LEFT JOIN therapy_rooms tr ON tvd.room_id = tr.room_id 
LEFT JOIN therapy_assignments ta ON (tvd.pt_no = ta.pt_no AND tvd.therapy_type_id = ta.therapy_type_id AND (tvd.vsc_slno = ta.vsc_slno OR ta.vsc_slno IS NULL)) 
LEFT JOIN (
    SELECT tss1.assignment_id, tss1.session_id, tss1.therapist_observation, tss1.patient_response, tss1.next_visit_date, tss1.remarks 
    FROM therapy_session_summaries tss1 
    INNER JOIN (
        SELECT assignment_id, MAX(summary_id) AS max_summary_id 
        FROM therapy_session_summaries 
        GROUP BY assignment_id
    ) tss2 ON tss1.summary_id = tss2.max_summary_id
) tss ON ((ta.assignment_id IS NOT NULL AND tss.assignment_id = ta.assignment_id) OR (tvd.detail_slno IS NOT NULL AND tss.assignment_id = tvd.detail_slno)) 
ORDER BY tvd.detail_slno DESC;

-- 4. Clean Reassignment of Pending Visit Details
DELETE FROM therapy_visit_details 
WHERE ((vsc_slno = ? AND vsc_slno != '') OR (pt_no = ? AND DATE(vsd_date) = DATE(?))) AND therapy_status = 'Pending';

-- 5. Batch Insert Prescribed Therapies
INSERT INTO therapy_visit_details 
(vsc_slno, pt_no, vsn_token, vsd_date, visit_status, therapy_type_id, em_id, room_id, therapy_status, remarks, created_by) 
VALUES ?;

-- 6. Update Visit to Require Therapy
UPDATE therapy_visits 
SET therapy_required = 1, therapy_status = 'Pending' 
WHERE (vsc_slno = ? AND vsc_slno != '') OR (pt_no = ? AND DATE(vsd_date) = DATE(?));

-- 7. Set Therapy Not Required
UPDATE therapy_visits 
SET therapy_required = 0, therapy_status = 'Therapy Not Required' 
WHERE (vsc_slno = ? AND vsc_slno != '') OR (pt_no = ? AND vsn_token = ?);
```

### 5.9 Room Occupancy, Session Control & Token TV Calling
```sql
-- 1. Fetch Real-Time 5-Room Occupancy Status
SELECT ls.status_id, ls.assignment_id, ls.room_id, ls.therapy_type_id, ls.vsn_token, ls.ptc_ptname, ls.pt_no, ls.em_id, 
       ls.room_status, ls.created_date, ls.created_by, ls.edited_date, ls.edited_by, tr.room_name, tr.room_number, tt.therapy_name, tm.therapist_name 
FROM therapy_room_live_status ls 
LEFT JOIN therapy_rooms tr ON ls.room_id = tr.room_id 
LEFT JOIN therapy_types tt ON ls.therapy_type_id = tt.therapy_type_id 
LEFT JOIN therapist_master tm ON ls.em_id = tm.em_id 
GROUP BY ls.room_id 
ORDER BY tr.room_number ASC, ls.status_id DESC;

-- 2. Validate Room & Therapist Double-Booking Conflicts
SELECT 'room' AS conflict_type, pt_no FROM therapy_room_live_status 
WHERE room_id = ? AND room_status IN ('In Session', 'Ongoing', 'Now Calling') AND (pt_no IS NOT NULL AND pt_no != ? AND pt_no != '') 
UNION ALL 
SELECT 'room' AS conflict_type, pt_no FROM therapy_visit_details 
WHERE room_id = ? AND therapy_status IN ('Pending', 'Waiting', 'In Session', 'Ongoing') AND (pt_no IS NOT NULL AND pt_no != ? AND pt_no != '') AND vsd_date = CURRENT_DATE() 
UNION ALL 
SELECT 'therapist' AS conflict_type, pt_no FROM therapy_visit_details 
WHERE em_id = ? AND therapy_status IN ('In Session', 'Ongoing') AND (pt_no IS NOT NULL AND pt_no != ? AND pt_no != '') AND vsd_date = CURRENT_DATE();

-- 3. Start Therapy Session (Insert Record)
INSERT INTO therapy_sessions (assignment_id, pt_no, vsc_slno, do_code, em_id, room_id, therapy_date, therapy_start_time, session_duration_minutes, session_status, vsn_token, created_by) 
VALUES (?, ?, ?, ?, ?, ?, CURRENT_DATE(), CURRENT_TIME(), 0, 'Ongoing', ?, ?);

-- 4. Upsert Room Live Status to Occupied
INSERT INTO therapy_room_live_status (assignment_id, room_id, therapy_type_id, vsn_token, ptc_ptname, pt_no, em_id, room_status, created_by, edited_by) 
VALUES (?, ?, ?, ?, ?, ?, ?, 'In Session', ?, ?)
ON DUPLICATE KEY UPDATE 
    assignment_id = VALUES(assignment_id), therapy_type_id = VALUES(therapy_type_id), vsn_token = VALUES(vsn_token), 
    ptc_ptname = VALUES(ptc_ptname), pt_no = VALUES(pt_no), em_id = VALUES(em_id), room_status = 'In Session', edited_by = VALUES(edited_by), edited_date = CURRENT_TIMESTAMP;

-- 5. Complete Session & Insert Clinical Summary
INSERT INTO therapy_session_summaries (session_id, assignment_id, therapist_observation, patient_response, next_visit_date, remarks, created_by, created_date) 
VALUES (?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP);

-- 6. Reset Room Status to Vacant
UPDATE therapy_room_live_status 
SET room_status = 'Vacant', ptc_ptname = 'Available', pt_no = '', vsn_token = 0, edited_date = CURRENT_TIMESTAMP 
WHERE room_id = ?;
```

### 5.10 Standardized Developmental Scales (TDSC, LEST, Denver II, M-CHAT, VSMS, TABC)
```sql
-- 1. Insert LEST Header Record
INSERT INTO therapy_lest_scale 
(assignment_id, pt_no, chronological_age_months, language_age_months, quest_submodslno, scores, language_delay_flag, interpretation, remarks, assessed_by, examiner_signature, assessment_date, created_by) 
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);

-- 2. Insert LEST Per-Item Scores
INSERT INTO therapy_lest_details (lest_id, pt_no, quest_slno, quest_submodslno, scores, created_by) VALUES ?;

-- 3. Query LEST Assessments with Patient Demographics
SELECT l.lest_id, l.assignment_id, l.pt_no, l.chronological_age_months, l.language_age_months, l.quest_submodslno, l.scores, 
       l.language_delay_flag, l.interpretation, l.remarks, l.assessed_by, l.examiner_signature, l.assessment_date, l.created_date, l.created_by,
       tp.patient_id, tp.ptc_ptname, tp.pt_no AS mrd_no, tp.ptd_dob, tp.ptc_sex 
FROM therapy_lest_scale l 
LEFT JOIN therapy_patient tp ON (CAST(l.pt_no AS CHAR) = CAST(tp.pt_no AS CHAR) OR CAST(l.pt_no AS CHAR) = CAST(tp.patient_id AS CHAR) OR tp.pt_no LIKE CONCAT('%', l.pt_no) OR l.pt_no LIKE CONCAT('%', tp.pt_no)) 
WHERE l.assessment_date BETWEEN ? AND ? 
ORDER BY l.lest_id DESC;

-- 4. Query LEST Detail Items by Batch ID
SELECT d.lest_dlt_slno, d.lest_id, d.pt_no, d.quest_slno, d.quest_submodslno, d.scores, q.quest_desc 
FROM therapy_lest_details d 
LEFT JOIN therapy_question_master q ON d.quest_slno = q.quest_slno 
WHERE d.lest_id IN (?);

-- 5. Insert TDSC Header Record
INSERT INTO therapy_tdsc_scale (assignment_id, pt_no, age_in_months, quest_submodslno, scores, tdsc_result, remarks, assessed_by, assessment_date, created_by) 
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?);

-- 6. Insert TDSC Detail Items
INSERT INTO therapy_tdsc_details (tdsc_id, pt_no, quest_slno, quest_submodslno, scores, created_by) VALUES ?;

-- 7. Insert Denver II Header
INSERT INTO therapy_denver_scale (assignment_id, pt_no, dob, assessment_date, age_in_months, age_years, gender, informant, created_by) 
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);

-- 8. Insert Denver II Behavior Evaluation
INSERT INTO therapy_denver_behavior_eval (denver_id, test_number, compliance, interest, fearfulness, attention, total_passed_count, total_delays_count, total_refusals_count, test_result, remarks, assessed_by, examiner_signature) 
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);

-- 9. Insert M-CHAT-R Header
INSERT INTO therapy_mchat_scale (assignment_id, pt_no, quest_submodslno, scores, risk_level, followup_action, remarks, assessed_by, examiner_signature, assessment_date, created_by) 
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);

-- 10. Insert VSMS Header
INSERT INTO therapy_vsms_scale (assignment_id, pt_no, chronological_age_years, social_age_sa, quest_submodslno, scores, assessed_by, assessment_date, created_by) 
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);

-- 11. Insert TABC Header
INSERT INTO therapy_tabc_scale (assignment_id, pt_no, quest_submodslno, total_score, result, assessed_by, assessment_date, created_by) 
VALUES (?, ?, ?, ?, ?, ?, ?, ?);
```

### 5.11 Child Growth Records & Anthropometrics
```sql
-- 1. Insert Longitudinal Growth Record
INSERT INTO therapy_growth_records (assignment_id, pt_no, age_in_months, weight_kg, height_cm, head_circumference_cm, bmi, weight_percentile, height_percentile, head_percentile, recorded_date, recorded_by, created_by) 
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);

-- 2. Fetch Growth Records by Patient MRD
SELECT growth_id, assignment_id, pt_no, age_in_months, weight_kg, height_cm, head_circumference_cm, bmi, 
       weight_percentile, height_percentile, head_percentile, recorded_date, recorded_by, created_date 
FROM therapy_growth_records 
WHERE pt_no = ? 
ORDER BY recorded_date ASC, age_in_months ASC;

-- 3. Delete Growth Record
DELETE FROM therapy_growth_records WHERE growth_id = ?;

-- 4. Save Mid-Parental Height Parent Vitals
UPDATE therapy_visits 
SET mother_height = ?, father_height = ?, mother_weight = ?, father_weight = ?, edited_date = CURRENT_TIMESTAMP 
WHERE pt_no = ?;

-- 5. Fetch Parent Vitals
SELECT mother_height, father_height, mother_weight, father_weight 
FROM therapy_visits 
WHERE pt_no = ? AND (mother_height IS NOT NULL OR father_height IS NOT NULL) 
ORDER BY visit_slno DESC LIMIT 1;
```

### 5.12 Longitudinal Developmental Assessment Follow-Up (`cd_therapy_dev_followup`)
```sql
-- 1. Create Follow-Up Main Header
INSERT INTO therapy_dev_followup_main (assignment_id, pt_no, informant, edd, assessment_date, assessment_time, birth_weight_kg, birth_hc_cm, gestational_age, examiner_name, examiner_signature, created_by) 
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);

-- 2. Insert Follow-Up Physical Growth & Motor Visits
INSERT INTO therapy_dev_followup_visits (followup_id, visit_order, visit_date, corrected_age_mos, weight_kg, head_circumference_cm, length_cm, head_control_gr, sitting_gr, standing_gr, tdsc_result, created_by) 
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);

-- 3. Insert Follow-Up AT Angles Evaluation
INSERT INTO therapy_dev_followup_at_angles (followup_id, visit_order, visit_date, add_angle, heel_to_ear, pop_angle, dorsiflexion, scarf_sign, created_by) 
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);

-- 4. Insert Follow-Up DDST Domains
INSERT INTO therapy_dev_followup_ddst_domains (followup_id, visit_order, visit_date, personal_social, fine_motor, language, gross_motor, impression, created_by) 
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);

-- 5. Fetch All Active Follow-Up Records Joined with Patient Demographics
SELECT fm.followup_id, fm.assignment_id, fm.pt_no, fm.informant, fm.edd, fm.assessment_date, fm.assessment_time, fm.birth_weight_kg, fm.birth_hc_cm, 
       fm.gestational_age, fm.examiner_name, fm.examiner_signature, fm.created_date, fm.created_by, fm.edited_date, fm.edited_by, 
       tp.ptc_ptname AS patient_name, tp.ptd_dob AS dob, tp.ptc_sex AS gender, tp.ptn_yearage AS ageYears, tp.ptn_monthage AS ageMonths 
FROM therapy_dev_followup_main fm 
LEFT JOIN therapy_patient tp ON fm.pt_no = tp.pt_no 
WHERE fm.is_active = 1 
ORDER BY fm.followup_id DESC;

-- 6. Batch Fetch Follow-Up Visits by ID Array
SELECT * FROM therapy_dev_followup_visits WHERE followup_id IN (?) ORDER BY visit_order ASC;

-- 7. Batch Fetch AT Angles by ID Array
SELECT * FROM therapy_dev_followup_at_angles WHERE followup_id IN (?) ORDER BY visit_order ASC;

-- 8. Batch Fetch DDST Domains by ID Array
SELECT * FROM therapy_dev_followup_ddst_domains WHERE followup_id IN (?) ORDER BY visit_order ASC;

-- 9. Soft-Delete Follow-Up Record
UPDATE therapy_dev_followup_main SET is_active = 0, edited_date = CURRENT_TIMESTAMP WHERE followup_id = ?;
```

### 5.13 Therapy Overall Assessment Summary Engine (`cd_therapy_overall_summary`)
```sql
-- 1. Check Existing Overall Summary for Patient and Date
SELECT summary_slno FROM therapy_overall_summary WHERE pt_no = ? AND assessment_date = ?;

-- 2. Insert New Overall Summary
INSERT INTO therapy_overall_summary (pt_no, assessment_date, overall_summary, create_date, created_by) 
VALUES (?, ?, ?, CURRENT_TIMESTAMP(), ?);

-- 3. Update Existing Overall Summary
UPDATE therapy_overall_summary 
SET overall_summary = ?, last_edited_date = CURRENT_TIMESTAMP(), last_edited_by = ? 
WHERE summary_slno = ?;

-- 4. Fetch Overall Summary Records by Patient MRD
SELECT summary_slno, pt_no, DATE_FORMAT(assessment_date, '%Y-%m-%d') AS assessment_date, overall_summary, 
       DATE_FORMAT(create_date, '%Y-%m-%d %H:%i:%s') AS create_date, created_by, 
       DATE_FORMAT(last_edited_date, '%Y-%m-%d %H:%i:%s') AS last_edited_date, last_edited_by 
FROM therapy_overall_summary 
WHERE pt_no = ? 
ORDER BY assessment_date DESC, summary_slno DESC;

-- 5. Delete Overall Summary
DELETE FROM therapy_overall_summary WHERE summary_slno = ?;
```

---

## 6. Complete Database Data Dictionary (All 34 Schema Tables)

| # | Table Name | Primary Key | Foreign Key References | Functional Role & Module |
|---|------------|-------------|------------------------|--------------------------|
| 1 | `co_employee_master` | `em_id` | `em_department`, `em_designation` | Hospital employee profiles for clinicians and therapists |
| 2 | `therapist_master` | `therapist_master_id` | `em_id` &rarr; `co_employee_master` | CDC Therapist profiles, departments & sections |
| 3 | `therapy_types` | `therapy_type_id` | `created_by` | Modality masters (Speech, Physio, OT, SI, Psychology) |
| 4 | `therapy_rooms` | `room_id` | `created_by` | Physical therapy room units (Rooms 1 through 5) |
| 5 | `therapy_patient` | `patient_id` / `pt_no` | Ellider HIS Source | Patient demographics, MRD, DOB, age, gender, contact |
| 6 | `therapy_visits` | `visit_slno` | `pt_no` &rarr; `therapy_patient` | Daily appointment tokens, consulting doctor, visit status |
| 7 | `therapy_visit_details` | `detail_slno` | `pt_no`, `therapy_type_id`, `em_id`, `room_id` | Prescribed therapy requisitions and status |
| 8 | `therapy_assignments` | `assignment_id` | `pt_no`, `therapy_type_id`, `em_id`, `room_id` | **Main Table**: Doctor-to-therapy dispatch orders |
| 9 | `therapy_room_live_status` | `status_id` | `assignment_id`, `room_id`, `therapy_type_id` | Real-time live room queue status (`Vacant`, `In Session`) |
| 10 | `therapy_sessions` | `session_id` | `assignment_id`, `room_id`, `em_id` | Therapist session execution logs, timer & durations |
| 11 | `therapy_assignmnet_summary` | `thepy_ass_id` | `assignment_id` | Overall assignment progress notes |
| 12 | `therapy_session_summaries` | `summary_id` | `session_id`, `assignment_id` | Post-session therapist observations & next visit dates |
| 13 | `therapy_initial_assessment_main` | `assessment_id` | `assignment_id`, `pt_no` | Initial clinical examination header & chief complaints |
| 14 | `therapy_assessment_medical_history`| `history_id` | `assessment_id`, `assignment_id` | Antenatal, natal, postnatal, past, and family medical history |
| 15 | `therapy_assessment_development_physical` | `dev_phys_id` | `assessment_id`, `assignment_id` | Gross/fine motor, language age, baseline vitals |
| 16 | `therapy_assessment_plan_impressions` | `plan_id` | `assessment_id`, `assignment_id` | Clinical impressions, treatment plan & follow-up date |
| 17 | `therapy_dev_assessment_main` | `dev_id` | `assignment_id`, `pt_no` | Neurodevelopmental assessment header & EDD |
| 18 | `therapy_dev_assessment_complaints` | `complaints_id` | `dev_id`, `assignment_id` | Screen time, speech regression, inattention red flags |
| 19 | `therapy_dev_assessment_history_birth` | `history_id` | `dev_id`, `assignment_id` | Gestational age, birth history & developmental age |
| 20 | `therapy_dev_assessment_matrices` | `matrix_id` | `dev_id`, `assignment_id` | Scale summary findings (TDSC, LEST, DDST, VSMS) |
| 21 | `therapy_dev_assessment_matrices_extra` | `matrix_extra_id` | `dev_id`, `assignment_id` | Scale summary extra findings (TABC, M-CHAT) |
| 22 | `therapy_dev_assessment_growth_plan` | `growth_plan_id` | `dev_id`, `assignment_id` | CDC grading, AT angles, growth metrics & sign-off |
| 23 | `therapy_lest_scale` | `lest_id` | `assignment_id`, `pt_no` | LEST scale header, language age, delay flag, sign-off |
| 24 | `therapy_lest_details` | `lest_dlt_slno` | `lest_id` &rarr; `therapy_lest_scale` | LEST per-item milestone scores (1: Pass, 2: Fail, 3: Refuse) |
| 25 | `therapy_tdsc_scale` | `tdsc_id` | `assignment_id`, `pt_no` | TDSC scale header, chronological age, score & result |
| 26 | `therapy_tdsc_details` | `tdsc_dlt_slno` | `tdsc_id` &rarr; `therapy_tdsc_scale` | TDSC 27-item milestone scores |
| 27 | `therapy_denver_scale` | `denver_id` | `assignment_id`, `pt_no` | Denver II header, test date, child age in months & years |
| 28 | `therapy_denver_details` | `denver_dlt_slno` | `denver_id` &rarr; `therapy_denver_scale` | Denver II 125 sector item scores |
| 29 | `therapy_denver_behavior_eval` | `behavior_id` | `denver_id` &rarr; `therapy_denver_scale` (UK) | Denver II test compliance & behavior evaluation |
| 30 | `therapy_mchat_scale` | `mchat_id` | `assignment_id`, `pt_no` | M-CHAT-R™ header, autism risk score & level |
| 31 | `therapy_mchat_details` | `mchat_dlt_slno` | `mchat_id` &rarr; `therapy_mchat_scale` | M-CHAT-R™ 20-item responses (Yes/No, 0/1) |
| 32 | `therapy_vsms_scale` | `vsms_id` | `assignment_id`, `pt_no` | VSMS header, Chronological Age, Social Age (SA), SQ |
| 33 | `therapy_vsms_details` | `vsms_dlt_slno` | `vsms_id` &rarr; `therapy_vsms_scale` | VSMS 117-item responses |
| 34 | `therapy_tabc_scale` | `tabc_id` | `assignment_id`, `pt_no` | TABC autism checklist header & total score |
| 35 | `therapy_tabc_details` | `tabc_dlt_slno` | `tabc_id` &rarr; `therapy_tabc_scale` | TABC 15-item scores |
| 36 | `therapy_growth_records` | `growth_id` | `assignment_id`, `pt_no` | Weight, Height, HC, BMI percentiles across visits |
| 37 | `therapy_user_rights` | `user_slno` | `em_id` &rarr; `co_employee_master` | Menu-level user rights configuration |
| 38 | `therapy_doctor_mapping` | `doc_map_slno` | `em_id` &rarr; `co_employee_master` | Doctor employee code & name mapping |
| 39 | `therapy_user_mapping` | `usr_map_slno` | `doc_map_slno`, `map_emp_id` | Login user account mapped to consulting doctor |
| 40 | `therapy_question_module_master` | `quest_mod_slno` | `created_by` | Question module groups (LEST, TDSC, etc.) |
| 41 | `therapy_question_submodule_master` | `quest_submodslno` | `quest_mod_slno` | Age-range question submodules (0-3y, 3-6y) |
| 42 | `therapy_question_master` | `quest_slno` | `quest_submodslno` | Standardized milestone question text & items |
| 43 | `therapy_dev_followup_main` | `followup_id` | `assignment_id`, `pt_no` | Developmental follow-up header, EDD, birth weight/HC |
| 44 | `therapy_dev_followup_visits` | `visit_id` | `followup_id` | Date-wise growth vitals & motor milestones |
| 45 | `therapy_dev_followup_at_angles` | `at_angles_id` | `followup_id` | Tone angles: Adductor, Heel-to-ear, Popliteal, Scarf |
| 46 | `therapy_dev_followup_ddst_domains` | `ddst_domain_id` | `followup_id` | Personal-Social, Fine Motor, Language, Gross Motor |
| 47 | `therapy_overall_summary` | `summary_slno` | `pt_no` | Consolidated comprehensive assessment dossier |

---

## 7. Deployment, Architecture & Technology Stack

- **Frontend Tier**:
  - React 18, Joy UI (`@mui/joy`), Material UI Icons (`@mui/icons-material`).
  - TanStack React Query (`@tanstack/react-query`) for centralized cache invalidation.
  - `@react-pdf/renderer` for in-browser high-fidelity PDF document generation.
  - HTML5 Web Speech Synthesis API for audio announcements.
  - Native SVG and HTML5 Canvas engines for WHO/IAP growth curves and high-DPI export.
- **Backend Tier**:
  - Node.js & Express RESTful API architecture (`Meliora_API`).
  - Socket.IO bi-directional WebSocket server (`call-token` broadcast event).
  - Joi schema validation layer for request payloads.
  - MySQL connection pool (`mysql`) with atomic transactions for session state transitions.
- **Database Engine**:
  - MySQL 8.0 / MariaDB with UTF8MB4 charset, foreign key constraints with `ON DELETE CASCADE`.
