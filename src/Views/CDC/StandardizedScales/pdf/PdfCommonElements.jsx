import React from 'react';
import { View, Text } from '@react-pdf/renderer';
import { commonPdfStyles } from './commonPdfStyles';

/**
 * Reusable Standardized Header for CDC Clinical PDF reports.
 */
export const PdfHospitalHeader = ({
  hospitalName = 'TRAVANCORE MEDICAL COLLEGE HOSPITAL',
  departmentName = 'Child Development Centre (CDC) — Department of Developmental Pediatrics',
  title,
  docCode
}) => (
  <View style={commonPdfStyles.headerContainer}>
    <Text style={commonPdfStyles.hospitalName}>{hospitalName}</Text>
    <Text style={commonPdfStyles.hospitalSubtitle}>{departmentName}</Text>
    {title && <Text style={commonPdfStyles.formTitle}>{title}</Text>}
    {docCode && <Text style={commonPdfStyles.docCode}>Doc Ref: {docCode}</Text>}
  </View>
);

/**
 * Reusable 6-cell patient demographics metadata grid for CDC PDF reports.
 */
export const PdfPatientMetaGrid = ({ demo = {}, extraFields = [] }) => {
  const ageDisplay = demo.ageDisplay
    ? demo.ageDisplay
    : demo.ageMonths
      ? `${demo.ageMonths} mos`
      : demo.age
        ? demo.age
        : 'N/A';

  return (
    <View style={commonPdfStyles.metaGrid}>
      <View style={commonPdfStyles.metaItem}>
        <Text style={commonPdfStyles.metaLabel}>Child Name:</Text>
        <Text style={commonPdfStyles.metaValue}>{demo.name || demo.ptc_ptname || 'N/A'}</Text>
      </View>
      <View style={commonPdfStyles.metaItem}>
        <Text style={commonPdfStyles.metaLabel}>MRD No:</Text>
        <Text style={commonPdfStyles.metaValue}>{demo.mrdNo || demo.pt_no || 'N/A'}</Text>
      </View>
      <View style={commonPdfStyles.metaItem}>
        <Text style={commonPdfStyles.metaLabel}>Date of Birth:</Text>
        <Text style={commonPdfStyles.metaValue}>{demo.dob || demo.ptd_dob || 'N/A'}</Text>
      </View>
      <View style={commonPdfStyles.metaItem}>
        <Text style={commonPdfStyles.metaLabel}>EDD:</Text>
        <Text style={commonPdfStyles.metaValue}>{demo.edd || demo.ptd_edd || 'N/A'}</Text>
      </View>
      <View style={commonPdfStyles.metaItem}>
        <Text style={commonPdfStyles.metaLabel}>Assessment Date:</Text>
        <Text style={commonPdfStyles.metaValue}>{demo.date || demo.assessment_date || 'N/A'}</Text>
      </View>
      <View style={commonPdfStyles.metaItem}>
        <Text style={commonPdfStyles.metaLabel}>Age:</Text>
        <Text style={commonPdfStyles.metaValue}>{ageDisplay}</Text>
      </View>
      <View style={commonPdfStyles.metaItem}>
        <Text style={commonPdfStyles.metaLabel}>Gender / Informant:</Text>
        <Text style={commonPdfStyles.metaValue}>
          {[demo.gender || demo.ptc_sex, demo.informant].filter(Boolean).join(' / ') || 'N/A'}
        </Text>
      </View>

      {/* Optional additional custom items */}
      {extraFields.map((f, i) => (
        <View key={i} style={commonPdfStyles.metaItem}>
          <Text style={commonPdfStyles.metaLabel}>{f.label}:</Text>
          <Text style={commonPdfStyles.metaValue}>{f.value || 'N/A'}</Text>
        </View>
      ))}
    </View>
  );
};

/**
 * Reusable Score & Interpretation Banner.
 */
export const PdfScoreBanner = ({ leftText, rightText, style = {} }) => (
  <View style={[commonPdfStyles.scoreBanner, style]}>
    <Text style={commonPdfStyles.scoreBannerText}>{leftText}</Text>
    {rightText && <Text style={commonPdfStyles.scoreBannerText}>{rightText}</Text>}
  </View>
);

/**
 * Reusable Clinical Remarks section box.
 */
export const PdfRemarksSection = ({ remarks, title = 'Clinical Observations & Recommendations' }) => (
  <View>
    <Text style={commonPdfStyles.sectionTitle}>{title}</Text>
    <View style={commonPdfStyles.remarksBox}>
      <Text style={commonPdfStyles.remarksText}>{remarks || 'No specific clinical remarks noted.'}</Text>
    </View>
  </View>
);

/**
 * Reusable Signature & Sign-off footer block for CDC PDF reports.
 */
export const PdfSignatureFooter = ({
  examinerName = '',
  examinerTitle = 'Developmental Therapist / Clinician',
  signature = '',
  date = '',
  supervisorTitle = 'Consultant Developmental Pediatrician'
}) => (
  <View style={commonPdfStyles.footerGrid}>
    <View style={commonPdfStyles.signatureBlock}>
      <View style={commonPdfStyles.signatureLine} />
      <Text style={commonPdfStyles.signatureLabel}>{examinerTitle}</Text>
      {examinerName && <Text style={commonPdfStyles.signatureName}>{examinerName}</Text>}
      {signature && <Text style={{ fontSize: 8, fontStyle: 'italic', color: '#475569' }}>Signed: {signature}</Text>}
    </View>
    <View style={commonPdfStyles.signatureBlock}>
      <View style={commonPdfStyles.signatureLine} />
      <Text style={commonPdfStyles.signatureLabel}>{supervisorTitle}</Text>
      <Text style={commonPdfStyles.signatureName}>Department of CDC</Text>
      {date && <Text style={{ fontSize: 7.5, color: '#64748b', marginTop: 1 }}>Date: {date}</Text>}
    </View>
  </View>
);
