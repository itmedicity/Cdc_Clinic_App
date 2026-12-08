import React from 'react';
import {
  Document, Page, Text, View, StyleSheet
} from '@react-pdf/renderer';

// ==========================================
// 1. REACT-PDF STYLESHEET
// ==========================================
const styles = StyleSheet.create({
  page: {
    padding: 24,
    fontSize: 9,
    fontFamily: 'Helvetica',
    color: '#1a1a1a',
    backgroundColor: '#ffffff'
  },
  headerContainer: {
    textAlign: 'center',
    marginBottom: 10
  },
  hospitalName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0d3b66',
    textAlign: 'center',
    marginBottom: 2
  },
  hospitalSubtitle: {
    fontSize: 8.5,
    color: '#555555',
    textAlign: 'center',
    marginBottom: 6
  },
  titleBadge: {
    backgroundColor: '#f4f6f8',
    borderWidth: 1,
    borderColor: '#000000',
    paddingVertical: 4,
    paddingHorizontal: 12,
    alignSelf: 'center',
    borderRadius: 3
  },
  titleBadgeText: {
    fontSize: 9.5,
    fontWeight: 'bold',
    color: '#111111',
    textAlign: 'center'
  },
  scoreBanner: {
    borderWidth: 1.5,
    borderColor: '#000000',
    backgroundColor: '#fafafa',
    padding: 6,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderRadius: 3
  },
  scoreBannerText: {
    fontSize: 9,
    fontWeight: 'bold'
  },
  scoreHighlight: {
    fontSize: 10,
    fontWeight: 'bold',
    textDecoration: 'underline'
  },
  table: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#000000',
    marginBottom: 10
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#000000',
    minHeight: 18,
    alignItems: 'center'
  },
  tableHeaderRow: {
    flexDirection: 'row',
    backgroundColor: '#f0f0f0',
    borderBottomWidth: 1,
    borderBottomColor: '#000000',
    minHeight: 20,
    alignItems: 'center'
  },
  tableCellHeader: {
    fontWeight: 'bold',
    fontSize: 8.5,
    padding: 3,
    color: '#000000'
  },
  tableCell: {
    fontSize: 8.5,
    padding: 4
  },
  bgHeaderCell: {
    backgroundColor: '#f8fafc',
    fontWeight: 'bold'
  },
  instructionsBox: {
    borderWidth: 1,
    borderColor: '#000000',
    padding: 6,
    marginBottom: 10,
    backgroundColor: '#fcfcfc',
    borderRadius: 3
  },
  instructionsText: {
    fontSize: 7.5,
    fontStyle: 'italic',
    textAlign: 'center',
    lineHeight: 1.3
  },
  questionText: {
    fontSize: 8.5,
    fontWeight: 'bold',
    color: '#000000'
  },
  exampleText: {
    fontSize: 7.5,
    fontStyle: 'italic',
    color: '#444444',
    marginTop: 1
  },
  yesTextPass: {
    fontWeight: 'bold',
    color: '#10ac84',
    fontSize: 9
  },
  yesTextRisk: {
    fontWeight: 'bold',
    color: '#d63031',
    fontSize: 9
  },
  noTextPass: {
    fontWeight: 'bold',
    color: '#10ac84',
    fontSize: 9
  },
  noTextRisk: {
    fontWeight: 'bold',
    color: '#d63031',
    fontSize: 9
  },
  footerGrid: {
    flexDirection: 'row',
    justifycontent: 'space-between',
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1.5,
    borderTopColor: '#000000'
  },
  remarksCol: {
    width: '62%'
  },
  sigBox: {
    width: '35%',
    borderWidth: 1,
    borderColor: '#000000',
    padding: 6,
    borderRadius: 3
  },
  sigRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 3
  },
  docCodeFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: '#000000'
  },
  docCodeText: {
    fontSize: 7,
    fontWeight: 'bold'
  }
});

// ==========================================
// 2. REACT-PDF DOCUMENT COMPONENT
// ==========================================
export default function MChatPdfDocument({ demo, responses, scoring, items }) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>

        {/* Hospital Header */}
        <View style={styles.headerContainer}>
          <Text style={styles.hospitalName}>Travancore Medical College Hospital</Text>
          <Text style={styles.hospitalSubtitle}>A Unit of Quilon Medical Trust</Text>
          <View style={styles.titleBadge}>
            <Text style={styles.titleBadgeText}>
              MODIFIED CHECKLIST FOR AUTISM IN TODDLERS REVISED [M-CHAT-R™]
            </Text>
          </View>
        </View>

        {/* Scorecard Summary Banner */}
        <View style={styles.scoreBanner}>
          <Text style={styles.scoreBannerText}>
            RISK SCORE: <Text style={styles.scoreHighlight}>{scoring.totalRiskCount} / 20</Text>
          </Text>
          <Text style={styles.scoreBannerText}>
            CATEGORY: <Text style={styles.scoreHighlight}>{scoring.riskTitle}</Text>
          </Text>
          <Text style={styles.scoreBannerText}>
            DATE: {demo.date}
          </Text>
        </View>

        {/* Demographics Table */}
        <View style={styles.table}>
          {/* Row 1 */}
          <View style={styles.tableRow}>
            <View style={[{ width: '12%', borderRightWidth: 1, borderRightColor: '#000' }, styles.bgHeaderCell]}>
              <Text style={styles.tableCellHeader}>Name</Text>
            </View>
            <View style={{ width: '38%', borderRightWidth: 1, borderRightColor: '#000' }}>
              <Text style={[styles.tableCell, { fontWeight: 'bold' }]}>{demo.name || '—'}</Text>
            </View>
            <View style={[{ width: '10%', borderRightWidth: 1, borderRightColor: '#000' }, styles.bgHeaderCell]}>
              <Text style={styles.tableCellHeader}>EDD</Text>
            </View>
            <View style={{ width: '20%', borderRightWidth: 1, borderRightColor: '#000' }}>
              <Text style={styles.tableCell}>{demo.edd || '—'}</Text>
            </View>
            <View style={[{ width: '8%', borderRightWidth: 1, borderRightColor: '#000' }, styles.bgHeaderCell]}>
              <Text style={styles.tableCellHeader}>Date</Text>
            </View>
            <View style={{ width: '12%' }}>
              <Text style={styles.tableCell}>{demo.date || '—'}</Text>
            </View>
          </View>

          {/* Row 2 */}
          <View style={styles.tableRow}>
            <View style={[{ width: '12%', borderRightWidth: 1, borderRightColor: '#000' }, styles.bgHeaderCell]}>
              <Text style={styles.tableCellHeader}>DOB</Text>
            </View>
            <View style={{ width: '38%', borderRightWidth: 1, borderRightColor: '#000' }}>
              <Text style={styles.tableCell}>{demo.dob || '—'}</Text>
            </View>
            <View style={[{ width: '10%', borderRightWidth: 1, borderRightColor: '#000' }, styles.bgHeaderCell]}>
              <Text style={styles.tableCellHeader}>Age</Text>
            </View>
            <View style={{ width: '20%', borderRightWidth: 1, borderRightColor: '#000' }}>
              <Text style={styles.tableCell}>{demo.age || '—'}</Text>
            </View>
            <View style={[{ width: '8%', borderRightWidth: 1, borderRightColor: '#000' }, styles.bgHeaderCell]}>
              <Text style={styles.tableCellHeader}>MRD No.</Text>
            </View>
            <View style={{ width: '12%' }}>
              <Text style={[styles.tableCell, { fontWeight: 'bold' }]}>{demo.mrdNo || '—'}</Text>
            </View>
          </View>

          {/* Row 3 */}
          <View style={[styles.tableRow, { borderBottomWidth: 0 }]}>
            <View style={[{ width: '12%', borderRightWidth: 1, borderRightColor: '#000' }, styles.bgHeaderCell]}>
              <Text style={styles.tableCellHeader}>Gender</Text>
            </View>
            <View style={{ width: '38%', borderRightWidth: 1, borderRightColor: '#000' }}>
              <Text style={styles.tableCell}>{demo.gender || '—'}</Text>
            </View>
            <View style={[{ width: '10%', borderRightWidth: 1, borderRightColor: '#000' }, styles.bgHeaderCell]}>
              <Text style={styles.tableCellHeader}>Informant</Text>
            </View>
            <View style={{ width: '40%' }}>
              <Text style={styles.tableCell}>{demo.informant || '—'}</Text>
            </View>
          </View>
        </View>

        {/* Instructions Box */}
        <View style={styles.instructionsBox}>
          <Text style={styles.instructionsText}>
            Please answer these questions about your child. Keep in mind how your child usually behaves.
            If you have seen your child do the behavior a few times, but he/she does not usually do it,
            then please answer No. Please tick (✓) Yes or No for every question. Thank you very much.
          </Text>
        </View>

        {/* Questions Table */}
        <View style={styles.table}>
          <View style={styles.tableHeaderRow}>
            <View style={{ width: '8%', borderRightWidth: 1, borderRightColor: '#000' }}>
              <Text style={[styles.tableCellHeader, { textAlign: 'center' }]}>SL. NO.</Text>
            </View>
            <View style={{ width: '66%', borderRightWidth: 1, borderRightColor: '#000' }}>
              <Text style={styles.tableCellHeader}>ITEMS</Text>
            </View>
            <View style={{ width: '13%', borderRightWidth: 1, borderRightColor: '#000' }}>
              <Text style={[styles.tableCellHeader, { textAlign: 'center' }]}>YES</Text>
            </View>
            <View style={{ width: '13%' }}>
              <Text style={[styles.tableCellHeader, { textAlign: 'center' }]}>NO</Text>
            </View>
          </View>

          {items.map((item, idx) => {
            const currentVal = responses[item.id];
            const isAnswered = currentVal !== null && currentVal !== undefined;
            const isAtRisk = isAnswered && currentVal === item.atRiskValue;
            const isLast = idx === items.length - 1;

            const isYes = currentVal === true;
            const isNo = currentVal === false;

            return (
              <View
                key={item.id}
                style={[
                  styles.tableRow,
                  {
                    backgroundColor: isAtRisk ? '#fff0f0' : '#ffffff',
                    borderBottomWidth: isLast ? 0 : 1
                  }
                ]}
              >
                <View style={{ width: '8%', borderRightWidth: 1, borderRightColor: '#000' }}>
                  <Text style={[styles.tableCell, { textAlign: 'center', fontWeight: 'bold' }]}>{item.id}</Text>
                </View>
                <View style={{ width: '66%', borderRightWidth: 1, borderRightColor: '#000', paddingVertical: 3 }}>
                  <Text style={styles.questionText}>{item.question}</Text>
                  {item.example && (
                    <Text style={styles.exampleText}>({item.example})</Text>
                  )}
                </View>
                <View style={{ width: '13%', borderRightWidth: 1, borderRightColor: '#000' }}>
                  {isYes && (
                    <Text style={[item.atRiskValue === true ? styles.yesTextRisk : styles.yesTextPass, { textAlign: 'center' }]}>
                      YES {item.atRiskValue === true ? '(Risk)' : ''}
                    </Text>
                  )}
                </View>
                <View style={{ width: '13%' }}>
                  {isNo && (
                    <Text style={[item.atRiskValue === false ? styles.noTextRisk : styles.noTextPass, { textAlign: 'center' }]}>
                      NO {item.atRiskValue === false ? '(Risk)' : ''}
                    </Text>
                  )}
                </View>
              </View>
            );
          })}
        </View>

        {/* Examiner Sign-off & Remarks */}
        <View style={styles.footerGrid}>
          <View style={styles.remarksCol}>
            <Text style={{ fontWeight: 'bold', fontSize: 8.5, marginBottom: 2 }}>
              Examiner Remarks & Clinical Notes:
            </Text>
            <Text style={{ fontStyle: 'italic', fontSize: 8, color: '#333333', marginBottom: 6 }}>
              {demo.clinicalNotes || 'No specific examiner remarks recorded.'}
            </Text>
            <Text style={{ fontWeight: 'bold', fontSize: 8, marginBottom: 1 }}>
              Clinical Recommendation:
            </Text>
            <Text style={{ fontSize: 7.5, color: '#444444' }}>
              {scoring.recommendation}
            </Text>
          </View>

          <View style={styles.sigBox}>
            <View style={styles.sigRow}>
              <Text style={{ fontSize: 8 }}>Examiner:</Text>
              <Text style={{ fontSize: 8, fontWeight: 'bold' }}>{demo.examinerName || '—'}</Text>
            </View>
            <View style={styles.sigRow}>
              <Text style={{ fontSize: 8 }}>Signature:</Text>
              <Text style={{ fontSize: 8, fontStyle: 'italic' }}>{demo.signature || '—'}</Text>
            </View>
            <View style={styles.sigRow}>
              <Text style={{ fontSize: 8 }}>Time:</Text>
              <Text style={{ fontSize: 8, fontWeight: 'bold' }}>{demo.time || '—'}</Text>
            </View>
          </View>
        </View>

        {/* Document Footer Code */}
        <View style={styles.docCodeFooter}>
          <Text style={styles.docCodeText}>TMCH/CDC/CHT/021</Text>
          <Text style={styles.docCodeText}>Form Version: 04/2024_Ver01</Text>
        </View>

      </Page>
    </Document>
  );
}
