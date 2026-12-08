import React from 'react';
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';

const styles = StyleSheet.create({
  page: {
    padding: 25,
    fontFamily: 'Helvetica',
    fontSize: 8,
    color: '#1E293B',
    backgroundColor: '#FFFFFF'
  },
  header: {
    borderBottomWidth: 1,
    borderBottomColor: '#000000',
    paddingBottom: 6,
    marginBottom: 8
  },
  hospitalTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#0F172A',
    textTransform: 'uppercase'
  },
  subHeader: {
    fontSize: 7,
    color: '#475569',
    marginTop: 1
  },
  formTitle: {
    fontSize: 11,
    fontWeight: 'bold',
    textAlign: 'center',
    marginTop: 4,
    marginBottom: 4,
    padding: 3,
    backgroundColor: '#E2E8F0',
    borderRadius: 2
  },
  demoTable: {
    borderWidth: 1,
    borderColor: '#94A3B8',
    marginBottom: 8,
    borderRadius: 2
  },
  demoRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#CBD5E1',
    minHeight: 16,
    alignItems: 'center'
  },
  demoCellLabel: {
    width: '14%',
    fontWeight: 'bold',
    backgroundColor: '#F1F5F9',
    padding: 3,
    fontSize: 7.5
  },
  demoCellValue: {
    width: '19%',
    padding: 3,
    fontSize: 7.5
  },
  sectionTitle: {
    backgroundColor: '#1E293B',
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 8.5,
    padding: 4,
    marginTop: 6,
    marginBottom: 2
  },
  itemTable: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    marginBottom: 6
  },
  tableHeaderRow: {
    flexDirection: 'row',
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: '#94A3B8',
    alignItems: 'center',
    fontWeight: 'bold'
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    alignItems: 'center',
    minHeight: 15
  },
  colCode: { width: '5%', textAlign: 'center', fontWeight: 'bold' },
  colDesc: { width: '55%', paddingLeft: 4, paddingRight: 4 },
  colRating: { width: '10%', textAlign: 'center' },
  colScore: { width: '10%', textAlign: 'center', fontWeight: 'bold' },
  checkedBox: {
    fontWeight: 'bold',
    color: '#0F172A'
  },
  scoringCard: {
    borderWidth: 1,
    borderColor: '#0F172A',
    borderRadius: 3,
    padding: 6,
    marginTop: 8,
    backgroundColor: '#F8FAFC'
  },
  scoreRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 3
  },
  scoreTitle: {
    fontSize: 9,
    fontWeight: 'bold'
  },
  scoreVal: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#0F172A'
  },
  interpText: {
    fontSize: 8,
    fontWeight: 'bold',
    marginTop: 2
  },
  footer: {
    position: 'absolute',
    bottom: 20,
    left: 25,
    right: 25,
    borderTopWidth: 1,
    borderTopColor: '#CBD5E1',
    paddingTop: 4,
    flexDirection: 'row',
    justifyContent: 'space-between',
    fontSize: 7,
    color: '#64748B'
  }
});

export default function TabcPdfDocument({ demo, responses, totalScore, severityInfo, items }) {
  const getRatingMark = (itemId, targetVal) => {
    return responses[itemId] === targetVal ? '✓' : '';
  };

  const getScoreVal = (itemId) => {
    return responses[itemId] ? responses[itemId] : '-';
  };

  const sections = [
    { title: '1. SOCIAL INTERACTION', prefix: '1' },
    { title: '2. COMMUNICATION', prefix: '2' },
    { title: '3. BEHAVIORAL CHARACTERISTICS', prefix: '3' },
    { title: '4. SENSORY INTEGRATION', prefix: '4' }
  ];

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.hospitalTitle}>Travancore Medical College Hospital</Text>
          <Text style={styles.subHeader}>A Unit of Quilon Medical Trust | Child Development Centre (CDC)</Text>
          <Text style={styles.formTitle}>TRIVANDRUM AUTISM BEHAVIORAL CHECKLIST (TABC)</Text>
        </View>

        {/* Demographics Grid */}
        <View style={styles.demoTable}>
          <View style={styles.demoRow}>
            <Text style={styles.demoCellLabel}>Name:</Text>
            <Text style={styles.demoCellValue}>{demo.name || '-'}</Text>
            <Text style={styles.demoCellLabel}>EDD:</Text>
            <Text style={styles.demoCellValue}>{demo.edd || '-'}</Text>
            <Text style={styles.demoCellLabel}>Date:</Text>
            <Text style={styles.demoCellValue}>{demo.date || '-'}</Text>
          </View>
          <View style={{ ...styles.demoRow, borderBottomWidth: 0 }}>
            <Text style={styles.demoCellLabel}>DOB:</Text>
            <Text style={styles.demoCellValue}>{demo.dob || '-'}</Text>
            <Text style={styles.demoCellLabel}>Age:</Text>
            <Text style={styles.demoCellValue}>{demo.chronoAgeYrs ? `${demo.chronoAgeYrs} yrs (${demo.chronoAgeMo} mo)` : '-'}</Text>
            <Text style={styles.demoCellLabel}>MRD No:</Text>
            <Text style={styles.demoCellValue}>{demo.mrdNo || '-'}</Text>
          </View>
        </View>

        {/* Items Table per Section */}
        {sections.map(sec => {
          const secItems = items.filter(it => it.section === sec.prefix);
          return (
            <View key={sec.prefix}>
              <Text style={styles.sectionTitle}>{sec.title}</Text>
              <View style={styles.itemTable}>
                <View style={styles.tableHeaderRow}>
                  <Text style={styles.colCode}>#</Text>
                  <Text style={styles.colDesc}>Item Description</Text>
                  <Text style={styles.colRating}>Never (1)</Text>
                  <Text style={styles.colRating}>Sometimes (2)</Text>
                  <Text style={styles.colRating}>Often (3)</Text>
                  <Text style={styles.colRating}>Always (4)</Text>
                  <Text style={styles.colScore}>Score</Text>
                </View>
                {secItems.map(it => (
                  <View key={it.id} style={styles.tableRow}>
                    <Text style={styles.colCode}>{it.code}</Text>
                    <Text style={styles.colDesc}>{it.title}</Text>
                    <Text style={{ ...styles.colRating, ...styles.checkedBox }}>{getRatingMark(it.id, 1)}</Text>
                    <Text style={{ ...styles.colRating, ...styles.checkedBox }}>{getRatingMark(it.id, 2)}</Text>
                    <Text style={{ ...styles.colRating, ...styles.checkedBox }}>{getRatingMark(it.id, 3)}</Text>
                    <Text style={{ ...styles.colRating, ...styles.checkedBox }}>{getRatingMark(it.id, 4)}</Text>
                    <Text style={styles.colScore}>{getScoreVal(it.id)}</Text>
                  </View>
                ))}
              </View>
            </View>
          );
        })}

        {/* Summary Card */}
        <View style={styles.scoringCard}>
          <View style={styles.scoreRow}>
            <Text style={styles.scoreTitle}>TOTAL TABC SCORE:</Text>
            <Text style={styles.scoreVal}>{totalScore} / 80</Text>
          </View>
          <Text style={styles.interpText}>
            CLASSIFICATION: {severityInfo.label.toUpperCase()} (Cut-off Range: 20-35 Non-Autistic, 36-43 Mild-Moderate, ≥44 Severe)
          </Text>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text>Form Code: TMCH/CDC/TABC/006 (04/2024_Ver01)</Text>
          <Text>Examiner: {demo.examinerName || 'Dr. CDC Consultant'}</Text>
          <Text>Page 1 of 1</Text>
        </View>
      </Page>
    </Document>
  );
}
