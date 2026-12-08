import { pdf } from '@react-pdf/renderer';
import { succesNofity, errorNofity } from '../../Constant/Constant';

/**
 * Reusable utility to generate and download a PDF document using @react-pdf/renderer.
 * Handles Blob generation, URL object creation and revocation to prevent memory leaks,
 * dynamic link download triggering, and optional toast notifications.
 *
 * @param {React.ReactElement} documentElement - The React PDF Document JSX element (e.g. <LestPdfDocument ... />)
 * @param {string} fileName - The desired download filename (e.g. 'LEST_Report_John_2026-10-15.pdf')
 * @param {Object} [options]
 * @param {string} [options.successMessage] - Custom success notification message
 * @param {string} [options.errorMessage] - Custom error notification message
 * @param {boolean} [options.notify=true] - Whether to show toast notifications
 * @returns {Promise<Blob>} Returns the generated Blob
 */
export const exportAndDownloadPdf = async (documentElement, fileName, options = {}) => {
  const {
    successMessage = `PDF report "${fileName}" generated and downloaded successfully!`,
    errorMessage = 'Failed to generate PDF report. Please try again.',
    notify = true
  } = options;

  let url = null;
  try {
    const blob = await pdf(documentElement).toBlob();
    url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    if (notify && successMessage) {
      succesNofity(successMessage);
    }
    return blob;
  } catch (err) {
    console.error(`[exportAndDownloadPdf] Error generating "${fileName}":`, err);
    if (notify && errorMessage) {
      errorNofity(errorMessage);
    }
    throw err;
  } finally {
    if (url) {
      // Small timeout ensures browser download starts before revoking blob URL
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  }
};
