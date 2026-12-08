import React from 'react';
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';

const styles = StyleSheet.create({
  page: {
    padding: 20,
    fontSize: 8.5,
    fontFamily: 'Helvetica',
    color: '#1a1a1a',
    backgroundColor: '#ffffff'
  },
  headerContainer: {
    textAlign: 'center',
    marginBottom: 8,
    borderBottomWidth: 1.5,
    borderBottomColor: '#0f4c81',
    paddingBottom: 6
  },
  hospitalName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#0f4c81',
    textAlign: 'center',
    marginBottom: 2
  },
  hospitalSubtitle: {
    fontSize: 8,
    color: '#444444',
    textAlign: 'center',
    marginBottom: 4
  },
  formTitle: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#111111',
    textAlign: 'center',
    backgroundColor: '#f0f4f8',
    paddingVertical: 3,
    paddingHorizontal: 10,
    borderRadius: 3,
    alignSelf: 'center',
    marginBottom: 2
  },
  docCode: {
    fontSize: 7,
    color: '#666666',
    textAlign: 'right',
    marginTop: 2
  },
  metaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    borderWidth: 1,
    borderColor: '#cccccc',
    borderRadius: 4,
    padding: 6,
    marginBottom: 8,
    backgroundColor: '#fafafa'
  },
  metaItem: {
    width: '33.33%',
    marginBottom: 4,
    flexDirection: 'row'
  },
  metaLabel: {
    fontWeight: 'bold',
    color: '#333333',
    marginRight: 4,
    fontSize: 8
  },
  metaValue: {
    color: '#111111',
    fontSize: 8
  },
  scoreCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderWidth: 1.5,
    borderColor: '#0f4c81',
    backgroundColor: '#eef6fc',
    borderRadius: 4,
    padding: 8,
    marginBottom: 8
  },
  scoreItem: {
    alignItems: 'center',
    width: '30%'
  },
  scoreTitle: {
    fontSize: 7.5,
    color: '#0f4c81',
    fontWeight: 'bold',
    textTransform: 'uppercase',
    marginBottom: 2
  },
  scoreValue: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#0d3b66'
  },
  scoreSub: {
    fontSize: 7,
    color: '#555555',
    marginTop: 1
  },
  sectionTitle: {
    fontSize: 9.5,
    fontWeight: 'bold',
    color: '#0f4c81',
    backgroundColor: '#e2edf7',
    padding: 4,
    borderRadius: 3,
    marginBottom: 4,
    marginTop: 4
  },
  profileTable: {
    borderWidth: 1,
    borderColor: '#cccccc',
    borderRadius: 3,
    marginBottom: 8,
    overflow: 'hidden'
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#eeeeee',
    paddingVertical: 3,
    paddingHorizontal: 6,
    alignItems: 'center'
  },
  tableHeaderRow: {
    backgroundColor: '#34495e',
    color: '#ffffff'
  },
  tableHeaderCell: {
    fontWeight: 'bold',
    color: '#ffffff',
    fontSize: 8
  },
  cellDomain: { width: '45%' },
  cellCode: { width: '15%', textAlign: 'center' },
  cellSA: { width: '20%', textAlign: 'center' },
  cellSQ: { width: '20%', textAlign: 'center' },

  itemGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between'
  },
  itemColumn: {
    width: '32%',
    borderWidth: 1,
    borderColor: '#dddddd',
    borderRadius: 3,
    marginBottom: 6,
    overflow: 'hidden'
  },
  ageHeader: {
    backgroundColor: '#2c3e50',
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 7.5,
    padding: 3,
    textAlign: 'center'
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 2,
    paddingHorizontal: 4,
    borderBottomWidth: 0.5,
    borderBottomColor: '#f0f0f0'
  },
  itemNum: {
    width: '18%',
    fontWeight: 'bold',
    fontSize: 7.5,
    color: '#333333'
  },
  itemName: {
    width: '65%',
    fontSize: 7,
    color: '#222222'
  },
  itemStatus: {
    width: '17%',
    textAlign: 'center',
    fontWeight: 'bold',
    fontSize: 8
  },
  passText: { color: '#2e7d32' },
  failText: { color: '#c62828' },
  untestedText: { color: '#9e9e9e' },

  footerContainer: {
    marginTop: 12,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#cccccc',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  signatureBox: {
    width: '40%',
    textAlign: 'center'
  },
  signatureLine: {
    borderBottomWidth: 1,
    borderBottomColor: '#666666',
    marginBottom: 3,
    height: 18
  },
  signatureText: {
    fontSize: 7.5,
    color: '#555555'
  }
});

export default function VsmsPdfDocument({ demo, responses, scoring, items, domains, profile }) {
  const ageGroups = [
    { label: '0 - 1 Years', min: 1, max: 17 },
    { label: '1 - 2 Years', min: 18, max: 26 },
    { label: '2 - 3 Years', min: 27, max: 34 },
    { label: '3 - 4 Years', min: 35, max: 44 },
    { label: '4 - 5 Years', min: 45, max: 51 },
    { label: '5 - 6 Years', min: 52, max: 56 },
    { label: '6 - 7 Years', min: 57, max: 61 },
    { label: '7 - 8 Years', min: 62, max: 65 },
    { label: '8 - 9 Years', min: 66, max: 70 },
    { label: '9 - 10 Years', min: 71, max: 74 },
    { label: '10 - 11 Years', min: 75, max: 77 },
    { label: '11 - 12 Years', min: 78, max: 81 },
    { label: '12 - 15 Years', min: 82, max: 89 }
  ];

  return (
    <Document title={`VSMS_Record_${demo.name || 'Patient'}_${demo.date}`}>
      <Page size="A4" style={styles.page}>
        <View style={styles.headerContainer}>
          <Text style={styles.hospitalName}>Travancore Medical College Hospital</Text>
          <Text style={styles.hospitalSubtitle}>A Unit of Quilon Medical Trust — Child Development Centre (CDC)</Text>
          <Text style={styles.formTitle}>VINELAND SOCIAL MATURITY SCALE (VSMS) RECORD SHEET</Text>
          <Text style={styles.docCode}>Doc Code: TMCH/CDC/VSMS/007 | Ver: 04/2024_Ver01</Text>
        </View>

        <View style={styles.metaGrid}>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Name:</Text>
            <Text style={styles.metaValue}>{demo.name || 'N/A'}</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>MRD No:</Text>
            <Text style={styles.metaValue}>{demo.mrdNo || 'N/A'}</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Gender:</Text>
            <Text style={styles.metaValue}>{demo.gender || 'N/A'}</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>DOB:</Text>
            <Text style={styles.metaValue}>{demo.dob || 'N/A'}</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>EDD:</Text>
            <Text style={styles.metaValue}>{demo.edd || 'N/A'}</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Exam Date:</Text>
            <Text style={styles.metaValue}>{demo.date || 'N/A'}</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Chrono Age:</Text>
            <Text style={styles.metaValue}>{demo.chronoAgeYrs || 0} yrs ({demo.chronoAgeMo || 0} mo)</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Informant:</Text>
            <Text style={styles.metaValue}>{demo.informant || 'Mother'}</Text>
          </View>
          <View style={styles.metaItem}>
            <Text style={styles.metaLabel}>Examiner:</Text>
            <Text style={styles.metaValue}>{demo.examinerName || 'CDC Specialist'}</Text>
          </View>
        </View>

        <View style={styles.scoreCard}>
          <View style={styles.scoreItem}>
            <Text style={styles.scoreTitle}>Total Raw Score</Text>
            <Text style={styles.scoreValue}>{scoring.totalScore} / 89</Text>
            <Text style={styles.scoreSub}>(Basal B: {scoring.basalScore || 0} + Credits)</Text>
          </View>
          <View style={styles.scoreItem}>
            <Text style={styles.scoreTitle}>Social Age (SA)</Text>
            <Text style={styles.scoreValue}>{scoring.saYears}y {scoring.saMonthsRem}m</Text>
            <Text style={styles.scoreSub}>({scoring.socialAgeMo} total months)</Text>
          </View>
          <View style={styles.scoreItem}>
            <Text style={styles.scoreTitle}>Social Quotient (SQ)</Text>
            <Text style={styles.scoreValue}>{scoring.sq}%</Text>
            <Text style={styles.scoreSub}>{scoring.category}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Social Maturity Profile (Domain-wise Breakdown)</Text>
        <View style={styles.profileTable}>
          <View style={[styles.tableRow, styles.tableHeaderRow]}>
            <Text style={[styles.cellDomain, styles.tableHeaderCell]}>Domain Name</Text>
            <Text style={[styles.cellCode, styles.tableHeaderCell]}>Code</Text>
            <Text style={[styles.cellSA, styles.tableHeaderCell]}>Domain SA</Text>
            <Text style={[styles.cellSQ, styles.tableHeaderCell]}>Domain SQ</Text>
          </View>
          {domains.map((dom) => {
            const prof = profile[dom.code] || { saMo: 0, sq: 0 };
            const saYrs = Math.floor(prof.saMo / 12);
            const saRem = (prof.saMo % 12).toFixed(1);
            return (
              <View key={dom.code} style={styles.tableRow}>
                <Text style={styles.cellDomain}>{dom.name}</Text>
                <Text style={styles.cellCode}>{dom.code}</Text>
                <Text style={styles.cellSA}>{saYrs}y {saRem}m</Text>
                <Text style={styles.cellSQ}>{prof.sq}%</Text>
              </View>
            );
          })}
        </View>

        <Text style={styles.sectionTitle}>Item Record Sheet (Items 1 to 61)</Text>
        <View style={styles.itemGrid}>
          {ageGroups.slice(0, 6).map((group) => {
            const groupItems = items.filter(it => it.id >= group.min && it.id <= group.max);
            return (
              <View key={group.label} style={styles.itemColumn}>
                <Text style={styles.ageHeader}>{group.label}</Text>
                {groupItems.map((it) => {
                  const val = responses[it.id];
                  const symbol = val === true ? '✓' : val === false ? '✗' : '—';
                  const styleSt = val === true ? styles.passText : val === false ? styles.failText : styles.untestedText;
                  return (
                    <View key={it.id} style={styles.itemRow}>
                      <Text style={styles.itemNum}>#{it.id}</Text>
                      <Text style={styles.itemName} numberOfLines={1}>{it.title}</Text>
                      <Text style={[styles.itemStatus, styleSt]}>{symbol}</Text>
                    </View>
                  );
                })}
              </View>
            );
          })}
        </View>
      </Page>

      <Page size="A4" style={styles.page}>
        <View style={styles.headerContainer}>
          <Text style={styles.hospitalName}>Travancore Medical College Hospital</Text>
          <Text style={styles.formTitle}>VSMS RECORD SHEET — PAGE 2 (ITEMS 62 TO 89)</Text>
        </View>

        <View style={styles.itemGrid}>
          {ageGroups.slice(6).map((group) => {
            const groupItems = items.filter(it => it.id >= group.min && it.id <= group.max);
            return (
              <View key={group.label} style={styles.itemColumn}>
                <Text style={styles.ageHeader}>{group.label}</Text>
                {groupItems.map((it) => {
                  const val = responses[it.id];
                  const symbol = val === true ? '✓' : val === false ? '✗' : '—';
                  const styleSt = val === true ? styles.passText : val === false ? styles.failText : styles.untestedText;
                  return (
                    <View key={it.id} style={styles.itemRow}>
                      <Text style={styles.itemNum}>#{it.id}</Text>
                      <Text style={styles.itemName} numberOfLines={1}>{it.title}</Text>
                      <Text style={[styles.itemStatus, styleSt]}>{symbol}</Text>
                    </View>
                  );
                })}
              </View>
            );
          })}
        </View>

        <View style={styles.footerContainer}>
          <View style={styles.signatureBox}>
            <View style={styles.signatureLine} />
            <Text style={styles.signatureText}>Parent / Informant Signature</Text>
          </View>
          <View style={styles.signatureBox}>
            <Text style={{ fontSize: 8, color: '#333', textAlign: 'center', marginBottom: 12 }}>
              Date: {demo.date || '____/__/__'}
            </Text>
            <View style={styles.signatureLine} />
            <Text style={styles.signatureText}>Evaluator / Doctor Signature</Text>
          </View>
        </View>
      </Page>
    </Document>
  );
}
