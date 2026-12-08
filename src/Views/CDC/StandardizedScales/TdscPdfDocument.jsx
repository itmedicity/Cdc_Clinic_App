import React from 'react';
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';
import { commonPdfStyles } from './pdf/commonPdfStyles';
import { PdfHospitalHeader, PdfPatientMetaGrid, PdfScoreBanner } from './pdf/PdfCommonElements';

const styles = StyleSheet.create({
  colNum: {
    width: '8%',
    textAlign: 'center',
    fontSize: 8.5,
    paddingHorizontal: 4
  },
  colName: {
    width: '62%',
    fontSize: 8.5,
    paddingHorizontal: 6
  },
  colAge: {
    width: '15%',
    textAlign: 'center',
    fontSize: 8.5,
    color: '#475569',
    paddingHorizontal: 4
  },
  colScore: {
    width: '15%',
    textAlign: 'center',
    fontSize: 8.5,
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
  }
});

export default function TdscPdfDocument({ demo, items, scores, delayReasons = {}, totalPassed, testResult, remarks, examinerName, signature }) {
  return (
    <Document>
      <Page size="A4" style={commonPdfStyles.page}>

        {/* REUSABLE HEADER */}
        <PdfHospitalHeader
          title={items.length <= 25 && items[0]?.start >= 36 ? "TRIVANDRUM DEVELOPMENTAL SCREENING CHART (TDSC 3-6y) REPORT" : "TRIVANDRUM DEVELOPMENTAL SCREENING CHART (TDSC 0-3y) REPORT"}
          docCode={items.length <= 25 && items[0]?.start >= 36 ? "TMCH/CDC/TDSC/005" : "TMCH/CDC/TDSC/004"}
        />

        {/* REUSABLE PATIENT METADATA */}
        <PdfPatientMetaGrid demo={demo} />

        {/* REUSABLE SCORE BANNER */}
        <PdfScoreBanner
          leftText={`TDSC Total Items Achieved: ${totalPassed} / ${items.length}`}
          rightText={`Interpretation: ${testResult || 'Developmentally Assessed'}`}
        />

        {/* ITEMS TABLE */}
        <Text style={commonPdfStyles.sectionTitle}>{items.length <= 25 && items[0]?.start >= 36 ? 'TDSC 24 Milestone Items (3–6 Years) Assessment Summary' : 'TDSC 27 Milestone Items Assessment Summary'}</Text>
        <View style={commonPdfStyles.table}>
          <View style={commonPdfStyles.tableHeader}>
            <Text style={styles.colNum}>#</Text>
            <Text style={styles.colName}>Developmental Milestone Item</Text>
            <Text style={styles.colAge}>Age Span</Text>
            <Text style={styles.colScore}>Score</Text>
          </View>

          {items.map((item) => {
            const sc = scores ? scores[item.id] : '—';
            let scoreStyle = {};
            if (sc === 'P') scoreStyle = styles.passText;
            else if (sc === 'F') scoreStyle = styles.failText;
            else if (sc === 'R') scoreStyle = styles.refuseText;

            const delayReason = delayReasons ? delayReasons[item.id] : null;

            return (
              <View key={item.id} style={commonPdfStyles.tableRow}>
                <Text style={styles.colNum}>{item.id}</Text>
                <View style={styles.colName}>
                  <Text>{item.name}</Text>
                  {sc === 'F' && delayReason ? (
                    <Text style={{ fontSize: 7, color: '#dc2626', fontStyle: 'italic', marginTop: 2 }}>
                      Reason for Delay: {delayReason}
                    </Text>
                  ) : null}
                </View>
                <Text style={styles.colAge}>{item.start}–{item.end}m</Text>
                <Text style={[styles.colScore, scoreStyle]}>
                  {sc === 'P' ? 'Pass (P)' : sc === 'F' ? 'Fail (F)' : sc === 'R' ? 'Refused (R)' : '—'}
                </Text>
              </View>
            );
          })}
        </View>

        {/* REMARKS & SIGNATURE */}
        {remarks && (
          <View>
            <Text style={commonPdfStyles.sectionTitle}>Clinical Observations & Recommendations</Text>
            <View style={commonPdfStyles.remarksBox}>
              <Text style={{ fontSize: 8.5 }}>{remarks}</Text>
            </View>
          </View>
        )}

        <View style={commonPdfStyles.footerGrid}>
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
