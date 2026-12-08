import React from 'react';
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';
import { commonPdfStyles } from './pdf/commonPdfStyles';
import { PdfHospitalHeader, PdfPatientMetaGrid, PdfScoreBanner } from './pdf/PdfCommonElements';

const styles = StyleSheet.create({
  colSector: {
    width: '22%',
    fontSize: 8,
    fontWeight: 'bold',
    color: '#0F766E',
    paddingHorizontal: 4
  },
  colName: {
    width: '46%',
    fontSize: 8,
    paddingHorizontal: 6
  },
  colAge: {
    width: '16%',
    textAlign: 'center',
    fontSize: 8,
    color: '#475569',
    paddingHorizontal: 4
  },
  colScore: {
    width: '16%',
    textAlign: 'center',
    fontSize: 8,
    fontWeight: 'bold',
    paddingHorizontal: 4
  },
  passText: {
    color: '#16a34a'
  },
  failText: {
    color: '#dc2626'
  },
  refuseText: {
    color: '#d97706'
  },
  unassessedText: {
    color: '#94a3b8'
  }
});

export default function DenverIIPdfDocument({ demo, sectors, scores = {}, testResult, remarks, examinerName, signature }) {
  // Aggregate items across all sectors
  const allItems = [];
  if (sectors) {
    Object.keys(sectors).forEach(secKey => {
      const sec = sectors[secKey];
      (sec.items || []).forEach(item => {
        allItems.push({
          ...item,
          sectorName: sec.title
        });
      });
    });
  }

  // Count assessed scores
  const assessedItems = allItems.filter(item => scores[item.id] && scores[item.id] !== 'NO' && scores[item.id] !== 'N/O');
  const itemsToDisplay = assessedItems.length > 0 ? assessedItems : allItems;
  const passedCount = Object.values(scores).filter(s => s === 'P').length;
  const failedCount = Object.values(scores).filter(s => s === 'F').length;

  return (
    <Document>
      <Page size="A4" style={commonPdfStyles.page} wrap>

        {/* REUSABLE HEADER */}
        <PdfHospitalHeader
          title="DENVER II (DDST) DEVELOPMENTAL SCREENING REPORT"
          docCode="TMCH/CDC/DDST/008"
        />

        {/* REUSABLE PATIENT METADATA */}
        <PdfPatientMetaGrid demo={demo} />

        {/* REUSABLE SCORE BANNER */}
        <PdfScoreBanner
          leftText={`Passed: ${passedCount} | Delays/Failed: ${failedCount} | Total Assessed: ${assessedItems.length}`}
          rightText={`Denver II Result: ${testResult || 'Normal Development'}`}
        />

        {/* ITEMS EVALUATION TABLE */}
        <Text style={commonPdfStyles.sectionTitle}>
          {assessedItems.length > 0 ? 'Assessed Denver II Milestone Items' : 'Denver II 4-Sector Developmental Milestones'}
        </Text>
        <View style={commonPdfStyles.table}>
          <View style={commonPdfStyles.tableHeader}>
            <Text style={styles.colSector}>Sector</Text>
            <Text style={styles.colName}>Milestone Item</Text>
            <Text style={styles.colAge}>Norm Age</Text>
            <Text style={styles.colScore}>Score</Text>
          </View>

          {itemsToDisplay.map((item) => {
            const sc = scores[item.id] || 'NO';
            let scoreStyle = styles.unassessedText;
            let label = 'Unassessed';

            if (sc === 'P') {
              scoreStyle = styles.passText;
              label = 'Pass (P)';
            } else if (sc === 'F') {
              scoreStyle = styles.failText;
              label = 'Fail (F)';
            } else if (sc === 'R') {
              scoreStyle = styles.refuseText;
              label = 'Refused (R)';
            }

            return (
              <View key={item.id} style={commonPdfStyles.tableRow} wrap={false}>
                <Text style={styles.colSector}>{item.sectorName}</Text>
                <Text style={styles.colName}>{item.name}</Text>
                <Text style={styles.colAge}>{item.start || item.p25}–{item.end || item.p90}m</Text>
                <Text style={[styles.colScore, scoreStyle]}>{label}</Text>
              </View>
            );
          })}
        </View>

        {/* REMARKS & SIGNATURE */}
        {remarks && (
          <View wrap={false} style={{ marginTop: 8 }}>
            <Text style={commonPdfStyles.sectionTitle}>Clinical Impressions & Sector Observations</Text>
            <View style={commonPdfStyles.remarksBox}>
              <Text style={{ fontSize: 8.5 }}>{remarks}</Text>
            </View>
          </View>
        )}

        <View style={commonPdfStyles.footerGrid} wrap={false}>
          <View style={commonPdfStyles.signatureBlock}>
            <Text style={{ fontSize: 8, color: '#666', marginBottom: 20 }}>Parent / Guardian Signature</Text>
            <View style={commonPdfStyles.signatureLine} />
          </View>
          <View style={commonPdfStyles.signatureBlock}>
            <Text style={{ fontSize: 8, color: '#666', marginBottom: 16 }}>{examinerName || 'Assessing Clinician'}</Text>
            <View style={commonPdfStyles.signatureLine} />
            <Text style={{ fontSize: 8, fontWeight: 'bold' }}>{signature || 'Digital Signature'}</Text>
          </View>
        </View>

      </Page>
    </Document>
  );
}
