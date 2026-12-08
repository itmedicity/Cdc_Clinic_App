USE meliora;

CREATE TABLE co_employee_master (
  em_id  int NOT NULL,
  em_no int NOT NULL,
  em_name varchar(60) DEFAULT NULL,
  em_department int NOT NULL,
  em_dept_section int NOT NULL,
  em_designation int DEFAULT NULL,
  em_status tinyint(1) DEFAULT NULL,
  created_user int DEFAULT NULL,
  edited_user int DEFAULT NULL,
  created_date datetime DEFAULT CURRENT_TIMESTAMP,
  updated_date datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (em_id)
); 

-- 1. Therapy Types Master Table  
CREATE TABLE IF NOT EXISTS therapy_types (
    therapy_type_id INT AUTO_INCREMENT PRIMARY KEY,
    therapy_name VARCHAR(150) UNIQUE NOT NULL, -- e.g., 'Physiotherapy', 'Speech Pathology', 'Sensory Integration', 'Occupational Therapy', 'Child Psychology'
    description VARCHAR(255),
    is_active TINYINT(1) DEFAULT 1,
    created_by INT NOT NULL, -- em_id
    created_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    edited_by INT NOT NULL, -- em_id
    edited_date DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 2. Therapist Master Table  
-- CREATE TABLE IF NOT EXISTS therapist_master (
--     therapist_master_id INT AUTO_INCREMENT PRIMARY KEY,
--     em_dept_id INT NOT NULL,
--     em_dept_sec INT NOT NULL,
--     em_id INT NOT NULL,
--     therapist_name VARCHAR(150) UNIQUE NOT NULL, -- e.g., 'Dr. Aditi Sharma', 'Dr. Rajesh Kumar'
--     description VARCHAR(255),
--     is_active TINYINT(1) DEFAULT 1,
--     created_by INT NOT NULL, -- em_id
--     created_date DATETIME DEFAULT CURRENT_TIMESTAMP,
--     edited_by INT NOT NULL,
--     edited_date DATETIME DEFAULT CURRENT_TIMESTAMP
-- );


CREATE TABLE `therapist_master` (
  `therapist_master_id` int NOT NULL AUTO_INCREMENT,
  `em_dept_id` int NOT NULL,
  `em_dept_sec` int NOT NULL,
  `therapist_desig` varchar(45) DEFAULT NULL,
  `em_id` int NOT NULL,
  `therapist_name` varchar(150) NOT NULL,
  `description` varchar(255) DEFAULT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  `created_by` int NOT NULL,
  `created_date` datetime DEFAULT CURRENT_TIMESTAMP,
  `edited_by` int NOT NULL,
  `edited_date` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`therapist_master_id`),
  UNIQUE KEY `therapist_name` (`therapist_name`),
  KEY `fk_dept_id_idx` (`em_dept_id`),
  KEY `fk_dept_id_key_idx` (`em_dept_id`),
  KEY `fk_dept_sec_id_key_idx` (`em_dept_sec`),
  KEY `fk_emp_id_idx` (`em_id`),
  CONSTRAINT `fk_dept_id_key` FOREIGN KEY (`em_dept_id`) REFERENCES `co_department_mast` (`dept_id`),
  CONSTRAINT `fk_dept_sec_id_key` FOREIGN KEY (`em_dept_sec`) REFERENCES `co_deptsec_mast` (`sec_id`),
  CONSTRAINT `fk_emp_id` FOREIGN KEY (`em_id`) REFERENCES `co_employee_master` (`em_id`)
)



-- 3. Therapy Rooms Master Table 
CREATE TABLE IF NOT EXISTS therapy_rooms (
    room_id INT AUTO_INCREMENT PRIMARY KEY,
    room_number INT UNIQUE NOT NULL, -- 1, 2, 3, 4, 5
    room_name VARCHAR(100) NOT NULL, -- e.g., 'Therapy Room 1'
    room_status INT NOT NULL,
    created_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_by INT NOT NULL,
    edited_by INT NOT NULL,
    edited_date DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 4. Patient Details Master Table - (Datas from ellider)
CREATE TABLE IF NOT EXISTS therapy_patient (
    patient_id INT AUTO_INCREMENT PRIMARY KEY,
    ptc_ptname VARCHAR(100) NOT NULL,
    pt_no CHAR(10) UNIQUE NOT NULL, -- mrd number
    ptd_dob DATE,
    edd DATE DEFAULT NULL,
    ptn_yearage INT,
    ptn_monthage INT,
    ptn_dayage INT,
    ptc_sex CHAR(1),
    ptc_mobile VARCHAR(25),
    ptd_loadd1 VARCHAR(50),
    ptd_loadd2 VARCHAR(50),
    ptd_loadd3 VARCHAR(50),
    created_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100),
    edited_date DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
    edited_by VARCHAR(100)
);

-- 5. Therapy Visit Table - (Datas from ellider)
CREATE TABLE IF NOT EXISTS therapy_visits (
    visit_slno INT AUTO_INCREMENT PRIMARY KEY,
    vsc_slno CHAR(10),  
    pt_no CHAR(10) NOT NULL,
    vsn_token INT NOT NULL,
    vsd_date DATE NOT NULL,
    do_code  CHAR(4),
    doctor_name VARCHAR(50),
    visit_status VARCHAR(50) DEFAULT 'Checked-In', -- 'Checked-In', 'In-Consultation', 'Completed', 'Cancelled'
    therapy_required TINYINT(1) DEFAULT 0,
    therapy_status VARCHAR(50) DEFAULT 'None', -- 'None', 'Pending', 'Waiting', 'In Session', 'Completed', 'Therapy Not Required'
    mother_height DECIMAL(5,2) DEFAULT NULL,
    father_height DECIMAL(5,2) DEFAULT NULL,
    mother_weight DECIMAL(5,2) DEFAULT NULL,
    father_weight DECIMAL(5,2) DEFAULT NULL,
    created_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100),
    edited_date DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
    edited_by VARCHAR(100)
);

-- 6. Therapy Visit Detail Table 
CREATE TABLE IF NOT EXISTS therapy_visit_details (
    detail_slno INT AUTO_INCREMENT PRIMARY KEY,
    vsc_slno CHAR(10),
    pt_no CHAR(10) NOT NULL,
    vsn_token INT NOT NULL,
    vsd_date DATE NOT NULL,
    visit_status ENUM('Checked-In', 'In-Consultation', 'Completed', 'Cancelled') NOT NULL,
    therapy_type_id INT NOT NULL, -- e.g. 'Speech Therapy', 'Physiotherapy', 'Sensory Integration'
    em_id INT NOT NULL, -- assigned therapist
    room_id INT NOT NULL,
    therapy_status ENUM('Pending', 'Waiting', 'In Session', 'Completed') NOT NULL,
    remarks VARCHAR(255),
    created_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100),
    edited_date DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
    edited_by VARCHAR(100),
    CONSTRAINT fk_ptno FOREIGN KEY (pt_no) REFERENCES therapy_patient(pt_no) ON DELETE CASCADE,
    CONSTRAINT fk_therapy_type_id FOREIGN KEY (therapy_type_id) REFERENCES therapy_types(therapy_type_id) ON DELETE CASCADE,
    CONSTRAINT fk_therapist_id FOREIGN KEY (em_id) REFERENCES co_employee_master(em_id) ON DELETE CASCADE,
    CONSTRAINT fk_therapy_room_id FOREIGN KEY (room_id) REFERENCES therapy_rooms(room_id) ON DELETE CASCADE
);

-- 7. Therapy Assignment Table (Doctor -> Therapy Dispatch)- MAIN TABLE
CREATE TABLE IF NOT EXISTS therapy_assignments (
    assignment_id INT AUTO_INCREMENT PRIMARY KEY,
    pt_no CHAR(10) NOT NULL,
    vsc_slno CHAR(10) NOT NULL,
    do_code  CHAR(4),
    therapy_type_id INT NOT NULL,
    em_id INT NOT NULL, -- therapist name
    room_id INT NOT NULL, -- e.g., 'Therapy Room 1'
    therapy_required TINYINT DEFAULT 1,
    therapy_status ENUM('Pending', 'Waiting', 'In Session', 'Completed', 'Therapy Not Required') NOT NULL,
    doctor_notes TEXT,
    assignment_date DATE NOT NULL,
    created_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100),
    edited_date DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
    edited_by VARCHAR(100),
    CONSTRAINT fk_therapy_type FOREIGN KEY (therapy_type_id) REFERENCES therapy_types(therapy_type_id) ON DELETE CASCADE,
    CONSTRAINT fk_therapist FOREIGN KEY (em_id) REFERENCES therapist_master(em_id) ON DELETE CASCADE,
    CONSTRAINT fk_therapy_room FOREIGN KEY (room_id) REFERENCES therapy_rooms(room_id) ON DELETE CASCADE
);


-- 8. Therapy Room Live Status Table
CREATE TABLE IF NOT EXISTS therapy_room_live_status (
    status_id INT AUTO_INCREMENT PRIMARY KEY,
    assignment_id INT NOT NULL,
    room_id INT NOT NULL,
    therapy_type_id INT NOT NULL,
    vsn_token INT NOT NULL,
    ptc_ptname VARCHAR(100) NOT NULL,
    pt_no CHAR(4) NOT NULL,
    em_id INT NOT NULL, -- assigned therapist
    room_status ENUM('In Session', 'Now Calling', 'Completed', 'Vacant') NOT NULL,
    created_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100) NOT NULL,
    edited_date DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
    edited_by VARCHAR(100) NOT NULL,  
    CONSTRAINT fk_assg_lv FOREIGN KEY (assignment_id) REFERENCES therapy_assignments(assignment_id) ON DELETE CASCADE, 
    CONSTRAINT fk_therapy_room_lv FOREIGN KEY (room_id) REFERENCES therapy_rooms(room_id) ON DELETE CASCADE,
    CONSTRAINT fk_therapy_type_lv FOREIGN KEY (therapy_type_id) REFERENCES therapy_types(therapy_type_id) ON DELETE CASCADE,
    CONSTRAINT fk_therapist_lv FOREIGN KEY (em_id) REFERENCES co_employee_master(em_id) ON DELETE CASCADE
);


-- 9. Therapy Session Table- THERAPIST VIEW
CREATE TABLE IF NOT EXISTS therapy_sessions (
    session_id INT AUTO_INCREMENT PRIMARY KEY,
    assignment_id INT NOT NULL,
    pt_no CHAR(4) NOT NULL,
    vsc_slno INT NOT NULL,
    do_code  CHAR(4) NOT NULL,
    em_id INT NOT NULL, -- therapist id
    room_id INT NOT NULL, -- 'Therapy Room 1'
    therapy_date DATE NOT NULL,
    therapy_start_time TIME,
    therapy_end_time TIME,
    session_duration_minutes INT NOT NULL,
    session_status ENUM( 'Ongoing', 'Paused', 'Completed') NOT NULL, -- 'Ongoing', 'Paused', 'Completed'
    vsn_token INT NOT NULL,
    created_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100) NOT NULL,
    edited_date DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
    edited_by VARCHAR(100) NOT NULL, 
    CONSTRAINT fk_assg_sess FOREIGN KEY (assignment_id) REFERENCES therapy_assignments(assignment_id) ON DELETE CASCADE, 
    CONSTRAINT fk_therapy_room_sess FOREIGN KEY (room_id) REFERENCES therapy_rooms(room_id) ON DELETE CASCADE,
    CONSTRAINT fk_therapist_sess FOREIGN KEY (em_id) REFERENCES co_employee_master(em_id) ON DELETE CASCADE
);


-- 10. Therapy Assignment Summary Table
CREATE TABLE IF NOT EXISTS therapy_assignmnet_summary (
    thepy_ass_id INT AUTO_INCREMENT PRIMARY KEY,
    assignment_id INT NOT NULL,
    summary TEXT,
    created_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100),
    edited_date DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
    edited_by VARCHAR(100),
    CONSTRAINT fk_assg_as FOREIGN KEY (assignment_id) REFERENCES therapy_assignments(assignment_id) ON DELETE CASCADE 
);


-- 11. Therapy Session Completion Summaries Table
CREATE TABLE IF NOT EXISTS therapy_session_summaries (
    summary_id INT AUTO_INCREMENT PRIMARY KEY,
    session_id INT NOT NULL,
    assignment_id INT NOT NULL,
    therapist_observation TEXT NOT NULL,
    patient_response VARCHAR(100), -- e.g., 'Cooperative & Engaged', 'Restless'
    next_visit_date DATE,
    remarks TEXT,
    created_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100),
    edited_date DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
    edited_by VARCHAR(100),
    CONSTRAINT fk_cdc_summary_session FOREIGN KEY (session_id) REFERENCES therapy_sessions(session_id) ON DELETE CASCADE,
    CONSTRAINT fk_assg_id FOREIGN KEY (assignment_id) REFERENCES therapy_assignments(assignment_id) ON DELETE CASCADE 
);

-- 12. Initial Assessment Main Header Table 
CREATE TABLE IF NOT EXISTS therapy_initial_assessment_main (
    assessment_id INT AUTO_INCREMENT PRIMARY KEY,
    assignment_id INT NOT NULL,
    pt_no CHAR(10) NOT NULL,
    referred_by VARCHAR(100),
    informant VARCHAR(100),
    edd DATE DEFAULT NULL,
    chief_complaints TEXT,
    assessment_date DATE NOT NULL,
    examiner_name VARCHAR(100),
    examiner_signature TEXT,
    created_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100),
    edited_date DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
    edited_by VARCHAR(100),
    CONSTRAINT fk_assg_am FOREIGN KEY (assignment_id) REFERENCES therapy_assignments(assignment_id) ON DELETE CASCADE 
);

--13. Initial Assessment Medical & Birth History Table 
CREATE TABLE IF NOT EXISTS therapy_assessment_medical_history (
    history_id INT AUTO_INCREMENT PRIMARY KEY,
    assessment_id INT NOT NULL UNIQUE,
    assignment_id INT NOT NULL,
    birth_weight DECIMAL(5,2),
    birth_order INT NOT NULL,
    antenatal_history TEXT,
    natal_history TEXT,
    postnatal_history TEXT,
    past_history TEXT,
    family_history TEXT,
    created_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100),
    edited_date DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
    edited_by VARCHAR(100),
    CONSTRAINT fk_history_mh FOREIGN KEY (assessment_id) REFERENCES therapy_initial_assessment_main(assessment_id) ON DELETE CASCADE,
    CONSTRAINT fk_assg_mh FOREIGN KEY (assignment_id) REFERENCES therapy_assignments(assignment_id) ON DELETE CASCADE 
);

-- 14. Initial Assessment Development & Physical Metrics Table
CREATE TABLE IF NOT EXISTS therapy_assessment_development_physical (
    dev_phys_id INT AUTO_INCREMENT PRIMARY KEY,
    assessment_id INT NOT NULL UNIQUE,
    assignment_id INT NOT NULL,
    gross_motor_age VARCHAR(50),
    fine_motor_age VARCHAR(50),
    language_expressive_age VARCHAR(50),
    personal_social_age VARCHAR(50),
    developmental_milestones_json TEXT,
    weight_kg DECIMAL(5,2),
    height_cm DECIMAL(5,2),
    hc_cm DECIMAL(5,2),
    created_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100),
    edited_date DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
    edited_by VARCHAR(100),
    CONSTRAINT fk_history_dp FOREIGN KEY (assessment_id) REFERENCES therapy_initial_assessment_main(assessment_id) ON DELETE CASCADE,
    CONSTRAINT fk_assg_dp FOREIGN KEY (assignment_id) REFERENCES therapy_assignments(assignment_id) ON DELETE CASCADE 
);

-- 15. Initial Assessment Clinical Impression & Treatment Plan Table
CREATE TABLE IF NOT EXISTS therapy_assessment_plan_impressions (
    plan_id INT AUTO_INCREMENT PRIMARY KEY,
    assessment_id INT NOT NULL UNIQUE,
    assignment_id INT NOT NULL,
    assessments_json TEXT,
    other_assessments_notes TEXT,
    examination_findings TEXT,
    clinical_comments TEXT,
    impressions TEXT,
    treatment_plan TEXT,
    follow_up_date DATE,
    created_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100),
    edited_date DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
    edited_by VARCHAR(100),
    CONSTRAINT fk_history_pm FOREIGN KEY (assessment_id) REFERENCES therapy_initial_assessment_main(assessment_id) ON DELETE CASCADE,
    CONSTRAINT fk_assg_pm FOREIGN KEY (assignment_id) REFERENCES therapy_assignments(assignment_id) ON DELETE CASCADE 
);


-- 16. Therapy DEvelopment Assesment Main
CREATE TABLE IF NOT EXISTS therapy_dev_assessment_main (
    dev_id INT AUTO_INCREMENT PRIMARY KEY,
    assignment_id INT NOT NULL,
    pt_no CHAR(10) NOT NULL,
    referred_by VARCHAR(100),
    informant VARCHAR(100),
    edd DATE,
    assessment_date DATE NOT NULL,
    assessment_time VARCHAR(20),
    examiner_name VARCHAR(100),
    created_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100),
    edited_date DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
    edited_by VARCHAR(100),
    CONSTRAINT fk_assg_dev FOREIGN KEY (assignment_id) REFERENCES therapy_assignments(assignment_id) ON DELETE CASCADE 
);


-- 17. Presenting Complaints & Red Flags 
CREATE TABLE IF NOT EXISTS therapy_dev_assessment_complaints (
    complaints_id INT AUTO_INCREMENT PRIMARY KEY,
    assignment_id INT NOT NULL,
    dev_id INT NOT NULL UNIQUE,
    presenting_complaints TEXT,
    selected_complaints_json TEXT,
    inattention_flag TINYINT(1) DEFAULT 0,
    speech_regression_flag TINYINT(1) DEFAULT 0,
    screen_time_flag TINYINT(1) DEFAULT 0,
    family_history TEXT,
    medical_history TEXT,
    created_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100),
    edited_date DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
    edited_by VARCHAR(100),
    CONSTRAINT fk_assg_ac FOREIGN KEY (assignment_id) REFERENCES therapy_assignments(assignment_id) ON DELETE CASCADE ,
    CONSTRAINT fk_dev_complaints_ac FOREIGN KEY (dev_id) REFERENCES therapy_dev_assessment_main(dev_id) ON DELETE CASCADE
);

-- Table 18. Birth, Medical & Developmental Milestones History 
CREATE TABLE IF NOT EXISTS therapy_dev_assessment_history_birth (
    history_id INT AUTO_INCREMENT PRIMARY KEY,
    dev_id INT NOT NULL UNIQUE,
    assignment_id INT NOT NULL,
    birth_history TEXT,
    developmental_history TEXT,
    gross_motor_age VARCHAR(50),
    fine_motor_age VARCHAR(50),
    language_expressive_age VARCHAR(50),
    created_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100),
    edited_date DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
    edited_by VARCHAR(100),
    CONSTRAINT fk_assg_hb FOREIGN KEY (assignment_id) REFERENCES therapy_assignments(assignment_id) ON DELETE CASCADE ,
    CONSTRAINT fk_dev_history_dev_hb FOREIGN KEY (dev_id) REFERENCES therapy_dev_assessment_main(dev_id) ON DELETE CASCADE
);

-- Table 19. Assessment Matrices - Part 1 (TDSC, LEST, DDST, VSMS) 
CREATE TABLE IF NOT EXISTS therapy_dev_assessment_matrices (
    matrix_id INT AUTO_INCREMENT PRIMARY KEY,
    dev_id INT NOT NULL UNIQUE,
    assignment_id INT NOT NULL,
    tdsc_result VARCHAR(100),
    tdsc_notes TEXT,
    lest_result VARCHAR(100),
    lest_notes TEXT,
    ddst_result VARCHAR(100),
    ddst_notes TEXT,
    vsms_result VARCHAR(100),
    created_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100),
    edited_date DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
    edited_by VARCHAR(100),
    CONSTRAINT fk_assg_dec_am FOREIGN KEY (assignment_id) REFERENCES therapy_assignments(assignment_id) ON DELETE CASCADE ,
    CONSTRAINT fk_dev_matrix_dev_am FOREIGN KEY (dev_id) REFERENCES therapy_dev_assessment_main(dev_id) ON DELETE CASCADE
);


-- Table 20. Assessment Matrices - Part 2 (VSMS Notes, TABC, MCHAT, Others) 
CREATE TABLE IF NOT EXISTS therapy_dev_assessment_matrices_extra (
    matrix_extra_id INT AUTO_INCREMENT PRIMARY KEY,
    dev_id INT NOT NULL UNIQUE,
    assignment_id INT NOT NULL,
    vsms_notes TEXT,
    tabc_result VARCHAR(100),
    tabc_notes TEXT,
    mchat_result VARCHAR(100),
    mchat_notes TEXT,
    others_result VARCHAR(100),
    others_notes TEXT,
    created_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100),
    edited_date DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
    edited_by VARCHAR(100),
    CONSTRAINT fk_dev_matrix_extra_dev FOREIGN KEY (dev_id) REFERENCES therapy_dev_assessment_main(dev_id) ON DELETE CASCADE,
    CONSTRAINT fk_assg_id_me FOREIGN KEY (assignment_id) REFERENCES therapy_assignments(assignment_id) ON DELETE CASCADE 
);

-- Table 21. Physical Growth Metrics, CDC Grading & Sign-off 
CREATE TABLE IF NOT EXISTS therapy_dev_assessment_growth_plan (
    growth_plan_id INT AUTO_INCREMENT PRIMARY KEY,
    dev_id INT NOT NULL UNIQUE,
    assignment_id INT NOT NULL,
    weight_kg DECIMAL(5,2),
    height_length_cm DECIMAL(5,2),
    head_circumference_cm DECIMAL(5,2),
    cdc_grading VARCHAR(100),
    at_angles VARCHAR(100),
    comments TEXT,
    assessment_date DATE NOT NULL,
    created_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100),
    edited_date DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
    edited_by VARCHAR(100),   
    CONSTRAINT fk_dev_matrix_extra_gp FOREIGN KEY (dev_id) REFERENCES therapy_dev_assessment_main(dev_id) ON DELETE CASCADE,
    CONSTRAINT fk_assg_gp FOREIGN KEY (assignment_id) REFERENCES therapy_assignments(assignment_id) ON DELETE CASCADE 
);

-- 22. Language Evaluation Scale Trivandrum (LEST 0-36 Months / 33 Milestone Items)
CREATE TABLE IF NOT EXISTS therapy_lest_scale (
    lest_id INT AUTO_INCREMENT PRIMARY KEY,
    assignment_id INT DEFAULT NULL,
    pt_no INT DEFAULT NULL,
    chronological_age_months INT NOT NULL,
    language_age_months INT NOT NULL,
    quest_submodslno INT NOT NULL,
    scores INT NOT NULL, 
    language_delay_flag TINYINT(1) DEFAULT 0, -- 1 if delays detected (>=1 Fail item)
    interpretation VARCHAR(255), -- Test Result e.g. 'Normal Language Development', 'Mild Language Lag', 'Significant Speech & Language Delay'
    remarks TEXT, -- Clinical Impression & Referral Notes
    assessed_by VARCHAR(150), -- Examiner / Physician Name
    examiner_signature VARCHAR(100), -- Digital Signature Initials
    assessment_date DATE NOT NULL,
    created_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100),
    edited_date DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
    edited_by VARCHAR(100)
);

-- 22b. Language Evaluation Scale Trivandrum Details (Per Question Item Scores)
CREATE TABLE IF NOT EXISTS therapy_lest_details (
    lest_dlt_slno INT AUTO_INCREMENT PRIMARY KEY,
    lest_id INT NOT NULL,
    pt_no INT DEFAULT NULL,
    quest_slno INT NOT NULL,
    quest_submodslno INT NOT NULL,
    scores INT NOT NULL, -- 0: Unassessed, 1: Achieved (P), 2: Delayed (F), 3: Refused (R)
    delay_reason TEXT DEFAULT NULL, -- Reason / remark for delay when milestone marked as Delayed
    created_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100),
    edited_date DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
    edited_by VARCHAR(100),
    CONSTRAINT fk_lest_detail_id FOREIGN KEY (lest_id) REFERENCES therapy_lest_scale(lest_id) ON DELETE CASCADE
);


-- 23. Trivandrum Developmental Screening Chart (TDSC 0-3 Years / 27 Milestones)
CREATE TABLE IF NOT EXISTS therapy_tdsc_scale (
    tdsc_id INT AUTO_INCREMENT PRIMARY KEY,
    assignment_id INT NOT NULL,
    pt_no INT NOT NULL,
    age_in_months INT NOT NULL,
    -- items_passed_count INT,
    -- delay_detected TINYINT(1) DEFAULT 0,
     quest_submodslno INT NOT NULL,
    scores INT NOT NULL, 
    tdsc_result VARCHAR(100),
    remarks TEXT NOT NULL,
    assessed_by VARCHAR(150),
    assessment_date DATE NOT NULL,
    created_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100),
    edited_date DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
    edited_by VARCHAR(100),
    CONSTRAINT fk_assg_ts FOREIGN KEY (assignment_id) REFERENCES therapy_assignments(assignment_id) ON DELETE CASCADE 
);

CREATE TABLE IF NOT EXISTS therapy_tdsc_details (
    tdsc_dlt_slno INT AUTO_INCREMENT PRIMARY KEY,
    tdsc_id INT NOT NULL,
    pt_no INT DEFAULT NULL,
    quest_slno INT NOT NULL,
    quest_submodslno INT NOT NULL,
    scores INT NOT NULL, -- 0: Unassessed, 1: Achieved (P), 2: Delayed (F), 3: Refused (R)
    delay_reason TEXT DEFAULT NULL, -- Reason / remark for delay when milestone marked as Delayed
    created_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100) NOT NULL,
    edited_date DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
    edited_by VARCHAR(100) NOT NULL,
    CONSTRAINT fk_tdsc_detail_id FOREIGN KEY (tdsc_id) REFERENCES therapy_tdsc_scale(tdsc_id) ON DELETE CASCADE
);


-- 24. Denver II (DDST) Assessment Tables
CREATE TABLE IF NOT EXISTS `therapy_denver_scale` (
  `denver_id` INT NOT NULL AUTO_INCREMENT,
  `assignment_id` INT DEFAULT NULL,
  `pt_no` CHAR(10) DEFAULT NULL,
  `dob` DATE DEFAULT NULL,
  `assessment_date` DATE DEFAULT NULL,
  `age_in_months` VARCHAR(50) DEFAULT NULL,
  `age_years` INT DEFAULT NULL,
  `gender` VARCHAR(20) DEFAULT NULL,
  `informant` VARCHAR(100) DEFAULT NULL,
  `created_date` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `created_by` VARCHAR(100) DEFAULT NULL,
  `edited_date` DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  `edited_by` VARCHAR(100) DEFAULT NULL,
  PRIMARY KEY (`denver_id`),
  KEY `fk_assg_ds` (`assignment_id`),
  CONSTRAINT `fk_assg_ds` FOREIGN KEY (`assignment_id`) REFERENCES `therapy_assignments` (`assignment_id`) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS `therapy_denver_details` (
  `denver_dlt_slno` INT NOT NULL AUTO_INCREMENT,
  `denver_id` INT NOT NULL DEFAULT '0',
  `pt_no` CHAR(10) DEFAULT NULL,
  `quest_slno` INT DEFAULT NULL,
  `item_id` VARCHAR(50) DEFAULT NULL,
  `sector_name` VARCHAR(100) DEFAULT NULL,
  `score` VARCHAR(100) DEFAULT NULL,
  `created_date` DATETIME DEFAULT CURRENT_TIMESTAMP,
  `created_by` VARCHAR(100) DEFAULT NULL,
  `edited_date` DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`denver_dlt_slno`),
  KEY `fk_denver_detail_id` (`denver_id`),
  CONSTRAINT `fk_denver_detail_id` FOREIGN KEY (`denver_id`) REFERENCES `therapy_denver_scale` (`denver_id`) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS `therapy_denver_behavior_eval` (
  `behavior_id` INT NOT NULL AUTO_INCREMENT,
  `denver_id` INT NOT NULL DEFAULT '0',
  `test_number` VARCHAR(20) DEFAULT '1st',
  `compliance` VARCHAR(50) DEFAULT NULL,
  `interest` VARCHAR(50) DEFAULT NULL,
  `fearfulness` VARCHAR(50) DEFAULT NULL,
  `attention` VARCHAR(50) DEFAULT NULL,
  `total_passed_count` INT DEFAULT '0',
  `total_delays_count` INT DEFAULT '0',
  `total_refusals_count` INT DEFAULT '0',
  `test_result` VARCHAR(150) DEFAULT NULL,
  `remarks` TEXT,
  `assessed_by` VARCHAR(150) DEFAULT NULL,
  `examiner_signature` VARCHAR(100) DEFAULT NULL,
  PRIMARY KEY (`behavior_id`),
  UNIQUE KEY `denver_id` (`denver_id`),
  CONSTRAINT `fk_denver_behavior_main` FOREIGN KEY (`denver_id`) REFERENCES `therapy_denver_scale` (`denver_id`) ON DELETE CASCADE
);




-- 25. M-CHAT-R™ (Modified Checklist for Autism in Toddlers, Revised 16-30 Months)
CREATE TABLE IF NOT EXISTS therapy_mchat_scale (
    mchat_id INT AUTO_INCREMENT PRIMARY KEY,
    assignment_id INT DEFAULT NULL,
    pt_no CHAR(10) DEFAULT NULL,
    quest_submodslno INT DEFAULT NULL,
    scores INT DEFAULT 0, 
    risk_level VARCHAR(50) DEFAULT NULL,
    followup_action TEXT,
    remarks TEXT,
    assessed_by VARCHAR(150),
    examiner_signature VARCHAR(100),
    assessment_date DATE NOT NULL,
    created_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100),
    edited_date DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
    edited_by VARCHAR(100),     
    CONSTRAINT fk_assg_ms FOREIGN KEY (assignment_id) REFERENCES therapy_assignments(assignment_id) ON DELETE CASCADE 
);

-- 25b. M-CHAT-R™ Details Table (Per Question Item Responses & Scores)
CREATE TABLE IF NOT EXISTS therapy_mchat_details (
    mchat_dlt_slno INT AUTO_INCREMENT PRIMARY KEY,
    mchat_id INT NOT NULL,
    pt_no CHAR(10) DEFAULT NULL,
    quest_slno INT DEFAULT NULL,
    quest_submodslno INT DEFAULT NULL,
    scores INT NOT NULL DEFAULT 0, -- 0: Pass / Normal, 1: At-Risk
    response_val VARCHAR(20) DEFAULT NULL, -- 'YES' / 'NO'
    created_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100),
    edited_date DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
    edited_by VARCHAR(100),
    CONSTRAINT fk_mchat_detail_id FOREIGN KEY (mchat_id) REFERENCES therapy_mchat_scale(mchat_id) ON DELETE CASCADE
);



-- 26. Vineland Social Maturity Scale (VSMS)
CREATE TABLE IF NOT EXISTS therapy_vsms_scale (
    vsms_id INT AUTO_INCREMENT PRIMARY KEY,
    assignment_id INT NOT NULL,
    pt_no CHAR(10) DEFAULT NULL,
    chronological_age_years DECIMAL(5,2) NOT NULL,
    social_age_sa DECIMAL(5,2) NOT NULL,
    quest_submodslno INT DEFAULT NULL,
    scores INT DEFAULT 0, 
    assessed_by VARCHAR(150),
    assessment_date DATE NOT NULL,
    created_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100),
    edited_date DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
    edited_by VARCHAR(100),     
    CONSTRAINT fk_assg_vs FOREIGN KEY (assignment_id) REFERENCES therapy_assignments(assignment_id) ON DELETE CASCADE 
);

-- 26b. Vineland Social Maturity Scale (VSMS) Details Table (Per Question Item Responses & Scores)
CREATE TABLE IF NOT EXISTS therapy_vsms_details (
    vsms_dlt_slno INT AUTO_INCREMENT PRIMARY KEY,
    vsms_id INT NOT NULL,
    pt_no CHAR(10) DEFAULT NULL,
    quest_slno INT DEFAULT NULL,
    quest_submodslno INT DEFAULT NULL,
    scores INT NOT NULL DEFAULT 0, -- 0: Fail / No, 1: Pass / Yes
    response_val VARCHAR(20) DEFAULT NULL, -- 'YES' / 'NO' / 'PASS' / 'FAIL' / 'HALF'
    created_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100),
    edited_date DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
    edited_by VARCHAR(100),
    CONSTRAINT fk_vsms_detail_id FOREIGN KEY (vsms_id) REFERENCES therapy_vsms_scale(vsms_id) ON DELETE CASCADE
);

-- 27. Trivandrum Autism Behavior Checklist (TABC)
CREATE TABLE IF NOT EXISTS therapy_tabc_scale (
    tabc_id INT AUTO_INCREMENT PRIMARY KEY,
    assignment_id INT NOT NULL,
    pt_no CHAR(10) DEFAULT NULL,
    quest_submodslno INT DEFAULT NULL,
    total_score INT NOT NULL,
    result VARCHAR(100) NOT NULL,
    assessed_by VARCHAR(150)NOT NULL,
    assessment_date DATE NOT NULL,
    created_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100) NOT NULL,
    edited_date DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
    edited_by VARCHAR(100) NOT NULL,     
    CONSTRAINT fk_assg_tts FOREIGN KEY (assignment_id) REFERENCES therapy_assignments(assignment_id) ON DELETE CASCADE 
);

-- 27b. Trivandrum Autism Behavior Checklist (TABC) Details Table (Per Question Item Responses & Scores)
CREATE TABLE IF NOT EXISTS therapy_tabc_details (
    tabc_dlt_slno INT AUTO_INCREMENT PRIMARY KEY,
    tabc_id INT NOT NULL,
    pt_no CHAR(10) DEFAULT NULL,
    quest_slno INT DEFAULT NULL,
    quest_submodslno INT DEFAULT NULL,
    scores INT NOT NULL DEFAULT 0, -- Item score (e.g., 0: Normal / Absent, 1: At-Risk / Present)
    response_val VARCHAR(50) DEFAULT NULL, -- 'YES' / 'NO' / 'PRESENT' / 'ABSENT'
    remarks VARCHAR(255) DEFAULT NULL, -- Optional item-level notes/observations
    created_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100) NOT NULL,
    edited_date DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
    edited_by VARCHAR(100) NOT NULL,
    CONSTRAINT fk_tabc_detail_id FOREIGN KEY (tabc_id) REFERENCES therapy_tabc_scale(tabc_id) ON DELETE CASCADE
);

-- 28. Patient Growth Charts Records Table
CREATE TABLE IF NOT EXISTS therapy_growth_records (
    growth_id INT AUTO_INCREMENT PRIMARY KEY,
    assignment_id INT NOT NULL,
    pt_no CHAR(10) DEFAULT NULL,
    age_in_months INT NOT NULL,
    weight_kg DECIMAL(5,2),
    height_cm DECIMAL(5,2),
    head_circumference_cm DECIMAL(5,2),
    bmi DECIMAL(5,2),
    weight_percentile VARCHAR(20),
    height_percentile VARCHAR(20),
    head_percentile VARCHAR(20),
    recorded_date DATE NOT NULL,
    recorded_by VARCHAR(150),
    created_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_by VARCHAR(100),
    edited_date DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
    edited_by VARCHAR(100), 
    CONSTRAINT fk_assg_gr FOREIGN KEY (assignment_id) REFERENCES therapy_assignments(assignment_id) ON DELETE CASCADE 
);

-- 29. User rights  Table
CREATE TABLE IF NOT EXISTS therapy_user_rights (
    user_slno INT AUTO_INCREMENT PRIMARY KEY,
    em_id INT NOT NULL,
    menuslno INT NOT NULL,
    status TINYINT(1) DEFAULT '1',
    created_usr INT NOT NULL,
    created_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    edited_usr INT DEFAULT NULL,
    edited_date DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_ur_emid FOREIGN KEY (em_id) REFERENCES co_employee_master(em_id) ON DELETE CASCADE
);

-- 30. Doctor Mapping Table
CREATE TABLE IF NOT EXISTS therapy_doctor_mapping (
    doc_map_slno INT AUTO_INCREMENT PRIMARY KEY,
    em_id INT NOT NULL,
    do_code VARCHAR(20) NOT NULL,
    status TINYINT(1) DEFAULT '1',
    created_by INT NOT NULL,
    created_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    edited_by INT DEFAULT NULL,
    edited_date DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_doc_map_emid FOREIGN KEY (em_id) REFERENCES co_employee_master(em_id) ON DELETE CASCADE
);

-- 31. User Mapping Table
CREATE TABLE IF NOT EXISTS therapy_user_mapping (
    usr_map_slno INT AUTO_INCREMENT PRIMARY KEY,
    doc_map_slno INT NOT NULL,
    map_emp_id INT NOT NULL,
    status TINYINT(1) DEFAULT '1',
    created_by INT NOT NULL,
    created_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    edited_by INT DEFAULT NULL,
    edited_date DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_um_doc_map FOREIGN KEY (doc_map_slno) REFERENCES therapy_doctor_mapping (doc_map_slno) ON DELETE CASCADE,
    CONSTRAINT fk_map_emp_id_usermap FOREIGN KEY (map_emp_id) REFERENCES co_employee_master(em_id) ON DELETE CASCADE
);

-- 32. Therapy Question Module Master Table
CREATE TABLE IF NOT EXISTS therapy_question_module_master (
    quest_mod_slno INT AUTO_INCREMENT PRIMARY KEY,
    quest_mod_name VARCHAR(150) NOT NULL,
    quest_mod_status TINYINT(1) DEFAULT '1',
    created_by INT NOT NULL,
    created_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    edited_by INT DEFAULT NULL,
    edited_date DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP
);

-- 33. Therapy Question Submodule Master Table
CREATE TABLE IF NOT EXISTS therapy_question_submodule_master (
    quest_submodslno INT AUTO_INCREMENT PRIMARY KEY,
    quest_mod_slno INT NOT NULL,
    quest_submod_name VARCHAR(150) NOT NULL,
    quest_submod_status TINYINT(1) DEFAULT '1',
    created_by INT NOT NULL,
    created_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    edited_by INT DEFAULT NULL,
    edited_date DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_submod_quest_mod_slno FOREIGN KEY (quest_mod_slno) REFERENCES therapy_question_module_master(quest_mod_slno) ON DELETE CASCADE
);

-- 34. Therapy Question Master Table
CREATE TABLE IF NOT EXISTS therapy_question_master (
    quest_slno INT AUTO_INCREMENT PRIMARY KEY,
    quest_submodslno INT NOT NULL,
    quest_desc TEXT NOT NULL,
    quest_status TINYINT(1) DEFAULT '1',
    created_by INT NOT NULL,
    created_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    edited_by INT DEFAULT NULL,
    edited_date DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_quest_submodslno FOREIGN KEY (quest_submodslno) REFERENCES therapy_question_submodule_master(quest_submodslno) ON DELETE CASCADE
);



-- 28a. Master Table: Patient Demographics, Baseline Info & Clinician Sign-off
CREATE TABLE IF NOT EXISTS therapy_dev_followup_main (
    followup_id INT AUTO_INCREMENT PRIMARY KEY,
    assignment_id INT NOT NULL,
    pt_no CHAR(10) NOT NULL, 
    informant VARCHAR(100) DEFAULT NULL,
    edd DATE DEFAULT NULL, -- Estimated Due Date
    assessment_date DATE NOT NULL, -- Form Date
    assessment_time VARCHAR(20) DEFAULT NULL,
    birth_weight_kg DECIMAL(5,2) DEFAULT NULL,
    birth_hc_cm DECIMAL(5,2) DEFAULT NULL,
    gestational_age VARCHAR(50) DEFAULT NULL, -- Preterm / Late Preterm / Term
    examiner_name VARCHAR(150) DEFAULT NULL,
    examiner_signature VARCHAR(100) DEFAULT NULL,
    is_active TINYINT(1) DEFAULT 1,
    created_by INT(11) DEFAULT NULL,
    created_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    edited_by INT(11) DEFAULT NULL,
    edited_date DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
    KEY idx_pt_no (pt_no),
        CONSTRAINT fk_flw_assg FOREIGN KEY (assignment_id) REFERENCES therapy_assignments(assignment_id) ON DELETE CASCADE, 
        CONSTRAINT fk_flwptno FOREIGN KEY (pt_no) REFERENCES therapy_patient(pt_no) ON DELETE CASCADE

);

-- 28b. Detail Table 1: Date-Wise Physical Growth & Motor Development Visits
CREATE TABLE IF NOT EXISTS therapy_dev_followup_visits (
    visit_id INT AUTO_INCREMENT PRIMARY KEY,
    followup_id INT NOT NULL,
    visit_order INT DEFAULT 1,
    visit_date DATE DEFAULT NULL,
    corrected_age_mos VARCHAR(50) DEFAULT NULL,
    weight_kg DECIMAL(5,2) DEFAULT NULL,
    head_circumference_cm DECIMAL(5,2) DEFAULT NULL,
    length_cm DECIMAL(5,2) DEFAULT NULL,
    head_control_gr VARCHAR(50) DEFAULT NULL,
    sitting_gr VARCHAR(50) DEFAULT NULL,
    standing_gr VARCHAR(50) DEFAULT NULL,
    tdsc_result VARCHAR(100) DEFAULT NULL,
    created_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_by INT(11) DEFAULT NULL,
    edited_date DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
    edited_by INT(11) DEFAULT NULL,
    CONSTRAINT fk_dev_followup_visit FOREIGN KEY (followup_id) REFERENCES therapy_dev_followup_main(followup_id) ON DELETE CASCADE
);

-- 28c. Detail Table 2: AT ANGLES (Tone & Flexibility Evaluation Details)
CREATE TABLE IF NOT EXISTS therapy_dev_followup_at_angles (
    at_angles_id INT AUTO_INCREMENT PRIMARY KEY,
    followup_id INT NOT NULL,
    visit_order INT DEFAULT 1,
    visit_date DATE DEFAULT NULL,
    add_angle VARCHAR(50) DEFAULT NULL, -- Adductor Angle
    heel_to_ear VARCHAR(50) DEFAULT NULL, -- Heel to Ear
    pop_angle VARCHAR(50) DEFAULT NULL, -- Popliteal Angle (POP)
    dorsiflexion VARCHAR(50) DEFAULT NULL, -- Dorsiflexion
    scarf_sign VARCHAR(50) DEFAULT NULL, -- Scarf Sign
    created_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_by INT(11) DEFAULT NULL,
    edited_date DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
    edited_by INT(11) DEFAULT NULL,
    CONSTRAINT fk_dev_followup_at_angles FOREIGN KEY (followup_id) REFERENCES therapy_dev_followup_main(followup_id) ON DELETE CASCADE
);

-- 28d. Detail Table 3: DDST (Denver Developmental Screening Test Domains & Impression Details)
CREATE TABLE IF NOT EXISTS therapy_dev_followup_ddst_domains (
    ddst_domain_id INT AUTO_INCREMENT PRIMARY KEY,
    followup_id INT NOT NULL,
    visit_order INT DEFAULT 1,
    visit_date DATE DEFAULT NULL,
    personal_social VARCHAR(100) DEFAULT NULL, -- Personal Social Domain
    fine_motor VARCHAR(100) DEFAULT NULL, -- Fine Motor Domain
    language VARCHAR(100) DEFAULT NULL, -- Language Domain
    gross_motor VARCHAR(100) DEFAULT NULL, -- Gross Motor Domain
    impression TEXT DEFAULT NULL, -- Impression / Clinical Summary
    created_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_by INT(11) DEFAULT NULL,
    edited_date DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
    edited_by INT(11) DEFAULT NULL,
    CONSTRAINT fk_dev_followup_ddst_domains FOREIGN KEY (followup_id) REFERENCES therapy_dev_followup_main(followup_id) ON DELETE CASCADE
);

-- 29. Therapy Overall Summary Table (Consolidates Initial Assessment, Dev Assessment, LEST, TDSC, Denver II, M-CHAT, VSMS, TABC, and Growth Charts)
CREATE TABLE IF NOT EXISTS `therapy_overall_summary` (
    `summary_slno` INT AUTO_INCREMENT PRIMARY KEY,
    `pt_no` VARCHAR(50) NOT NULL,
    `assessment_date` DATE NOT NULL,
    `overall_summary` LONGTEXT DEFAULT NULL,
    `create_date` DATETIME DEFAULT CURRENT_TIMESTAMP,
    `created_by` INT DEFAULT NULL,
    `last_edited_date` DATETIME DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
    `last_edited_by` INT DEFAULT NULL,
    KEY `idx_pt_no` (`pt_no`),
    KEY `idx_assessment_date` (`assessment_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;







