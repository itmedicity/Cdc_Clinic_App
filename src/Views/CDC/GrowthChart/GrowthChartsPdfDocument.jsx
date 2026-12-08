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
    marginBottom: 6,
    padding: 3,
    backgroundColor: '#E2E8F0',
    borderRadius: 2
  },
  demoTable: {
    borderWidth: 1,
    borderColor: '#94A3B8',
    marginBottom: 10,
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
    width: '15%',
    fontWeight: 'bold',
    backgroundColor: '#F1F5F9',
    padding: 3,
    fontSize: 7.5
  },
  demoCellValue: {
    width: '18%',
    padding: 3,
    fontSize: 7.5
  },
  vitalsGrid: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 12
  },
  vitalCard: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 3,
    padding: 5,
    backgroundColor: '#F8FAFC'
  },
  vitalLabel: {
    fontSize: 7,
    fontWeight: 'bold',
    color: '#475569',
    textTransform: 'uppercase',
    marginBottom: 2
  },
  vitalVal: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#0F172A',
    marginBottom: 2
  },
  vitalStatus: {
    fontSize: 6.5,
    color: '#10B981',
    fontWeight: 'bold'
  },
  sectionTitle: {
    backgroundColor: '#1E293B',
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 8.5,
    padding: 4,
    marginTop: 6,
    marginBottom: 4
  },
  table: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    marginBottom: 10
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
  colAge: { width: '20%', paddingLeft: 4, fontWeight: 'bold' },
  colVal: { width: '16%', textAlign: 'center' },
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

export default function GrowthChartsPdfDocument({
  plotter,
  computedBmi,
  parentHeightBmi,
  gender,
  ageCategory,
  hcData,
  parentVitals,
  liveMph,
  liveMphPercentile,
  examinerName = ''
}) {
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.hospitalTitle}>Travancore Medical College Hospital</Text>
          <Text style={styles.subHeader}>A Unit of Quilon Medical Trust | Child Development Centre (CDC)</Text>
          <Text style={styles.formTitle}>CHILD ANTHROPOMETRIC GROWTH & MPH PERCENTILE REPORT</Text>
        </View>

        {/* Demographics */}
        <View style={styles.demoTable}>
          <View style={styles.demoRow}>
            <Text style={styles.demoCellLabel}>Child Name:</Text>
            <Text style={styles.demoCellValue}>{plotter.name || '-'}</Text>
            <Text style={styles.demoCellLabel}>MRD No:</Text>
            <Text style={styles.demoCellValue}>{plotter.mrdNo || '-'}</Text>
            <Text style={styles.demoCellLabel}>Date:</Text>
            <Text style={styles.demoCellValue}>{new Date().toISOString().split('T')[0]}</Text>
          </View>
          <View style={styles.demoRow}>
            <Text style={styles.demoCellLabel}>Gender:</Text>
            <Text style={styles.demoCellValue}>{gender}</Text>
            <Text style={styles.demoCellLabel}>DOB:</Text>
            <Text style={styles.demoCellValue}>{plotter.dob || '-'}</Text>
            <Text style={styles.demoCellLabel}>EDD:</Text>
            <Text style={styles.demoCellValue}>{plotter.edd || '-'}</Text>
          </View>
          <View style={styles.demoRow}>
            <Text style={styles.demoCellLabel}>Age:</Text>
            <Text style={styles.demoCellValue}>{plotter.ageYears} yrs ({plotter.ageMonths} mo)</Text>
            <Text style={styles.demoCellLabel}>Category:</Text>
            <Text style={styles.demoCellValue}>0–18 Yrs (WHO 2006 & IAP 2015)</Text>
            <Text style={styles.demoCellLabel}>Calculated MPH:</Text>
            <Text style={{ ...styles.demoCellValue, fontWeight: 'bold', color: '#1E40AF' }}>
              {liveMph ? `${liveMph} cm (${liveMphPercentile})` : '-'}
            </Text>
          </View>
          <View style={{ ...styles.demoRow, borderBottomWidth: 0 }}>
            <Text style={styles.demoCellLabel}>Mother&apos;s Height:</Text>
            <Text style={styles.demoCellValue}>{parentVitals?.motherHeight ? `${parentVitals.motherHeight} cm` : '-'}</Text>
            <Text style={styles.demoCellLabel}>Father&apos;s Height:</Text>
            <Text style={styles.demoCellValue}>{parentVitals?.fatherHeight ? `${parentVitals.fatherHeight} cm` : '-'}</Text>
            <Text style={styles.demoCellLabel}>Assessment Date:</Text>
            <Text style={styles.demoCellValue}>{new Date().toISOString().split('T')[0]}</Text>
          </View>
        </View>

        {/* 5 Vitals Overview Grid including Dual BMIs */}
        <View style={styles.vitalsGrid}>
          <View style={{ ...styles.vitalCard, borderLeftWidth: 3, borderLeftColor: '#3B82F6' }}>
            <Text style={styles.vitalLabel}>Head Circ</Text>
            <Text style={styles.vitalVal}>{plotter.headCircCm} cm</Text>
            <Text style={styles.vitalStatus}>Normal</Text>
          </View>

          <View style={{ ...styles.vitalCard, borderLeftWidth: 3, borderLeftColor: '#10B981' }}>
            <Text style={styles.vitalLabel}>Height</Text>
            <Text style={styles.vitalVal}>{plotter.heightCm} cm</Text>
            <Text style={styles.vitalStatus}>Height-for-Age</Text>
          </View>

          <View style={{ ...styles.vitalCard, borderLeftWidth: 3, borderLeftColor: '#F59E0B' }}>
            <Text style={styles.vitalLabel}>Weight</Text>
            <Text style={styles.vitalVal}>{plotter.weightKg} kg</Text>
            <Text style={styles.vitalStatus}>Weight-for-Age</Text>
          </View>

          <View style={{ ...styles.vitalCard, borderLeftWidth: 3, borderLeftColor: '#2563EB' }}>
            <Text style={styles.vitalLabel}>1st Parents BMI</Text>
            <Text style={styles.vitalVal}>{parentHeightBmi ? `${parentHeightBmi} kg/m²` : '-'}</Text>
            <Text style={styles.vitalStatus}>Via Parents Height</Text>
          </View>

          <View style={{ ...styles.vitalCard, borderLeftWidth: 3, borderLeftColor: '#EC4899' }}>
            <Text style={styles.vitalLabel}>2nd Actual BMI</Text>
            <Text style={styles.vitalVal}>{computedBmi} kg/m²</Text>
            <Text style={styles.vitalStatus}>Via Patient Vitals</Text>
          </View>
        </View>

        {/* WHO / IAP Reference Table */}
        <Text style={styles.sectionTitle}>
          WHO 2006 & IAP 2015 COMBINED ANTHROPOMETRIC PERCENTILES ({gender}S — 0 TO 18 YEARS)
        </Text>
        <View style={styles.table}>
          <View style={styles.tableHeaderRow}>
            <Text style={styles.colAge}>Age Bracket</Text>
            <Text style={{ ...styles.colVal, color: '#DC2626' }}>3rd %</Text>
            <Text style={{ ...styles.colVal, color: '#F97316' }}>10th %</Text>
            <Text style={{ ...styles.colVal, color: '#10B981', fontWeight: 'bold' }}>50th Median</Text>
            <Text style={{ ...styles.colVal, color: '#F59E0B' }}>90th %</Text>
            <Text style={{ ...styles.colVal, color: '#B91C1C' }}>97th %</Text>
          </View>
          {(hcData || []).slice(0, 19).map((row) => (
            <View key={row.year !== undefined ? row.year : row.month} style={styles.tableRow}>
              <Text style={styles.colAge}>{row.year !== undefined ? (row.year === 0 ? 'Birth' : `${row.year} yrs`) : `${row.month} months`}</Text>
              <Text style={{ ...styles.colVal, color: '#DC2626' }}>{row.p3}</Text>
              <Text style={{ ...styles.colVal, color: '#F97316' }}>{row.p10 || row.p15 || '-'}</Text>
              <Text style={{ ...styles.colVal, color: '#10B981', fontWeight: 'bold' }}>{row.p50}</Text>
              <Text style={{ ...styles.colVal, color: '#F59E0B' }}>{row.p90 || row.p85 || '-'}</Text>
              <Text style={{ ...styles.colVal, color: '#B91C1C' }}>{row.p97}</Text>
            </View>
          ))}
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text>Document Code: TMCH/CDC/GROWTH/008 (04/2024_Ver01)</Text>
          <Text>Examiner: {examinerName || 'Dr. CDC Consultant'}</Text>
          <Text>Page 1 of 1</Text>
        </View>
      </Page>
    </Document>
  );
}
