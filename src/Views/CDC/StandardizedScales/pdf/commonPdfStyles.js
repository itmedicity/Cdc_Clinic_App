import { StyleSheet } from '@react-pdf/renderer';

/**
 * Shared styling configuration for CDC Clinical & Standardized Scale PDF reports.
 * Eliminates redundant StyleSheet declarations across LEST, TDSC, Denver II, M-CHAT, etc.
 */
export const commonPdfStyles = StyleSheet.create({
  page: {
    padding: 24,
    fontSize: 9,
    fontFamily: 'Helvetica',
    color: '#1a1a1a',
    backgroundColor: '#ffffff'
  },
  headerContainer: {
    textAlign: 'center',
    marginBottom: 10,
    borderBottomWidth: 1.5,
    borderBottomColor: '#0F766E',
    paddingBottom: 6
  },
  hospitalName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#0F766E',
    textAlign: 'center',
    marginBottom: 2
  },
  hospitalSubtitle: {
    fontSize: 8.5,
    color: '#444444',
    textAlign: 'center',
    marginBottom: 4
  },
  formTitle: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#ffffff',
    backgroundColor: '#0F766E',
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 3,
    alignSelf: 'center',
    marginBottom: 4,
    textAlign: 'center'
  },
  docCode: {
    fontSize: 7.5,
    color: '#666666',
    textAlign: 'right',
    marginTop: 2
  },
  metaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 4,
    padding: 8,
    marginBottom: 12,
    backgroundColor: '#f8fafc'
  },
  metaItem: {
    width: '33.33%',
    marginBottom: 4,
    flexDirection: 'row'
  },
  metaLabel: {
    fontWeight: 'bold',
    color: '#334155',
    marginRight: 4,
    fontSize: 8.5
  },
  metaValue: {
    color: '#0f172a',
    fontSize: 8.5
  },
  scoreBanner: {
    borderWidth: 1.5,
    borderColor: '#0F766E',
    backgroundColor: '#f0fdf4',
    padding: 8,
    marginBottom: 12,
    borderRadius: 4,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  scoreBannerText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#0F766E'
  },
  sectionTitle: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#0F766E',
    marginBottom: 4,
    textTransform: 'uppercase'
  },
  table: {
    width: '100%',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    marginBottom: 12
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#f1f5f9',
    borderBottomWidth: 1,
    borderBottomColor: '#cbd5e1',
    paddingVertical: 4,
    fontWeight: 'bold'
  },
  tableRow: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
    paddingVertical: 3,
    alignItems: 'center'
  },
  tableRowAlt: {
    backgroundColor: '#f8fafc'
  },
  remarksBox: {
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 4,
    padding: 8,
    marginBottom: 12,
    minHeight: 40,
    backgroundColor: '#fafafa'
  },
  remarksText: {
    fontSize: 8.5,
    color: '#334155'
  },
  footerGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 15,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    paddingTop: 10
  },
  signatureBlock: {
    width: '45%',
    alignItems: 'center'
  },
  signatureLine: {
    borderBottomWidth: 1,
    borderBottomColor: '#000000',
    width: '100%',
    marginBottom: 4
  },
  signatureLabel: {
    fontSize: 8,
    color: '#64748b'
  },
  signatureName: {
    fontSize: 9,
    fontWeight: 'bold',
    color: '#0f172a',
    marginTop: 2
  }
});
