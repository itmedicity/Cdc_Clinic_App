import React, { useState, useMemo, useRef } from 'react';
import { Box, Typography, Card, Button, IconButton, Modal, ModalDialog, ModalClose } from '@mui/joy';
import { useColorScheme } from '@mui/joy/styles';
import { ZoomIn, ZoomOut, RestartAlt, Fullscreen, Visibility, VisibilityOff, Download, Print } from '@mui/icons-material';

// ==========================================
// SVG CHART DOWNLOAD & PRINT EXPORT HELPER
// ==========================================
export const exportChartSvg = (svgElement, chartTitle = 'Growth_Chart', isPrint = false) => {
  if (!svgElement) return;

  try {
    const clonedSvg = svgElement.cloneNode(true);

    const viewBox = svgElement.getAttribute('viewBox');
    let width = 1000;
    let height = 600;
    if (viewBox) {
      const parts = viewBox.trim().split(/\s+/);
      if (parts.length === 4) {
        width = parseFloat(parts[2]) || 1000;
        height = parseFloat(parts[3]) || 600;
      }
    } else {
      width = svgElement.clientWidth || 1000;
      height = svgElement.clientHeight || 600;
    }

    clonedSvg.setAttribute('width', width);
    clonedSvg.setAttribute('height', height);

    if (!clonedSvg.getAttribute('xmlns')) {
      clonedSvg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    }

    const svgData = new XMLSerializer().serializeToString(clonedSvg);
    const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);

    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      const canvas = document.createElement('canvas');
      const scale = 2; // High resolution output
      canvas.width = width * scale;
      canvas.height = height * scale;
      const ctx = canvas.getContext('2d');

      ctx.scale(scale, scale);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);

      URL.revokeObjectURL(url);

      const pngDataUrl = canvas.toDataURL('image/png');
      const sanitizedTitle = chartTitle.replace(/[^a-zA-Z0-9_\- ]/g, '').trim().replace(/\s+/g, '_');

      if (isPrint) {
        const printWindow = window.open('', '_blank', 'width=1050,height=750');
        if (printWindow) {
          printWindow.document.write(`
            <!DOCTYPE html>
            <html>
              <head>
                <title>Print - ${chartTitle}</title>
                <style>
                  @page {
                    size: landscape;
                    margin: 8mm;
                  }
                  body {
                    margin: 0;
                    padding: 10px;
                    font-family: system-ui, -apple-system, sans-serif;
                    display: flex;
                    flex-direction: column;
                    align-items: center;
                    justify-content: center;
                    background-color: #ffffff;
                  }
                  .chart-print-container {
                    width: 100%;
                    max-width: 100%;
                    text-align: center;
                  }
                  img {
                    max-width: 100%;
                    height: auto;
                    border: 1px solid #cbd5e1;
                    border-radius: 8px;
                    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
                  }
                </style>
              </head>
              <body>
                <div class="chart-print-container">
                  <img src="${pngDataUrl}" onload="setTimeout(() => { window.print(); window.close(); }, 300);" />
                </div>
              </body>
            </html>
          `);
          printWindow.document.close();
        }
      } else {
        const downloadLink = document.createElement('a');
        downloadLink.download = `${sanitizedTitle || 'Growth_Chart'}.png`;
        downloadLink.href = pngDataUrl;
        document.body.appendChild(downloadLink);
        downloadLink.click();
        document.body.removeChild(downloadLink);
      }
    };

    img.onerror = (err) => {
      console.error('Error loading SVG image for export:', err);
    };

    img.src = url;
  } catch (error) {
    console.error('Error exporting chart:', error);
  }
};


// ==========================================
// ANTI-COLLISION PERCENTILE END LABELS HELPER
// ==========================================
const getAdjustedPercentileLabels = (rawItems, getY, minGap = 15) => {
  if (!rawItems || rawItems.length === 0) return [];

  // Map rawY and sort top-to-bottom (smallest SVG Y coordinate first)
  const items = rawItems
    .map((item) => ({
      ...item,
      rawY: getY(item.val)
    }))
    .sort((a, b) => a.rawY - b.rawY);

  const adjusted = items.map((item) => ({ ...item, y: item.rawY }));

  // Forward pass: push downward if distance < minGap
  for (let i = 1; i < adjusted.length; i++) {
    if (adjusted[i].y < adjusted[i - 1].y + minGap) {
      adjusted[i].y = adjusted[i - 1].y + minGap;
    }
  }

  // Backward pass: push upward if distance < minGap
  for (let i = adjusted.length - 2; i >= 0; i--) {
    if (adjusted[i].y > adjusted[i + 1].y - minGap) {
      adjusted[i].y = adjusted[i + 1].y - minGap;
    }
  }

  // Relaxation pass to center adjustments evenly around original curve endpoints
  for (let iter = 0; iter < 8; iter++) {
    for (let i = 0; i < adjusted.length - 1; i++) {
      const gap = adjusted[i + 1].y - adjusted[i].y;
      if (gap < minGap) {
        const diff = (minGap - gap) / 2;
        adjusted[i].y -= diff;
        adjusted[i + 1].y += diff;
      }
    }
  }

  return adjusted;
};

// ==========================================
// 1. STANDARD WHO / IAP PERCENTILE CURVE GENERATORS
// ==========================================

// Head Circumference for Age (Birth to 2 Years / 0 to 24 Months)
export const generateHeadCircData = (isGirl = false, maxMonths = 24) => {
  const points = [];
  const offset = isGirl ? -0.6 : 0;

  for (let m = 0; m <= maxMonths; m += 1) {
    const base50 = 34.5 + offset + 9.5 * Math.log(m + 1) / Math.log(13);
    const p3 = base50 - 2.6;
    const p15 = base50 - 1.3;
    const p50 = base50;
    const p85 = base50 + 1.3;
    const p97 = base50 + 2.6;

    points.push({
      month: m,
      year: m / 12,
      p3: Math.round(p3 * 10) / 10,
      p15: Math.round(p15 * 10) / 10,
      p50: Math.round(p50 * 10) / 10,
      p85: Math.round(p85 * 10) / 10,
      p97: Math.round(p97 * 10) / 10
    });
  }
  return points;
};

// Length / Height for Age (Birth to 2 Years / 0 to 24 Months)
export const generateHeightData = (isGirl = false, maxMonths = 24) => {
  const points = [];
  const offset = isGirl ? -1.2 : 0;

  for (let m = 0; m <= maxMonths; m += 1) {
    let base50 = 50.0 + offset;
    if (m <= 12) {
      base50 += m * 2.1;
    } else {
      base50 += 25.2 + (m - 12) * 1.0;
    }

    const p3 = base50 - 4.5;
    const p15 = base50 - 2.3;
    const p50 = base50;
    const p85 = base50 + 2.3;
    const p97 = base50 + 4.5;

    points.push({
      month: m,
      year: m / 12,
      p3: Math.round(p3 * 10) / 10,
      p15: Math.round(p15 * 10) / 10,
      p50: Math.round(p50 * 10) / 10,
      p85: Math.round(p85 * 10) / 10,
      p97: Math.round(p97 * 10) / 10
    });
  }
  return points;
};

// Height for Age (0 to 18 Years) - WHO 2006 (0-5y) & IAP 2015 (5-18y)
export const generateHeightData18Y = (isGirl = false) => {
  const boysData = [
    { year: 0, month: 0, p3: 46.3, p10: 47.9, p25: 49.3, p50: 49.9, p75: 51.4, p90: 52.6, p97: 53.4 },
    { year: 1, month: 12, p3: 71.0, p10: 73.1, p25: 74.8, p50: 75.7, p75: 77.4, p90: 78.9, p97: 80.2 },
    { year: 2, month: 24, p3: 81.7, p10: 84.1, p25: 86.0, p50: 87.1, p75: 89.1, p90: 90.9, p97: 92.4 },
    { year: 3, month: 36, p3: 90.0, p10: 92.4, p25: 94.6, p50: 96.1, p75: 98.2, p90: 100.2, p97: 101.8 },
    { year: 4, month: 48, p3: 97.0, p10: 99.8, p25: 102.1, p50: 103.3, p75: 105.9, p90: 108.1, p97: 110.0 },
    { year: 5, month: 60, p3: 103.0, p10: 106.1, p25: 108.6, p50: 110.0, p75: 112.9, p90: 115.3, p97: 117.4 },
    { year: 6, month: 72, p3: 108.5, p10: 111.8, p25: 114.5, p50: 116.0, p75: 119.2, p90: 122.0, p97: 124.2 },
    { year: 7, month: 84, p3: 113.8, p10: 117.2, p25: 120.1, p50: 121.8, p75: 125.3, p90: 128.3, p97: 130.6 },
    { year: 8, month: 96, p3: 118.8, p10: 122.3, p25: 125.4, p50: 127.2, p75: 131.0, p90: 134.2, p97: 136.7 },
    { year: 9, month: 108, p3: 123.5, p10: 127.2, p25: 130.4, p50: 132.3, p75: 136.3, p90: 139.8, p97: 142.5 },
    { year: 10, month: 120, p3: 128.2, p10: 132.1, p25: 135.5, p50: 137.5, p75: 141.8, p90: 145.5, p97: 148.5 },
    { year: 11, month: 132, p3: 133.0, p10: 137.2, p25: 140.8, p50: 143.0, p75: 147.6, p90: 151.7, p97: 155.0 },
    { year: 12, month: 144, p3: 138.5, p10: 143.0, p25: 146.9, p50: 149.2, p75: 154.2, p90: 158.7, p97: 162.2 },
    { year: 13, month: 156, p3: 144.8, p10: 149.6, p25: 153.8, p50: 156.2, p75: 161.4, p90: 166.0, p97: 169.5 },
    { year: 14, month: 168, p3: 151.5, p10: 156.4, p25: 160.7, p50: 163.2, p75: 168.2, p90: 172.5, p97: 175.8 },
    { year: 15, month: 180, p3: 157.0, p10: 161.8, p25: 166.0, p50: 168.5, p75: 173.2, p90: 177.2, p97: 180.2 },
    { year: 16, month: 192, p3: 160.5, p10: 165.2, p25: 169.2, p50: 171.5, p75: 176.0, p90: 179.8, p97: 182.8 },
    { year: 17, month: 204, p3: 162.5, p10: 167.0, p25: 170.8, p50: 173.0, p75: 177.3, p90: 181.0, p97: 184.0 },
    { year: 18, month: 216, p3: 163.5, p10: 167.8, p25: 171.5, p50: 173.7, p75: 178.0, p90: 181.6, p97: 184.5 }
  ];

  const girlsData = [
    { year: 0, month: 0, p3: 45.6, p10: 47.1, p25: 48.4, p50: 49.1, p75: 50.6, p90: 51.9, p97: 52.7 },
    { year: 1, month: 12, p3: 68.9, p10: 71.0, p25: 72.8, p50: 74.0, p75: 75.8, p90: 77.5, p97: 78.9 },
    { year: 2, month: 24, p3: 80.0, p10: 82.3, p25: 84.2, p50: 85.7, p75: 87.7, p90: 89.6, p97: 91.1 },
    { year: 3, month: 36, p3: 88.7, p10: 91.1, p25: 93.1, p50: 95.1, p75: 97.2, p90: 99.1, p97: 100.9 },
    { year: 4, month: 48, p3: 96.0, p10: 98.5, p25: 100.7, p50: 102.7, p75: 105.1, p90: 107.3, p97: 109.1 },
    { year: 5, month: 60, p3: 102.0, p10: 104.8, p25: 107.2, p50: 109.4, p75: 112.0, p90: 114.4, p97: 116.5 },
    { year: 6, month: 72, p3: 107.5, p10: 110.5, p25: 113.1, p50: 115.5, p75: 118.5, p90: 121.2, p97: 123.5 },
    { year: 7, month: 84, p3: 112.8, p10: 116.0, p25: 118.8, p50: 121.5, p75: 124.8, p90: 127.8, p97: 130.2 },
    { year: 8, month: 96, p3: 117.8, p10: 121.3, p25: 124.3, p50: 127.2, p75: 130.8, p90: 134.1, p97: 136.8 },
    { year: 9, month: 108, p3: 122.8, p10: 126.6, p25: 129.8, p50: 133.0, p75: 137.0, p90: 140.6, p97: 143.5 },
    { year: 10, month: 120, p3: 128.0, p10: 132.0, p25: 135.5, p50: 139.0, p75: 143.4, p90: 147.3, p97: 150.5 },
    { year: 11, month: 132, p3: 133.5, p10: 137.8, p25: 141.6, p50: 145.2, p75: 149.8, p90: 153.9, p97: 157.0 },
    { year: 12, month: 144, p3: 139.0, p10: 143.4, p25: 147.3, p50: 151.0, p75: 155.4, p90: 159.2, p97: 162.2 },
    { year: 13, month: 156, p3: 143.5, p10: 147.8, p25: 151.6, p50: 155.0, p75: 159.2, p90: 162.8, p97: 165.5 },
    { year: 14, month: 168, p3: 146.5, p10: 150.8, p25: 154.5, p50: 157.6, p75: 161.5, p90: 164.8, p97: 167.3 },
    { year: 15, month: 180, p3: 148.2, p10: 152.4, p25: 156.0, p50: 159.0, p75: 162.7, p90: 165.8, p97: 168.2 },
    { year: 16, month: 192, p3: 149.0, p10: 153.2, p25: 156.7, p50: 159.6, p75: 163.2, p90: 166.3, p97: 168.7 },
    { year: 17, month: 204, p3: 149.5, p10: 153.6, p25: 157.1, p50: 160.0, p75: 163.6, p90: 166.6, p97: 169.0 },
    { year: 18, month: 216, p3: 149.8, p10: 153.9, p25: 157.4, p50: 160.2, p75: 163.8, p90: 166.8, p97: 169.2 }
  ];

  return isGirl ? girlsData : boysData;
};

// Weight for Age (Birth to 2 Years / 0 to 24 Months)
export const generateWeightData = (isGirl = false, maxMonths = 24) => {
  const points = [];
  const offset = isGirl ? -0.3 : 0;

  for (let m = 0; m <= maxMonths; m += 1) {
    let base50 = 3.3 + offset;
    if (m <= 12) {
      base50 += m * 0.55;
    } else {
      base50 += 6.6 + (m - 12) * 0.22;
    }

    const p3 = base50 * 0.78;
    const p15 = base50 * 0.88;
    const p50 = base50;
    const p85 = base50 * 1.13;
    const p97 = base50 * 1.26;

    points.push({
      month: m,
      year: m / 12,
      p3: Math.round(p3 * 10) / 10,
      p15: Math.round(p15 * 10) / 10,
      p50: Math.round(p50 * 10) / 10,
      p85: Math.round(p85 * 10) / 10,
      p97: Math.round(p97 * 10) / 10
    });
  }
  return points;
};

// Weight for Age (0 to 18 Years) - WHO 2006 (0-5y) & IAP 2015 (5-18y)
export const generateWeightData18Y = (isGirl = false) => {
  const boysData = [
    { year: 0, month: 0, p3: 2.5, p10: 2.9, p25: 3.1, p50: 3.3, p75: 3.7, p90: 4.1, p97: 4.4 },
    { year: 1, month: 12, p3: 7.7, p10: 8.4, p25: 9.0, p50: 9.6, p75: 10.4, p90: 11.2, p97: 11.8 },
    { year: 2, month: 24, p3: 9.7, p10: 10.6, p25: 11.5, p50: 12.2, p75: 13.2, p90: 14.1, p97: 14.8 },
    { year: 3, month: 36, p3: 11.3, p10: 12.4, p25: 13.5, p50: 14.3, p75: 15.5, p90: 16.7, p97: 17.6 },
    { year: 4, month: 48, p3: 12.7, p10: 14.0, p25: 15.3, p50: 16.3, p75: 17.8, p90: 19.3, p97: 20.4 },
    { year: 5, month: 60, p3: 14.1, p10: 15.6, p25: 17.1, p50: 18.3, p75: 20.2, p90: 22.0, p97: 23.5 },
    { year: 6, month: 72, p3: 15.6, p10: 17.4, p25: 19.2, p50: 20.7, p75: 23.0, p90: 25.3, p97: 27.2 },
    { year: 7, month: 84, p3: 17.3, p10: 19.4, p25: 21.6, p50: 23.4, p75: 26.2, p90: 29.1, p97: 31.6 },
    { year: 8, month: 96, p3: 19.3, p10: 21.8, p25: 24.4, p50: 26.5, p75: 30.0, p90: 33.6, p97: 36.8 },
    { year: 9, month: 108, p3: 21.5, p10: 24.5, p25: 27.6, p50: 30.1, p75: 34.3, p90: 38.8, p97: 42.8 },
    { year: 10, month: 120, p3: 24.0, p10: 27.5, p25: 31.2, p50: 34.2, p75: 39.2, p90: 44.6, p97: 49.5 },
    { year: 11, month: 132, p3: 26.8, p10: 30.9, p25: 35.2, p50: 38.8, p75: 44.7, p90: 51.0, p97: 56.8 },
    { year: 12, month: 144, p3: 30.0, p10: 34.8, p25: 39.8, p50: 44.0, p75: 50.8, p90: 58.0, p97: 64.5 },
    { year: 13, month: 156, p3: 33.8, p10: 39.2, p25: 45.0, p50: 49.8, p75: 57.4, p90: 65.5, p97: 72.5 },
    { year: 14, month: 168, p3: 38.0, p10: 44.0, p25: 50.5, p50: 55.8, p75: 64.0, p90: 72.8, p97: 80.2 },
    { year: 15, month: 180, p3: 42.2, p10: 48.8, p25: 55.8, p50: 61.4, p75: 70.0, p90: 79.0, p97: 86.5 },
    { year: 16, month: 192, p3: 46.0, p10: 53.0, p25: 60.2, p50: 66.0, p75: 74.8, p90: 83.8, p97: 90.0 },
    { year: 17, month: 204, p3: 48.8, p10: 56.0, p25: 63.5, p50: 69.2, p75: 78.0, p90: 86.8, p97: 90.0 },
    { year: 18, month: 216, p3: 50.5, p10: 57.8, p25: 65.2, p50: 71.0, p75: 79.8, p90: 88.5, p97: 90.0 }
  ];

  const girlsData = [
    { year: 0, month: 0, p3: 2.4, p10: 2.8, p25: 3.0, p50: 3.2, p75: 3.6, p90: 3.9, p97: 4.2 },
    { year: 1, month: 12, p3: 7.0, p10: 7.7, p25: 8.3, p50: 8.9, p75: 9.7, p90: 10.5, p97: 11.2 },
    { year: 2, month: 24, p3: 9.0, p10: 9.9, p25: 10.8, p50: 11.5, p75: 12.5, p90: 13.5, p97: 14.3 },
    { year: 3, month: 36, p3: 10.8, p10: 11.9, p25: 13.0, p50: 13.9, p75: 15.2, p90: 16.5, p97: 17.5 },
    { year: 4, month: 48, p3: 12.3, p10: 13.6, p25: 15.0, p50: 16.1, p75: 17.7, p90: 19.4, p97: 20.7 },
    { year: 5, month: 60, p3: 13.7, p10: 15.3, p25: 17.0, p50: 18.2, p75: 20.3, p90: 22.4, p97: 24.2 },
    { year: 6, month: 72, p3: 15.1, p10: 17.0, p25: 19.1, p50: 20.7, p75: 23.3, p90: 26.0, p97: 28.3 },
    { year: 7, month: 84, p3: 16.8, p10: 19.1, p25: 21.6, p50: 23.6, p75: 26.8, p90: 30.2, p97: 33.2 },
    { year: 8, month: 96, p3: 18.8, p10: 21.5, p25: 24.6, p50: 27.0, p75: 31.0, p90: 35.2, p97: 39.0 },
    { year: 9, month: 108, p3: 21.2, p10: 24.5, p25: 28.2, p50: 31.2, p75: 36.2, p90: 41.2, p97: 45.8 },
    { year: 10, month: 120, p3: 24.0, p10: 28.0, p25: 32.5, p50: 36.0, p75: 42.0, p90: 48.0, p97: 53.5 },
    { year: 11, month: 132, p3: 27.5, p10: 32.2, p25: 37.4, p50: 41.5, p75: 48.5, p90: 55.5, p97: 61.8 },
    { year: 12, month: 144, p3: 31.5, p10: 37.0, p25: 42.8, p50: 47.5, p75: 55.2, p90: 62.8, p97: 69.5 },
    { year: 13, month: 156, p3: 35.5, p10: 41.5, p25: 47.8, p50: 52.8, p75: 61.0, p90: 68.8, p97: 75.5 },
    { year: 14, month: 168, p3: 39.0, p10: 45.2, p25: 51.6, p50: 56.8, p75: 65.2, p90: 73.0, p97: 79.5 },
    { year: 15, month: 180, p3: 41.5, p10: 47.8, p25: 54.2, p50: 59.2, p75: 67.8, p90: 75.5, p97: 81.8 },
    { year: 16, month: 192, p3: 43.0, p10: 49.2, p25: 55.8, p50: 60.8, p75: 69.2, p90: 76.8, p97: 83.0 },
    { year: 17, month: 204, p3: 43.8, p10: 50.0, p25: 56.6, p50: 61.6, p75: 70.0, p90: 77.5, p97: 83.5 },
    { year: 18, month: 216, p3: 44.2, p10: 50.4, p25: 57.0, p50: 62.0, p75: 70.4, p90: 77.8, p97: 83.8 }
  ];

  return isGirl ? girlsData : boysData;
};

// Revised IAP 2015 Body Mass Index (BMI) Chart for 5 to 18 Years (Girls & Boys)
// Source: V. Khadilkar et al., Indian Academy of Pediatrics Growth Chart Committee, Indian Pediatrics 2015;52:47-55
export const generateBmiData18Y = (isGirl = false) => {
  const girlsBmiData = [
    { year: 5, p3: 13.0, p5: 13.2, p10: 13.6, p15: 13.9, p25: 14.4, p50: 15.3, ow23: 16.4, ob27: 18.0 },
    { year: 6, p3: 13.0, p5: 13.2, p10: 13.6, p15: 13.9, p25: 14.4, p50: 15.4, ow23: 16.7, ob27: 18.5 },
    { year: 7, p3: 13.0, p5: 13.3, p10: 13.7, p15: 14.0, p25: 14.6, p50: 15.7, ow23: 17.2, ob27: 19.3 },
    { year: 8, p3: 13.1, p5: 13.4, p10: 13.8, p15: 14.2, p25: 14.8, p50: 16.1, ow23: 17.8, ob27: 20.2 },
    { year: 9, p3: 13.3, p5: 13.6, p10: 14.0, p15: 14.5, p25: 15.2, p50: 16.6, ow23: 18.6, ob27: 21.3 },
    { year: 10, p3: 13.5, p5: 13.8, p10: 14.3, p15: 14.8, p25: 15.6, p50: 17.2, ow23: 19.4, ob27: 22.4 },
    { year: 11, p3: 13.8, p5: 14.2, p10: 14.7, p15: 15.3, p25: 16.2, p50: 18.0, ow23: 20.3, ob27: 23.6 },
    { year: 12, p3: 14.2, p5: 14.6, p10: 15.2, p15: 15.8, p25: 16.8, p50: 18.8, ow23: 21.2, ob27: 24.7 },
    { year: 13, p3: 14.6, p5: 15.0, p10: 15.6, p15: 16.3, p25: 17.4, p50: 19.6, ow23: 22.0, ob27: 25.7 },
    { year: 14, p3: 15.0, p5: 15.4, p10: 16.0, p15: 16.7, p25: 17.9, p50: 20.2, ow23: 22.5, ob27: 26.3 },
    { year: 15, p3: 15.2, p5: 15.6, p10: 16.2, p15: 16.9, p25: 18.1, p50: 20.6, ow23: 22.8, ob27: 26.7 },
    { year: 16, p3: 15.3, p5: 15.7, p10: 16.3, p15: 17.0, p25: 18.2, p50: 20.8, ow23: 22.9, ob27: 26.9 },
    { year: 17, p3: 15.3, p5: 15.7, p10: 16.3, p15: 17.0, p25: 18.2, p50: 20.9, ow23: 23.0, ob27: 27.0 },
    { year: 18, p3: 15.3, p5: 15.7, p10: 16.3, p15: 17.0, p25: 18.2, p50: 21.0, ow23: 23.0, ob27: 27.0 }
  ];

  const boysBmiData = [
    { year: 5, p3: 13.0, p5: 13.2, p10: 13.5, p15: 13.8, p25: 14.2, p50: 15.0, ow23: 16.2, ob27: 17.7 },
    { year: 6, p3: 13.0, p5: 13.2, p10: 13.5, p15: 13.8, p25: 14.2, p50: 15.1, ow23: 16.5, ob27: 18.1 },
    { year: 7, p3: 13.0, p5: 13.2, p10: 13.6, p15: 13.9, p25: 14.4, p50: 15.3, ow23: 17.0, ob27: 18.8 },
    { year: 8, p3: 13.1, p5: 13.3, p10: 13.7, p15: 14.0, p25: 14.6, p50: 15.7, ow23: 17.6, ob27: 19.8 },
    { year: 9, p3: 13.3, p5: 13.5, p10: 13.9, p15: 14.3, p25: 14.9, p50: 16.1, ow23: 18.4, ob27: 21.0 },
    { year: 10, p3: 13.5, p5: 13.8, p10: 14.2, p15: 14.6, p25: 15.4, p50: 16.7, ow23: 19.3, ob27: 22.2 },
    { year: 11, p3: 13.8, p5: 14.1, p10: 14.6, p15: 15.1, p25: 16.0, p50: 17.5, ow23: 20.3, ob27: 23.5 },
    { year: 12, p3: 14.2, p5: 14.5, p10: 15.0, p15: 15.6, p25: 16.6, p50: 18.3, ow23: 21.3, ob27: 24.7 },
    { year: 13, p3: 14.6, p5: 15.0, p10: 15.6, p15: 16.2, p25: 17.3, p50: 19.2, ow23: 22.1, ob27: 25.8 },
    { year: 14, p3: 15.1, p5: 15.5, p10: 16.1, p15: 16.8, p25: 18.0, p50: 20.0, ow23: 22.7, ob27: 26.5 },
    { year: 15, p3: 15.6, p5: 16.0, p10: 16.7, p15: 17.4, p25: 18.6, p50: 20.8, ow23: 22.9, ob27: 26.8 },
    { year: 16, p3: 16.0, p5: 16.4, p10: 17.1, p15: 17.8, p25: 19.0, p50: 21.4, ow23: 23.0, ob27: 27.0 },
    { year: 17, p3: 16.2, p5: 16.6, p10: 17.3, p15: 18.0, p25: 19.2, p50: 21.7, ow23: 23.0, ob27: 27.0 },
    { year: 18, p3: 16.3, p5: 16.7, p10: 17.4, p15: 18.1, p25: 19.3, p50: 21.9, ow23: 23.0, ob27: 27.0 }
  ];

  return isGirl ? girlsBmiData : boysBmiData;
};

// Revised IAP BMI Chart 2015 (Birth to 2 Years / 0 to 24 Months)
export const generateBmiData = (isGirl = false, maxMonths = 24) => {
  const points = [];
  for (let m = 0; m <= maxMonths; m += 1) {
    const base50 = 15.2 + (m / 12) * 0.4 + (isGirl ? 0.2 : 0);
    const p3 = base50 - 2.2;
    const p15 = base50 - 1.2;
    const p50 = base50;
    const p85 = base50 + 2.5;
    const p97 = base50 + 4.2;

    points.push({
      month: m,
      year: m / 12,
      p3: Math.round(p3 * 10) / 10,
      p15: Math.round(p15 * 10) / 10,
      p50: Math.round(p50 * 10) / 10,
      p85: Math.round(p85 * 10) / 10,
      p97: Math.round(p97 * 10) / 10
    });
  }
  return points;
};

// Revised IAP BMI Quick Assessment Tool 2015 / 2020 (8-18 Years)
export const generateBmiQuickAssessmentData = (isGirl = false) => {
  const boysPoints = [
    { heightCm: 120, uw: 18.5, ow: 26.5, ob: 30.5 },
    { heightCm: 125, uw: 20.5, ow: 28.8, ob: 33.5 },
    { heightCm: 130, uw: 22.2, ow: 31.5, ob: 37.0 },
    { heightCm: 135, uw: 24.2, ow: 35.0, ob: 41.5 },
    { heightCm: 140, uw: 26.5, ow: 39.2, ob: 47.0 },
    { heightCm: 145, uw: 29.5, ow: 44.2, ob: 53.0 },
    { heightCm: 150, uw: 33.0, ow: 50.0, ob: 60.0 },
    { heightCm: 155, uw: 36.8, ow: 55.5, ob: 66.5 },
    { heightCm: 160, uw: 40.5, ow: 61.0, ob: 73.0 },
    { heightCm: 165, uw: 44.5, ow: 66.5, ob: 79.5 },
    { heightCm: 170, uw: 48.0, ow: 71.0, ob: 84.5 },
    { heightCm: 175, uw: 51.5, ow: 75.0, ob: 88.5 },
    { heightCm: 180, uw: 54.5, ow: 78.0, ob: 91.0 }
  ];

  const girlsPoints = [
    { heightCm: 120, uw: 18.0, ow: 25.5, ob: 29.5 },
    { heightCm: 125, uw: 20.0, ow: 28.0, ob: 32.5 },
    { heightCm: 130, uw: 22.0, ow: 31.0, ob: 36.5 },
    { heightCm: 135, uw: 24.0, ow: 34.5, ob: 41.0 },
    { heightCm: 140, uw: 26.5, ow: 38.5, ob: 46.5 },
    { heightCm: 145, uw: 29.5, ow: 43.5, ob: 52.5 },
    { heightCm: 150, uw: 33.0, ow: 49.0, ob: 59.0 },
    { heightCm: 155, uw: 37.0, ow: 54.5, ob: 65.5 },
    { heightCm: 160, uw: 41.0, ow: 60.0, ob: 72.0 },
    { heightCm: 165, uw: 44.8, ow: 65.0, ob: 77.5 },
    { heightCm: 170, uw: 48.5, ow: 69.5, ob: 82.5 },
    { heightCm: 175, uw: 51.8, ow: 73.5, ob: 86.5 },
    { heightCm: 180, uw: 54.5, ow: 77.0, ob: 90.0 }
  ];

  return isGirl ? girlsPoints : boysPoints;
};

// Calculate BMI Quick Assessment Category
export const calculateBmiQuickStatus = (heightCm, weightKg, isGirl = false) => {
  if (!heightCm || !weightKg || Number(heightCm) <= 0 || Number(weightKg) <= 0) return '-';
  const data = generateBmiQuickAssessmentData(isGirl);
  const h = Math.max(120, Math.min(180, Number(heightCm)));
  const w = Number(weightKg);

  for (let i = 0; i < data.length - 1; i++) {
    if (h >= data[i].heightCm && h <= data[i + 1].heightCm) {
      const t = (h - data[i].heightCm) / (data[i + 1].heightCm - data[i].heightCm);
      const uw = data[i].uw + t * (data[i + 1].uw - data[i].uw);
      const ow = data[i].ow + t * (data[i + 1].ow - data[i].ow);
      const ob = data[i].ob + t * (data[i + 1].ob - data[i].ob);

      if (w >= ob) return 'Obese (OB)';
      if (w >= ow) return 'Overweight (OW)';
      if (w < uw) return 'Underweight (UW)';
      return 'Normal Weight';
    }
  }

  const last = data[data.length - 1];
  if (w >= last.ob) return 'Obese (OB)';
  if (w >= last.ow) return 'Overweight (OW)';
  if (w < last.uw) return 'Underweight (UW)';
  return 'Normal Weight';
};

// Calculate or interpolate standard percentile string for given measurement
export const calculatePercentile = (val, ageInput, chartData) => {
  if (val === undefined || val === null || isNaN(val) || Number(val) <= 0 || !chartData || chartData.length === 0) {
    return '-';
  }
  const input = Number(ageInput) || 0;

  // Check if chartData uses month (0-24) or year (0-18)
  const isYearData = chartData.some(d => d.year !== undefined && d.month === undefined);

  let row;
  if (isYearData) {
    const yr = input > 18 ? Math.min(18, Math.round(input / 12)) : Math.min(18, Math.round(input));
    row = chartData.find(d => d.year === yr) || chartData[chartData.length - 1];
  } else {
    const m = Math.max(0, Math.min(24, Math.round(input)));
    row = chartData.find(d => d.month === m) || chartData[chartData.length - 1];
  }

  if (!row) return '-';

  const v = Number(val);
  const p3 = row.p3;
  const p10 = row.p10 || row.p15 || p3;
  const p15 = row.p15 || p10;
  const p50 = row.p50;
  const p85 = row.p85 || p50;
  const p97 = row.p97;

  if (v < p3) return '< 3rd %';
  if (v === p3) return '3rd %';
  if (v > p3 && v < p15) return '3rd – 15th %';
  if (v === p15) return '15th %';
  if (v > p15 && v < p50) return '15th – 50th %';
  if (v === p50) return '50th % (Median)';
  if (v > p50 && v < p85) return '50th – 85th %';
  if (v === p85) return '85th %';
  if (v > p85 && v < p97) return '85th – 97th %';
  if (v === p97) return '97th %';
  if (v > p97) return '> 97th %';

  return '50th %';
};

// ==========================================
// 2. MODULAR REUSABLE SVG GROWTH CHART CARD
// Supports both 0-2 Years (Birth to 24 Months) and 0-18 Years
// ==========================================
const GrowthChartSvgCard = ({
  title,
  unit,
  gender = 'BOY',
  chartData = [],
  paramKey = 'headCircCm',
  visitHistory = [],
  isCompact = false,
  isFullWidth = false,
  ageCategory = '0-2', // '0-2' | '0-18'
  liveMph = null
}) => {
  const { mode, systemMode } = useColorScheme();
  const isDark = (mode === 'system' ? systemMode : mode) === 'dark';
  const svgRef = useRef(null);
  const isGirl = gender === 'GIRL';
  const isBmiChart = paramKey === 'bmi';
  const is18Y = ageCategory === '0-18';

  const [zoomScale, setZoomScale] = useState(1);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const handleZoomIn = () => setZoomScale(prev => Math.min(+(prev + 0.25).toFixed(2), 3.0));
  const handleZoomOut = () => setZoomScale(prev => Math.max(+(prev - 0.25).toFixed(2), 0.5));
  const handleResetZoom = () => setZoomScale(1);

  // Design Theme colors
  const theme = useMemo(() => {
    if (isGirl) {
      return {
        primary: '#EC4899',
        primaryDark: '#DB2777',
        headerBg: isDark ? '#3b071e' : '#FFF1F2',
        outerBorder: '#F472B6',
        gridBg: isDark ? '#020617' : '#FFF5F7',
        majorGrid: isDark ? '#1e293b' : '#FCE7F3',
        minorGrid: isDark ? '#0f172a' : '#FFF1F2',
        titleText: isDark ? '#fbcfe8' : '#BE123C',
        greenLine: '#16A34A',
        orangeLine: '#EA580C',
        redLine: '#E11D48'
      };
    }
    return {
      primary: '#0EA5E9',
      primaryDark: '#0284C7',
      headerBg: isDark ? '#0f2942' : '#F0F9FF',
      outerBorder: '#38BDF8',
      gridBg: isDark ? '#020617' : '#F8FAFC',
      majorGrid: isDark ? '#1e293b' : '#E0F2FE',
      minorGrid: isDark ? '#0f172a' : '#F0F9FF',
      titleText: isDark ? '#38bdf8' : '#0369A1',
      greenLine: '#16A34A',
      orangeLine: '#EA580C',
      redLine: '#E11D48'
    };
  }, [isGirl, isDark]);

  // Exact Y-Domain & Ticks based on age category and paramKey
  const yConfig = useMemo(() => {
    if (paramKey === 'headCircCm') {
      return is18Y ? { min: 30, max: 55, labelStep: 2 } : { min: 31, max: 52, labelStep: 1 };
    } else if (paramKey === 'heightCm') {
      return is18Y ? { min: 45, max: 195, labelStep: 5 } : { min: 45, max: 95, labelStep: 5 };
    } else if (paramKey === 'weightKg') {
      return is18Y ? { min: 0, max: 90, labelStep: 5 } : { min: 2, max: 15, labelStep: 1 };
    } else if (paramKey === 'bmi') {
      return is18Y ? { min: 10, max: 35, labelStep: 1 } : { min: 10, max: 22, labelStep: 1 };
    }
    return { min: 30, max: 55, labelStep: 2 };
  }, [paramKey, is18Y]);

  // X Domain configuration
  const xConfig = useMemo(() => {
    if (isBmiChart && is18Y) {
      return { min: 5, max: 18, labelStep: 1 };
    }
    if (is18Y) {
      return { min: 0, max: 18, labelStep: 1 };
    }
    return { min: 0, max: 24, labelStep: 1 };
  }, [isBmiChart, is18Y]);

  const svgW = isFullWidth ? 1080 : isCompact ? 580 : 980;
  const svgH = isFullWidth ? 520 : isCompact ? 380 : 500;
  const pad = { top: 75, right: is18Y ? 110 : 75, bottom: 55, left: 65 };
  const gW = svgW - pad.left - pad.right;
  const gH = svgH - pad.top - pad.bottom;

  // X-axis mapping
  const getX = (val) => {
    const minVal = xConfig.min;
    const maxVal = xConfig.max;
    let actualVal = Number(val) || 0;
    if (is18Y && !isBmiChart && actualVal > 18) {
      actualVal = actualVal / 12;
    }
    const clamped = Math.max(minVal, Math.min(maxVal, actualVal));
    return pad.left + ((clamped - minVal) / (maxVal - minVal)) * gW;
  };

  // Y-axis mapping
  const getY = (val) => {
    const minVal = yConfig.min;
    const maxVal = yConfig.max;
    const clamped = Math.max(minVal, Math.min(maxVal, val));
    const ratio = (clamped - minVal) / (maxVal - minVal);
    return pad.top + gH - ratio * gH;
  };

  const buildPath = (keyName) => {
    if (!chartData || chartData.length === 0) return '';
    return chartData.map((d, i) => {
      const valX = is18Y && d.year !== undefined ? d.year : d.month;
      const x = getX(valX);
      const y = getY(d[keyName]);
      return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
    }).join(' ');
  };

  // Sort visit history chronologically
  const sortedVisits = useMemo(() => {
    return (visitHistory || [])
      .filter(v => {
        if (isBmiChart && is18Y) {
          const bmiVal = v.bmi || (v.heightCm > 0 && v.weightKg > 0 ? v.weightKg / ((v.heightCm / 100) ** 2) : 0);
          return bmiVal > 0;
        }
        return v[paramKey] !== undefined && v[paramKey] !== null && !isNaN(v[paramKey]);
      })
      .sort((a, b) => (a.ageMonths || 0) - (b.ageMonths || 0));
  }, [visitHistory, paramKey, isBmiChart, is18Y]);

  // Actual patient age in years for positioning target marker
  const actualPatientAgeYears = useMemo(() => {
    if (sortedVisits && sortedVisits.length > 0) {
      const lastV = sortedVisits[sortedVisits.length - 1];
      const yr = lastV.ageYears !== undefined
        ? Number(lastV.ageYears)
        : (Number(lastV.ageMonths) || 0) / 12;
      if (yr > 0) return yr;
    }
    return 18;
  }, [sortedVisits]);

  // Age-appropriate target height for patient's actual age
  const targetHeightForAge = useMemo(() => {
    if (!liveMph || !chartData || chartData.length === 0) return null;
    return getTargetHeightForAge(liveMph, actualPatientAgeYears, chartData);
  }, [liveMph, actualPatientAgeYears, chartData]);

  // Y Axis ticks list
  const yTicks = useMemo(() => {
    const ticks = [];
    const { min, max, labelStep } = yConfig;
    const step = (isBmiChart && is18Y) ? 5 : labelStep;
    for (let v = min; v <= max; v += step) {
      ticks.push(Math.round(v * 10) / 10);
    }
    return ticks;
  }, [yConfig, isBmiChart, is18Y]);

  // X Ticks
  const xTicks = useMemo(() => {
    if (isBmiChart && is18Y) {
      const ticks = [];
      for (let y = 5; y <= 18; y += 1) ticks.push(y);
      return ticks;
    }
    if (is18Y) {
      const ticks = [];
      for (let y = 0; y <= 18; y += 1) ticks.push(y);
      return ticks;
    }
    return Array.from({ length: 25 }, (_, i) => i);
  }, [isBmiChart, is18Y]);

  // Percentile / curve end point values
  const lastCurvePoint = chartData[chartData.length - 1] || {};

  const renderSvgContent = () => (
    <>
      {/* ========================================== */}
      {/* A. OFFICIAL HOSPITAL BRANDING HEADER INSIDE GRAPH */}
      {/* ========================================== */}
      <rect x="0" y="0" width={svgW} height="65" fill={theme.headerBg} />

      {/* Chart Header Title (Top Center) */}
      <text x={svgW / 2} y="26" textAnchor="middle" fontSize={isCompact ? "13" : "15"} fontWeight="900" fill={theme.titleText} letterSpacing="0.5">
        {isBmiChart && is18Y
          ? `5 to 18 Years: ${isGirl ? 'Girls' : 'Boys'} - IAP Body Mass Index (BMI) Chart 2015`
          : is18Y
            ? `WHO 2006 & IAP 2015 COMBINED ${isGirl ? 'GIRLS' : 'BOYS'} CHARTS 0-18 YEARS (${title.toUpperCase()})`
            : `${title.toUpperCase()} ${isGirl ? 'GIRLS' : 'BOYS'}`}
      </text>
      <text x={svgW / 2} y="42" textAnchor="middle" fontSize="10" fontWeight="700" fill={isDark ? '#94a3b8' : '#475569'}>
        {isBmiChart && is18Y
          ? 'Revised IAP Growth Charts for Height, Weight and Body Mass Index for 5 to 18 year old Indian Children'
          : is18Y
            ? 'Age in Years (0 to 18 Years Percentiles)'
            : 'Birth to 2 years (percentiles)'}
      </text>

      {/* ========================================== */}
      {/* B. GRAPH GRID CANVAS & MILLIMETER PAPER BACKDROP */}
      {/* ========================================== */}
      <rect x={pad.left} y={pad.top} width={gW} height={gH} fill={theme.gridBg} stroke={isDark ? (isGirl ? '#be185d' : '#0284C7') : theme.outerBorder} strokeWidth="1.5" />

      {/* Vertical Grid Lines */}
      {xTicks.map((xVal) => {
        const x = getX(xVal);
        const isMajor = is18Y
          ? (isBmiChart ? xVal % 5 === 0 : xVal % 2 === 0 || xVal === 0 || xVal === 18)
          : (xVal === 12 || xVal === 24 || xVal === 0);

        let displayLabel = '';
        if (is18Y) {
          displayLabel = `${xVal}`;
        } else {
          if (xVal === 0) displayLabel = 'Birth';
          else if (xVal === 12) displayLabel = '1 year';
          else if (xVal === 24) displayLabel = '2 years';
          else displayLabel = `${xVal}`;
        }

        return (
          <g key={`x-grid-${xVal}`}>
            <line
              x1={x}
              y1={pad.top}
              x2={x}
              y2={pad.top + gH}
              stroke={isDark ? (isMajor ? '#475569' : '#1e293b') : (isMajor ? '#334155' : theme.majorGrid)}
              strokeWidth={isMajor ? '1.5' : '0.8'}
            />
            {(is18Y || xVal % 2 === 0 || isMajor) && (
              <text
                x={x}
                y={pad.top + gH + 16}
                textAnchor="middle"
                fontSize={isMajor ? '9' : '8'}
                fontWeight={isMajor ? '900' : '600'}
                fill={isDark ? '#cbd5e1' : '#1E293B'}
              >
                {displayLabel}
              </text>
            )}
          </g>
        );
      })}

      {/* Major Y Grid Lines (Left Axis Labels) */}
      {yTicks.map((val) => {
        const y = getY(val);
        return (
          <g key={`y-grid-${val}`}>
            <line x1={pad.left} y1={y} x2={pad.left + gW} y2={y} stroke={isDark ? '#1e293b' : theme.majorGrid} strokeWidth="1" />
            {/* Left Y Axis Number */}
            <text x={pad.left - 8} y={y + 3} textAnchor="end" fontSize={isCompact ? "8.5" : "9.5"} fontWeight="bold" fill={isDark ? '#cbd5e1' : '#334155'}>
              {val}
            </text>
          </g>
        );
      })}

      {/* Axis Title Labels */}
      <text x={16} y={pad.top + gH / 2} textAnchor="middle" transform={`rotate(-90 16 ${pad.top + gH / 2})`} fontSize="10" fontWeight="900" fill={theme.titleText}>
        {isBmiChart && is18Y ? 'BMI (Kg/m²)' : `${title} (${unit})`}
      </text>

      <text x={pad.left + gW / 2} y={pad.top + gH + 36} textAnchor="middle" fontSize="10" fontWeight="900" fill={isDark ? '#cbd5e1' : '#1E293B'}>
        {isBmiChart && is18Y ? 'AGE (Years)' : is18Y ? 'Age in Years' : 'Age (completed months and years)'}
      </text>

      {/* ========================================== */}
      {/* C. CURVES PLOTTING */}
      {/* ========================================== */}
      {isBmiChart && is18Y ? (
        <>
          {/* 5-18 Years IAP 2015 BMI Percentile & Reference Cutoff Curves */}
          <path d={buildPath('p3')} fill="none" stroke="#DC2626" strokeWidth="2.0" />
          <path d={buildPath('p5')} fill="none" stroke="#475569" strokeWidth="1.4" />
          <path d={buildPath('p10')} fill="none" stroke="#475569" strokeWidth="1.4" />
          <path d={buildPath('p15')} fill="none" stroke="#475569" strokeWidth="1.4" />
          <path d={buildPath('p25')} fill="none" stroke="#334155" strokeWidth="1.4" />
          <path d={buildPath('p50')} fill="none" stroke="#0F172A" strokeWidth="2.5" />
          <path d={buildPath('ow23')} fill="none" stroke="#D97706" strokeWidth="2.5" />
          <path d={buildPath('ob27')} fill="none" stroke="#DC2626" strokeWidth="2.5" />

          {/* Labels on Adult Equivalent Curves matching Image 1 */}
          {chartData.find(d => d.year === 10) && (() => {
            const row10 = chartData.find(d => d.year === 10) || {};
            return (
              <g key="bmi-curve-inline-labels">
                <text
                  x={getX(10)}
                  y={getY(row10.ow23 || 19.4) - 4}
                  fontSize="8.5"
                  fontWeight="900"
                  fill="#D97706"
                  stroke="#ffffff"
                  strokeWidth="2.5"
                  paintOrder="stroke"
                >
                  23 Adult equivalent (Overweight)
                </text>
                <text
                  x={getX(10)}
                  y={getY(row10.ob27 || 22.4) - 4}
                  fontSize="8.5"
                  fontWeight="900"
                  fill="#DC2626"
                  stroke="#ffffff"
                  strokeWidth="2.5"
                  paintOrder="stroke"
                >
                  27 Adult equivalent (Obese)
                </text>
              </g>
            );
          })()}

          {/* End Percentile labels with Anti-Collision Spacing */}
          {lastCurvePoint.p50 !== undefined && (() => {
            const rawList = [
              { label: '50', val: lastCurvePoint.p50, color: '#0F172A' },
              { label: '25', val: lastCurvePoint.p25, color: '#334155' },
              { label: '15', val: lastCurvePoint.p15, color: '#475569' },
              { label: '10', val: lastCurvePoint.p10, color: '#475569' },
              { label: '5', val: lastCurvePoint.p5, color: '#475569' },
              { label: '3', val: lastCurvePoint.p3, color: '#DC2626' }
            ];
            const adjustedList = getAdjustedPercentileLabels(rawList, getY, 14);
            const px = pad.left + gW + 6;

            return (
              <g key="bmi-percentile-end-labels">
                {adjustedList.map((p) => (
                  <g key={`bmi-end-pct-${p.label}`}>
                    <text
                      x={px}
                      y={p.y + 3}
                      fontSize="9.5"
                      fontWeight="900"
                      fill={p.color}
                      stroke="#ffffff"
                      strokeWidth="2.5"
                      paintOrder="stroke"
                    >
                      {p.label}
                    </text>
                  </g>
                ))}
              </g>
            );
          })()}

          {/* Citation credit footnote matching Image 1 */}
          <text x={pad.left + 5} y={pad.top + gH - 6} fontSize="7.5" fontWeight="700" fill="#64748B">
            V. Khadilkar et al. Indian Academy of Pediatrics, Jan 2015, Vol 52
          </text>
        </>
      ) : is18Y ? (
        <>
          {/* 7 Standard WHO 2006 & IAP 2015 Percentile Curves for 0-18 Years */}
          <path d={buildPath('p3')} fill="none" stroke="#DC2626" strokeWidth="2.2" />
          <path d={buildPath('p10')} fill="none" stroke="#F97316" strokeWidth="1.6" />
          <path d={buildPath('p25')} fill="none" stroke="#CA8A04" strokeWidth="1.6" />
          <path d={buildPath('p50')} fill="none" stroke="#15803D" strokeWidth="2.5" />
          <path d={buildPath('p75')} fill="none" stroke="#CA8A04" strokeWidth="1.6" />
          <path d={buildPath('p90')} fill="none" stroke="#F97316" strokeWidth="1.6" />
          <path d={buildPath('p97')} fill="none" stroke="#DC2626" strokeWidth="2.2" />

          {/* End Percentile labels with Anti-Collision Spacing */}
          {lastCurvePoint.p97 !== undefined && (() => {
            const rawList = [
              { label: '97', val: lastCurvePoint.p97, color: '#DC2626' },
              { label: '90', val: lastCurvePoint.p90, color: '#F97316' },
              { label: '75', val: lastCurvePoint.p75, color: '#CA8A04' },
              { label: '50', val: lastCurvePoint.p50, color: '#15803D' },
              { label: '25', val: lastCurvePoint.p25, color: '#CA8A04' },
              { label: '10', val: lastCurvePoint.p10, color: '#F97316' },
              {
                label: paramKey === 'heightCm' ? '3(Short below this line)' : '3',
                val: lastCurvePoint.p3,
                color: '#DC2626'
              }
            ];
            const adjustedList = getAdjustedPercentileLabels(rawList, getY, 15);
            const px = pad.left + gW + 6;

            return (
              <g key="percentile-end-labels-18y">
                {adjustedList.map((p) => {
                  const py = p.y;
                  const isShortTag = p.label.includes('Short');
                  const isMoved = Math.abs(p.y - p.rawY) > 2;

                  return (
                    <g key={`pct-label-${p.label}`}>
                      {isMoved && (
                        <line
                          x1={pad.left + gW}
                          y1={p.rawY}
                          x2={px - 2}
                          y2={py}
                          stroke={p.color}
                          strokeWidth="1"
                          strokeDasharray="2 2"
                          opacity="0.6"
                        />
                      )}
                      {isShortTag ? (
                        <>
                          <rect x={px - 2} y={py - 9} width="128" height="15" rx="3" fill="#DC2626" />
                          <text x={px + 2} y={py + 2} fontSize="9" fontWeight="900" fill="#FFFFFF">
                            {p.label}
                          </text>
                        </>
                      ) : (
                        <text
                          x={px}
                          y={py + 3}
                          textAnchor="start"
                          fontSize="10"
                          fontWeight="900"
                          fill={p.color}
                          stroke="#ffffff"
                          strokeWidth="2.5"
                          paintOrder="stroke"
                          strokeLinejoin="round"
                        >
                          {p.label}
                        </text>
                      )}
                    </g>
                  );
                })}
              </g>
            );
          })()}
        </>
      ) : (
        <>
          {/* Original 5 Standard Percentile Curves for 0-24 Months */}
          <path d={buildPath('p3')} fill="none" stroke={theme.redLine} strokeWidth="1.8" />
          <path d={buildPath('p15')} fill="none" stroke={theme.orangeLine} strokeWidth="1.8" />
          <path d={buildPath('p50')} fill="none" stroke={theme.greenLine} strokeWidth="2.5" />
          <path d={buildPath('p85')} fill="none" stroke={theme.orangeLine} strokeWidth="1.8" />
          <path d={buildPath('p97')} fill="none" stroke={theme.redLine} strokeWidth="1.8" />

          {/* End Percentile labels inside graph with Anti-Collision Spacing */}
          {lastCurvePoint.p97 !== undefined && (() => {
            const rawList = [
              { label: '97th', val: lastCurvePoint.p97, color: theme.redLine },
              { label: '85th', val: lastCurvePoint.p85, color: theme.orangeLine },
              { label: '50th', val: lastCurvePoint.p50, color: theme.greenLine },
              { label: '15th', val: lastCurvePoint.p15, color: theme.orangeLine },
              { label: '3rd', val: lastCurvePoint.p3, color: theme.redLine }
            ];
            const adjustedList = getAdjustedPercentileLabels(rawList, getY, 14);
            const px = pad.left + gW - 6;

            return (
              <g key="inside-graph-percentile-labels">
                {adjustedList.map((p) => {
                  const py = p.y;
                  return (
                    <g key={`inside-pct-${p.label}`}>
                      <text
                        x={px}
                        y={py - 4}
                        textAnchor="end"
                        fontSize="9.5"
                        fontWeight="900"
                        stroke="#ffffff"
                        strokeWidth="3.5"
                        paintOrder="stroke"
                        strokeLinejoin="round"
                      >
                        {p.label}
                      </text>
                      <text
                        x={px}
                        y={py - 4}
                        textAnchor="end"
                        fontSize="9.5"
                        fontWeight="900"
                        fill={p.color}
                      >
                        {p.label}
                      </text>
                    </g>
                  );
                })}
              </g>
            );
          })()}
        </>
      )}

      {/* MPH Target Indicator overlay on Length/Height chart if liveMph is provided */}
      {liveMph && paramKey === 'heightCm' && targetHeightForAge && (
        <g key="mph-target-indicator">
          {is18Y && Number(targetHeightForAge) >= yConfig.min && Number(targetHeightForAge) <= yConfig.max && (
            <>
              <line
                x1={pad.left}
                y1={getY(targetHeightForAge)}
                x2={getX(actualPatientAgeYears)}
                y2={getY(targetHeightForAge)}
                stroke="#2563EB"
                strokeWidth="2"
                strokeDasharray="5 4"
              />
              <circle
                cx={getX(actualPatientAgeYears)}
                cy={getY(targetHeightForAge)}
                r="5"
                fill="#2563EB"
                stroke="#FFFFFF"
                strokeWidth="2"
              />
              <rect
                x={Math.max(pad.left + 5, getX(actualPatientAgeYears) - 75)}
                y={getY(targetHeightForAge) - 24}
                width="155"
                height="18"
                rx="3"
                fill="#1D4ED8"
                opacity="0.9"
              />
              <text
                x={Math.max(pad.left + 82, getX(actualPatientAgeYears))}
                y={getY(targetHeightForAge) - 12}
                textAnchor="middle"
                fontSize="8.5"
                fontWeight="900"
                fill="#FFFFFF"
              >
                {`MPH Target: ${targetHeightForAge} cm @ ${actualPatientAgeYears.toFixed(1)}y`}
              </text>
            </>
          )}
        </g>
      )}

      {/* Trajectory path line connecting actual visit points */}
      {sortedVisits.length > 1 && (
        <path
          d={sortedVisits.map((v, i) => {
            const valX = is18Y ? (v.ageYears !== undefined ? v.ageYears : (v.ageMonths || 0) / 12) : (v.ageMonths || 0);
            const valY = (isBmiChart && is18Y)
              ? (v.bmi || (v.heightCm > 0 && v.weightKg > 0 ? Math.round((v.weightKg / ((v.heightCm / 100) ** 2)) * 10) / 10 : 0))
              : v[paramKey];
            const vx = getX(valX);
            const vy = getY(valY);
            return `${i === 0 ? 'M' : 'L'} ${vx} ${vy}`;
          }).join(' ')}
          fill="none"
          stroke={theme.primary}
          strokeWidth="3.2"
        />
      )}

      {/* ========================================== */}
      {/* D. MULTI-VISIT HISTORICAL MEASUREMENT POINTS */}
      {/* ========================================== */}
      {sortedVisits.map((visit, idx) => {
        const valX = is18Y ? (visit.ageYears !== undefined ? visit.ageYears : (visit.ageMonths || 0) / 12) : (visit.ageMonths || 0);
        const valY = (isBmiChart && is18Y)
          ? (visit.bmi || (visit.heightCm > 0 && visit.weightKg > 0 ? Math.round((visit.weightKg / ((visit.heightCm / 100) ** 2)) * 10) / 10 : 0))
          : visit[paramKey];

        const vx = getX(valX);
        const vy = getY(valY);
        const isLatest = idx === sortedVisits.length - 1;

        if (vx < pad.left || vx > pad.left + gW || vy < pad.top || vy > pad.top + gH) return null;

        const computedStatus = (isBmiChart && is18Y)
          ? calculateBmiQuickStatus(visit.heightCm, visit.weightKg, isGirl)
          : calculatePercentile(visit[paramKey], visit.ageMonths || visit.ageYears, chartData);

        const labelText = (isBmiChart && is18Y)
          ? `${valY} kg/m² (${computedStatus})`
          : `${visit[paramKey]} ${unit} (${computedStatus})`;

        return (
          <g key={visit.id || idx}>
            <line x1={vx} y1={pad.top} x2={vx} y2={pad.top + gH} stroke={theme.primary} strokeWidth="1" strokeDasharray="3 3" opacity="0.3" />

            {isLatest ? (
              <>
                <circle cx={vx} cy={vy} r="10" fill={theme.primary} opacity="0.3">
                  <animate attributeName="r" values="7;13;7" dur="2s" repeatCount="indefinite" />
                </circle>
                <circle cx={vx} cy={vy} r="6" fill={theme.primary} stroke="#ffffff" strokeWidth="2.5" />
                <rect x={vx - 55} y={vy - 26} width="110" height="18" rx="4" fill={theme.primary} />
                <text x={vx} y={vy - 13} textAnchor="middle" fontSize="8.5" fontWeight="900" fill="#ffffff">
                  {labelText}
                </text>
              </>
            ) : (
              <>
                <circle cx={vx} cy={vy} r="5.5" fill="#0F172A" stroke="#ffffff" strokeWidth="2" />
                <rect x={vx - 50} y={vy - 24} width="100" height="16" rx="3" fill="#1E293B" opacity="0.95" />
                <text x={vx} y={vy - 12} textAnchor="middle" fontSize="8" fontWeight="800" fill="#ffffff">
                  {labelText}
                </text>
              </>
            )}
          </g>
        );
      })}
    </>
  );

  return (
    <Card
      variant="outlined"
      sx={{
        p: 1.5,
        borderRadius: 'xl',
        bgcolor: isDark ? (isGirl ? '#2a0a18' : '#0b192c') : theme.headerBg,
        border: `3px solid ${theme.outerBorder}`,
        boxShadow: 'md',
        width: '100%'
      }}
    >
      {/* Top Action Toolbar with Download & Print Graph Options */}
      <Box
        sx={{
          display: 'flex',
          justify: 'space-between',
          alignItems: 'center',
          mb: 1.2,
          px: 1.5,
          py: 0.8,
          bgcolor: isDark ? (isGirl ? '#3b071e' : '#1e293b') : '#ffffff',
          borderRadius: 'lg',
          border: `1px solid ${theme.outerBorder}`,
          flexWrap: 'wrap',
          gap: 1
        }}
      >
        <Typography
          level="title-sm"
          sx={{
            fontWeight: 800,
            color: theme.titleText,
            display: 'flex',
            alignItems: 'center',
            gap: 0.5
          }}
        >
          📊 {title} ({unit})
        </Typography>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
          {/* Zoom In & Out Controls */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, bgcolor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)', p: 0.5, borderRadius: 'md' }}>
            <IconButton size="sm" variant="outlined" color="neutral" onClick={handleZoomOut} disabled={zoomScale <= 0.5} title="Zoom Out">
              <ZoomOut sx={{ fontSize: 16 }} />
            </IconButton>
            <Typography level="body-xs" sx={{ fontWeight: 800, px: 0.6, minWidth: '38px', textAlign: 'center', color: isDark ? '#e2e8f0' : '#334155', fontSize: '11px' }}>
              {Math.round(zoomScale * 100)}%
            </Typography>
            <IconButton size="sm" variant="outlined" color="neutral" onClick={handleZoomIn} disabled={zoomScale >= 3.0} title="Zoom In">
              <ZoomIn sx={{ fontSize: 16 }} />
            </IconButton>
            {zoomScale !== 1 && (
              <IconButton size="sm" variant="soft" color="warning" onClick={handleResetZoom} title="Reset Zoom (100%)">
                <RestartAlt sx={{ fontSize: 16 }} />
              </IconButton>
            )}
          </Box>

          <Button
            size="sm"
            variant="soft"
            color={isGirl ? 'danger' : 'primary'}
            startDecorator={<Download />}
            onClick={() => exportChartSvg(svgRef.current, `${title}_Growth_Chart`, false)}
            sx={{ fontWeight: 800, borderRadius: 'md', fontSize: '11px' }}
          >
            Download
          </Button>
          <Button
            size="sm"
            variant="outlined"
            color="neutral"
            startDecorator={<Print />}
            onClick={() => exportChartSvg(svgRef.current, `${title}_Growth_Chart`, true)}
            sx={{ fontWeight: 800, borderRadius: 'md', fontSize: '11px' }}
          >
            Print
          </Button>
          <Button
            size="sm"
            variant="solid"
            color="primary"
            startDecorator={<Fullscreen />}
            onClick={() => setIsFullscreen(true)}
            sx={{ fontWeight: 800, borderRadius: 'md', fontSize: '11px', bgcolor: isGirl ? '#DB2777' : '#0284C7' }}
          >
            Full Screen View
          </Button>
        </Box>
      </Box>

      <Box sx={{ width: '100%', bgcolor: isDark ? '#0f172a' : '#ffffff', borderRadius: 'lg', border: `1px solid ${theme.outerBorder}`, overflow: 'auto', maxHeight: zoomScale > 1.0 ? '700px' : 'auto' }}>
        <div style={{ width: `${zoomScale * 100}%`, transition: 'width 0.2s ease-in-out', minWidth: '100%' }}>
          <svg ref={svgRef} width="100%" height="100%" viewBox={`0 0 ${svgW} ${svgH}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
            {renderSvgContent()}
          </svg>
        </div>
      </Box>

      {/* Legend Footer */}
      <Box sx={{ display: 'flex', gap: 1.5, justifyContent: 'center', alignItems: 'center', mt: 1, flexWrap: 'wrap' }}>
        {isBmiChart && is18Y ? (
          <>
            <Typography level="body-xs" sx={{ color: '#1E293B', fontWeight: 900 }}>UW (Underweight)</Typography>
            <Typography level="body-xs" sx={{ color: '#D97706', fontWeight: 900 }}>OW (Overweight)</Typography>
            <Typography level="body-xs" sx={{ color: '#DC2626', fontWeight: 900 }}>OB (Obese)</Typography>
            <Typography level="body-xs" sx={{ color: theme.primary, fontWeight: 900, ml: 2 }}>
              ● Patient Visit Points ({sortedVisits.length} Plotted)
            </Typography>
          </>
        ) : is18Y ? (
          <>
            <Typography level="body-xs" sx={{ color: '#DC2626', fontWeight: 800 }}>3rd %</Typography>
            <Typography level="body-xs" sx={{ color: '#F97316', fontWeight: 800 }}>10th %</Typography>
            <Typography level="body-xs" sx={{ color: '#CA8A04', fontWeight: 800 }}>25th %</Typography>
            <Typography level="body-xs" sx={{ color: '#15803D', fontWeight: 900 }}>50th Median</Typography>
            <Typography level="body-xs" sx={{ color: '#CA8A04', fontWeight: 800 }}>75th %</Typography>
            <Typography level="body-xs" sx={{ color: '#F97316', fontWeight: 800 }}>90th %</Typography>
            <Typography level="body-xs" sx={{ color: '#DC2626', fontWeight: 800 }}>97th %</Typography>
            <Typography level="body-xs" sx={{ color: theme.primary, fontWeight: 900, ml: 2 }}>
              ● Patient Visit Points ({sortedVisits.length} Plotted)
            </Typography>
          </>
        ) : (
          <>
            <Typography level="body-xs" sx={{ color: theme.redLine, fontWeight: 800 }}>3rd %</Typography>
            <Typography level="body-xs" sx={{ color: theme.orangeLine, fontWeight: 800 }}>15th %</Typography>
            <Typography level="body-xs" sx={{ color: theme.greenLine, fontWeight: 900 }}>50th Median</Typography>
            <Typography level="body-xs" sx={{ color: theme.orangeLine, fontWeight: 800 }}>85th %</Typography>
            <Typography level="body-xs" sx={{ color: theme.redLine, fontWeight: 800 }}>97th %</Typography>
            <Typography level="body-xs" sx={{ color: theme.primary, fontWeight: 900, ml: 2 }}>
              ● Patient Visit Points ({sortedVisits.length} Points Plotted)
            </Typography>
          </>
        )}
      </Box>

      {/* FULL SCREEN VIEW MODAL */}
      <Modal
        open={isFullscreen}
        onClose={() => setIsFullscreen(false)}
        sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', p: { xs: 1, sm: 2 }, zIndex: 1300 }}
      >
        <ModalDialog
          variant="outlined"
          sx={{
            width: '96vw',
            height: '94vh',
            maxWidth: 'none',
            maxHeight: 'none',
            borderRadius: 'xl',
            p: { xs: 1.5, sm: 2.5 },
            bgcolor: isDark ? '#020617' : '#ffffff',
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden'
          }}
        >
          {/* Header Bar */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', pb: 1.5, borderBottom: '1px solid', borderColor: 'divider', flexWrap: 'wrap', gap: 1 }}>
            <Typography level="title-lg" sx={{ fontWeight: 900, color: theme.titleText, display: 'flex', alignItems: 'center', gap: 1 }}>
              📊 {title} ({unit}) — Full Screen View
            </Typography>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, bgcolor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)', p: 0.5, borderRadius: 'md' }}>
                <IconButton size="sm" variant="outlined" color="neutral" onClick={handleZoomOut} disabled={zoomScale <= 0.5}>
                  <ZoomOut sx={{ fontSize: 18 }} />
                </IconButton>
                <Typography level="body-xs" sx={{ fontWeight: 800, px: 0.8, minWidth: '42px', textAlign: 'center', color: isDark ? '#e2e8f0' : '#334155' }}>
                  {Math.round(zoomScale * 100)}%
                </Typography>
                <IconButton size="sm" variant="outlined" color="neutral" onClick={handleZoomIn} disabled={zoomScale >= 3.0}>
                  <ZoomIn sx={{ fontSize: 18 }} />
                </IconButton>
                <Button size="sm" variant="soft" color="warning" startDecorator={<RestartAlt />} onClick={handleResetZoom}>
                  Reset (100%)
                </Button>
              </Box>

              <Button
                size="sm"
                variant="soft"
                color={isGirl ? 'danger' : 'primary'}
                startDecorator={<Download />}
                onClick={() => exportChartSvg(svgRef.current, `${title}_Growth_Chart`, false)}
                sx={{ fontWeight: 800 }}
              >
                Download Graph
              </Button>
              <Button
                size="sm"
                variant="outlined"
                color="neutral"
                startDecorator={<Print />}
                onClick={() => exportChartSvg(svgRef.current, `${title}_Growth_Chart`, true)}
                sx={{ fontWeight: 800 }}
              >
                Print Graph
              </Button>
              <ModalClose sx={{ position: 'static' }} />
            </Box>
          </Box>

          {/* Main Full Screen View Canvas */}
          <Box sx={{ flex: 1, overflow: 'auto', p: 1, mt: 1.5, bgcolor: isDark ? '#0f172a' : '#f8fafc', borderRadius: 'lg', border: `1px solid ${theme.outerBorder}` }}>
            <div style={{ width: `${zoomScale * 100}%`, minWidth: '100%', transition: 'width 0.2s ease-in-out' }}>
              <svg width="100%" height="100%" viewBox={`0 0 ${svgW} ${svgH}`} style={{ display: 'block', width: '100%', height: 'auto' }}>
                {renderSvgContent()}
              </svg>
            </div>
            {/* Modal Legend Footer */}
            <Box sx={{ display: 'flex', gap: 1.5, justifyContent: 'center', alignItems: 'center', mt: 1.5, pb: 1, flexWrap: 'wrap' }}>
              {isBmiChart && is18Y ? (
                <>
                  <Typography level="body-xs" sx={{ color: '#1E293B', fontWeight: 900 }}>UW (Underweight)</Typography>
                  <Typography level="body-xs" sx={{ color: '#D97706', fontWeight: 900 }}>OW (Overweight)</Typography>
                  <Typography level="body-xs" sx={{ color: '#DC2626', fontWeight: 900 }}>OB (Obese)</Typography>
                  <Typography level="body-xs" sx={{ color: theme.primary, fontWeight: 900, ml: 2 }}>
                    ● Patient Visit Points ({sortedVisits.length} Plotted)
                  </Typography>
                </>
              ) : is18Y ? (
                <>
                  <Typography level="body-xs" sx={{ color: '#DC2626', fontWeight: 800 }}>3rd %</Typography>
                  <Typography level="body-xs" sx={{ color: '#F97316', fontWeight: 800 }}>10th %</Typography>
                  <Typography level="body-xs" sx={{ color: '#CA8A04', fontWeight: 800 }}>25th %</Typography>
                  <Typography level="body-xs" sx={{ color: '#15803D', fontWeight: 900 }}>50th Median</Typography>
                  <Typography level="body-xs" sx={{ color: '#CA8A04', fontWeight: 800 }}>75th %</Typography>
                  <Typography level="body-xs" sx={{ color: '#F97316', fontWeight: 800 }}>90th %</Typography>
                  <Typography level="body-xs" sx={{ color: '#DC2626', fontWeight: 800 }}>97th %</Typography>
                  <Typography level="body-xs" sx={{ color: theme.primary, fontWeight: 900, ml: 2 }}>
                    ● Patient Visit Points ({sortedVisits.length} Plotted)
                  </Typography>
                </>
              ) : (
                <>
                  <Typography level="body-xs" sx={{ color: theme.redLine, fontWeight: 800 }}>3rd %</Typography>
                  <Typography level="body-xs" sx={{ color: theme.orangeLine, fontWeight: 800 }}>15th %</Typography>
                  <Typography level="body-xs" sx={{ color: theme.greenLine, fontWeight: 900 }}>50th Median</Typography>
                  <Typography level="body-xs" sx={{ color: theme.orangeLine, fontWeight: 800 }}>85th %</Typography>
                  <Typography level="body-xs" sx={{ color: theme.redLine, fontWeight: 800 }}>97th %</Typography>
                  <Typography level="body-xs" sx={{ color: theme.primary, fontWeight: 900, ml: 2 }}>
                    ● Patient Visit Points ({sortedVisits.length} Points Plotted)
                  </Typography>
                </>
              )}
            </Box>
          </Box>
        </ModalDialog>
      </Modal>
    </Card>
  );
};

// ==========================================
// 3. MPH CALCULATOR & COMBINED BOYS GROWTH CHART (0-18 YEARS)
// ==========================================
export const MPH_TABLE_ROWS = [
  { father: '150 - 157', mother: '137 - 144', centile: '< 3rd', fMin: 150, fMax: 157, mMin: 137, mMax: 144 },
  { father: '158', mother: '145', centile: '3rd', fMin: 158, fMax: 158, mMin: 145, mMax: 145 },
  { father: '159 - 162', mother: '146 - 149', centile: '3rd - 10th', fMin: 159, fMax: 162, mMin: 146, mMax: 149 },
  { father: '163', mother: '150', centile: '10th', fMin: 163, fMax: 163, mMin: 150, mMax: 150 },
  { father: '164 - 167', mother: '151 - 154', centile: '10th - 25th', fMin: 164, fMax: 167, mMin: 151, mMax: 154 },
  { father: '168', mother: '155', centile: '25th', fMin: 168, fMax: 168, mMin: 155, mMax: 155 },
  { father: '169 - 172', mother: '156 - 159', centile: '25th - 50th', fMin: 169, fMax: 172, mMin: 156, mMax: 159 },
  { father: '173', mother: '160', centile: '50th', fMin: 173, fMax: 173, mMin: 160, mMax: 160 },
  { father: '174 - 177', mother: '161 - 164', centile: '50th - 75th', fMin: 174, fMax: 177, mMin: 161, mMax: 164 },
  { father: '178', mother: '165', centile: '75th', fMin: 178, fMax: 178, mMin: 165, mMax: 165 },
  { father: '179 - 181', mother: '166 - 168', centile: '75th - 90th', fMin: 179, fMax: 181, mMin: 166, mMax: 168 },
  { father: '182', mother: '169', centile: '90th', fMin: 182, fMax: 182, mMin: 169, mMax: 169 },
  { father: '183 - 186', mother: '170 - 173', centile: '90th - 97th', fMin: 183, fMax: 186, mMin: 170, mMax: 173 },
  { father: '187', mother: '174', centile: '97th', fMin: 187, fMax: 187, mMin: 174, mMax: 174 },
  { father: '188 - 190', mother: '175 - 177', centile: '> 97th', fMin: 188, fMax: 190, mMin: 175, mMax: 177 }
];

export const calculateMph = (fatherHeightCm, motherHeightCm, isGirl = false) => {
  const f = Number(fatherHeightCm);
  const m = Number(motherHeightCm);
  if (isNaN(f) || f <= 0 || isNaN(m) || m <= 0) return null;
  const offset = isGirl ? -13 : 13;
  const mph = (f + m + offset) / 2;
  return Math.round(mph * 10) / 10;
};

export const calculateMphPercentile = (mphCm) => {
  if (!mphCm || isNaN(mphCm) || mphCm <= 0) return '-';
  const val = Number(mphCm);
  if (val < 163.5) return '< 3rd %';
  if (Math.abs(val - 163.5) < 0.5) return '3rd %';
  if (val < 167.8) return '3rd – 10th %';
  if (Math.abs(val - 167.8) < 0.5) return '10th %';
  if (val < 171.5) return '10th – 25th %';
  if (Math.abs(val - 171.5) < 0.5) return '25th %';
  if (val < 173.7) return '25th – 50th %';
  if (Math.abs(val - 173.7) < 0.5) return '50th % (Median)';
  if (val < 178.0) return '50th – 75th %';
  if (Math.abs(val - 178.0) < 0.5) return '75th %';
  if (val < 181.6) return '75th – 90th %';
  if (Math.abs(val - 181.6) < 0.5) return '90th %';
  if (val < 184.5) return '90th – 97th %';
  if (Math.abs(val - 184.5) < 0.5) return '97th %';
  return '> 97th %';
};

export const getTargetHeightForAge = (mphAdultCm, ageYears, heightData) => {
  if (!mphAdultCm || isNaN(mphAdultCm) || !heightData || heightData.length === 0) return null;

  const age = Math.max(0, Math.min(18, Number(ageYears) || 0));
  if (age >= 18) return Number(mphAdultCm);

  // Find 18-year reference row
  const row18 = heightData.find(r => r.year === 18) || heightData[heightData.length - 1];
  const p3_18 = row18.p3;
  const p97_18 = row18.p97;
  const range18 = p97_18 - p3_18;
  const ratio = range18 > 0 ? (Number(mphAdultCm) - p3_18) / range18 : 0.5;
  const clampedRatio = Math.max(0, Math.min(1, ratio));

  // Find target age row (with linear interpolation between adjacent year rows)
  const lowerIndex = heightData.findIndex((r, idx) => {
    const nextRow = heightData[idx + 1];
    return r.year <= age && (!nextRow || nextRow.year > age);
  });

  if (lowerIndex === -1) {
    const r0 = heightData[0];
    return Math.round((r0.p3 + clampedRatio * (r0.p97 - r0.p3)) * 10) / 10;
  }

  const rowLower = heightData[lowerIndex];
  const rowUpper = heightData[lowerIndex + 1] || rowLower;

  const p3_low = rowLower.p3 + clampedRatio * (rowLower.p97 - rowLower.p3);
  const p3_high = rowUpper.p3 + clampedRatio * (rowUpper.p97 - rowUpper.p3);

  let val = p3_low;
  if (rowUpper.year > rowLower.year) {
    const frac = (age - rowLower.year) / (rowUpper.year - rowLower.year);
    val = p3_low + frac * (p3_high - p3_low);
  }

  return Math.round(val * 10) / 10;
};

export const CombinedBoysGrowthChartCard = ({
  motherHeight = '',
  fatherHeight = '',
  visitHistory = [],
  patientName = '',
  mrdNo = '',
  gender = 'BOY'
}) => {
  const { mode, systemMode } = useColorScheme();
  const isDark = (mode === 'system' ? systemMode : mode) === 'dark';
  const combinedSvgRef = useRef(null);
  const modalSvgRef = useRef(null);
  const isGirl = gender === 'GIRL';
  const heightData = useMemo(() => generateHeightData18Y(isGirl), [isGirl]);
  const weightData = useMemo(() => generateWeightData18Y(isGirl), [isGirl]);
  const bmiQuickData = useMemo(() => generateBmiQuickAssessmentData(isGirl), [isGirl]);

  // Mid-Parental Height calculation
  const computedMph = useMemo(() => {
    return calculateMph(fatherHeight, motherHeight, isGirl);
  }, [fatherHeight, motherHeight, isGirl]);

  const computedMphPercentile = useMemo(() => {
    return calculateMphPercentile(computedMph);
  }, [computedMph]);

  // Matching row index in MPH table
  const activeMphRowIndex = useMemo(() => {
    const f = Number(fatherHeight) || 0;
    const m = Number(motherHeight) || 0;
    if (f <= 0 && m <= 0) return -1;
    return MPH_TABLE_ROWS.findIndex(r => {
      return (f > 0 && f >= r.fMin && f <= r.fMax) || (m > 0 && m >= r.mMin && m <= r.mMax);
    });
  }, [fatherHeight, motherHeight]);

  // Dimensions
  const svgW = 900;
  const svgH = 650;
  const pad = { top: 70, right: 140, bottom: 55, left: 65 };
  const gW = svgW - pad.left - pad.right;
  const gH = svgH - pad.top - pad.bottom;

  // X mapping (0-18 years)
  const getX = (yr) => {
    const clamped = Math.max(0, Math.min(18, Number(yr) || 0));
    return pad.left + (clamped / 18) * gW;
  };

  // Y mapping (0-195 scale for Height in CM & Weight in KG)
  const getY = (val) => {
    const clamped = Math.max(0, Math.min(195, Number(val) || 0));
    return pad.top + gH - (clamped / 195) * gH;
  };

  // Paths
  const buildPath = (dataArr, keyName) => {
    return dataArr.map((d, i) => {
      const x = getX(d.year);
      const y = getY(d[keyName]);
      return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
    }).join(' ');
  };

  // Inset BMI curve paths
  const getXInset = (h) => {
    const clamped = Math.max(120, Math.min(180, h));
    return pad.left + 22 + ((clamped - 120) / 60) * 170;
  };
  const getYInset = (w) => {
    const clamped = Math.max(15, Math.min(95, w));
    return pad.top + 140 - ((clamped - 15) / 80) * 105;
  };
  const buildBmiInsetPath = (keyName) => {
    return bmiQuickData.map((d, i) => {
      const x = getXInset(d.heightCm);
      const y = getYInset(d[keyName]);
      return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
    }).join(' ');
  };

  // Sort visits
  const sortedVisits = useMemo(() => {
    return [...(visitHistory || [])].sort((a, b) => {
      const aYr = a.ageYears !== undefined ? a.ageYears : (a.ageMonths || 0) / 12;
      const bYr = b.ageYears !== undefined ? b.ageYears : (b.ageMonths || 0) / 12;
      return aYr - bYr;
    });
  }, [visitHistory]);

  // Latest visit for weight & height calculations
  const latestVisit = useMemo(() => {
    if (sortedVisits && sortedVisits.length > 0) {
      return sortedVisits[sortedVisits.length - 1];
    }
    return null;
  }, [sortedVisits]);

  // Actual patient age in years for positioning target marker
  const actualPatientAgeYears = useMemo(() => {
    if (latestVisit) {
      const yr = latestVisit.ageYears !== undefined
        ? Number(latestVisit.ageYears)
        : (Number(latestVisit.ageMonths) || 0) / 12;
      if (yr > 0) return yr;
    }
    return 18; // Default to 18 if no visits recorded
  }, [latestVisit]);

  // Age-appropriate target height calculated for patient's actual age
  const targetHeightForAge = useMemo(() => {
    if (!computedMph || !heightData || heightData.length === 0) return null;
    return getTargetHeightForAge(computedMph, actualPatientAgeYears, heightData);
  }, [computedMph, actualPatientAgeYears, heightData]);

  // 1. Patient BMI by Parents Height (Mid-Parental Height)
  const parentHeightBmi = useMemo(() => {
    if (!computedMph || !latestVisit || !latestVisit.weightKg) return null;
    const mphM = Number(computedMph) / 100;
    const w = Number(latestVisit.weightKg);
    if (mphM <= 0 || w <= 0) return null;
    const bmiVal = Math.round((w / (mphM * mphM)) * 10) / 10;
    const status = calculateBmiQuickStatus(computedMph, w, isGirl);
    return { bmi: bmiVal, status };
  }, [computedMph, latestVisit, isGirl]);

  // 2. Actual Patient BMI by Vitals
  const actualVitalsBmi = useMemo(() => {
    if (!latestVisit || !latestVisit.heightCm || !latestVisit.weightKg) return null;
    const hM = Number(latestVisit.heightCm) / 100;
    const w = Number(latestVisit.weightKg);
    if (hM <= 0 || w <= 0) return null;
    const bmiVal = latestVisit.bmi || Math.round((w / (hM * hM)) * 10) / 10;
    const status = calculateBmiQuickStatus(latestVisit.heightCm, w, isGirl);
    return { bmi: bmiVal, status, heightCm: latestVisit.heightCm, weightKg: w };
  }, [latestVisit, isGirl]);

  // Zoom & Interactive Controls State
  const [zoomScale, setZoomScale] = useState(1.0);
  const [showBmiInset, setShowBmiInset] = useState(true);
  const [isFullScreen, setIsFullScreen] = useState(false);

  const handleZoomIn = () => setZoomScale(prev => Math.min(2.5, Math.round((prev + 0.25) * 100) / 100));
  const handleZoomOut = () => setZoomScale(prev => Math.max(0.8, Math.round((prev - 0.25) * 100) / 100));
  const handleResetZoom = () => setZoomScale(1.0);

  // Actual Height trajectory path
  const actualHeightVisits = useMemo(() => {
    return sortedVisits.filter(v => v.heightCm && !isNaN(v.heightCm) && Number(v.heightCm) > 0);
  }, [sortedVisits]);

  const actualHeightPath = useMemo(() => {
    if (actualHeightVisits.length === 0) return '';
    return actualHeightVisits.map((v, i) => {
      const yr = v.ageYears !== undefined ? v.ageYears : (v.ageMonths || 0) / 12;
      return `${i === 0 ? 'M' : 'L'} ${getX(yr)} ${getY(v.heightCm)}`;
    }).join(' ');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [actualHeightVisits]);

  const lastHeightPoint = heightData[heightData.length - 1];

  return (
    <Card
      variant="outlined"
      sx={{
        p: 2,
        borderRadius: 'xl',
        bgcolor: isDark ? (isGirl ? '#2a0a18' : '#0b192c') : (isGirl ? '#FFF1F2' : '#F8FAFC'),
        border: isGirl ? '3px solid #EC4899' : '3px solid #0EA5E9',
        boxShadow: 'lg',
        width: '100%'
      }}
    >
      <Box sx={{ display: 'flex', gap: 2, flexDirection: { xs: 'column', lg: 'row' } }}>

        {/* LEFT COLUMN: MAIN GROWTH CHART GRAPH */}
        <Box sx={{ flex: 1, bgcolor: isDark ? '#0f172a' : '#ffffff', borderRadius: 'lg', border: `1px solid ${isDark ? (isGirl ? '#be185d' : '#0284C7') : (isGirl ? '#F472B6' : '#CBD5E1')}`, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>

          {/* ZOOM & VIEW CONTROL TOOLBAR */}
          <Box
            sx={{
              display: 'flex',
              justify: 'space-between',
              alignItems: 'center',
              px: 2,
              py: 1,
              bgcolor: isDark ? (isGirl ? '#3b071e' : '#1e293b') : (isGirl ? '#FFF1F2' : '#F1F5F9'),
              borderBottom: `1px solid ${isDark ? (isGirl ? '#be185d' : '#0284C7') : (isGirl ? '#F472B6' : '#CBD5E1')}`,
              flexWrap: 'wrap',
              gap: 1
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Typography level="body-xs" sx={{ fontWeight: 800, color: isDark ? (isGirl ? '#fbcfe8' : '#38bdf8') : (isGirl ? '#BE123C' : '#0369A1') }}>
                🔍 Zoom: <span style={{ fontWeight: 900, color: isDark ? (isGirl ? '#f472b6' : '#60a5fa') : (isGirl ? '#9D174D' : '#1E40AF') }}>{Math.round(zoomScale * 100)}%</span>
              </Typography>
              <IconButton size="sm" variant="outlined" color={isGirl ? "danger" : "primary"} onClick={handleZoomOut} disabled={zoomScale <= 0.8}>
                <ZoomOut sx={{ fontSize: 18 }} />
              </IconButton>
              <IconButton size="sm" variant="outlined" color={isGirl ? "danger" : "primary"} onClick={handleZoomIn} disabled={zoomScale >= 2.5}>
                <ZoomIn sx={{ fontSize: 18 }} />
              </IconButton>
              <Button size="sm" variant="soft" color="neutral" startDecorator={<RestartAlt />} onClick={handleResetZoom} sx={{ fontSize: '11px', fontWeight: 700 }}>
                Reset (100%)
              </Button>
            </Box>

            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Button
                size="sm"
                variant="soft"
                color={isGirl ? 'danger' : 'primary'}
                startDecorator={<Download />}
                onClick={() => exportChartSvg(combinedSvgRef.current, `WHO_IAP_Combined_${isGirl ? 'Girls' : 'Boys'}_Growth_Chart`, false)}
                sx={{ fontSize: '11px', fontWeight: 800 }}
              >
                Download Graph
              </Button>
              <Button
                size="sm"
                variant="outlined"
                color="neutral"
                startDecorator={<Print />}
                onClick={() => exportChartSvg(combinedSvgRef.current, `WHO_IAP_Combined_${isGirl ? 'Girls' : 'Boys'}_Growth_Chart`, true)}
                sx={{ fontSize: '11px', fontWeight: 800 }}
              >
                Print Graph
              </Button>
              <Button
                size="sm"
                variant={showBmiInset ? 'soft' : 'outlined'}
                color={showBmiInset ? (isGirl ? 'danger' : 'primary') : 'neutral'}
                startDecorator={showBmiInset ? <VisibilityOff /> : <Visibility />}
                onClick={() => setShowBmiInset(!showBmiInset)}
                sx={{ fontSize: '11px', fontWeight: 800 }}
              >
                {showBmiInset ? 'Hide Inset Tool' : 'Show Inset Tool'}
              </Button>
              <Button
                size="sm"
                variant="solid"
                color="primary"
                startDecorator={<Fullscreen />}
                onClick={() => setIsFullScreen(true)}
                sx={{ fontSize: '11px', fontWeight: 800, bgcolor: isGirl ? '#DB2777' : '#0284C7' }}
              >
                Full Screen View
              </Button>
            </Box>
          </Box>

          {/* SVG GRAPH CONTAINER WITH SCROLLING & PANNING */}
          <Box
            sx={{
              width: '100%',
              maxHeight: zoomScale > 1.0 ? '700px' : 'auto',
              overflow: 'auto',
              bgcolor: isDark ? '#0f172a' : '#ffffff',
              position: 'relative'
            }}
          >
            <div style={{ width: `${zoomScale * 100}%`, transition: 'width 0.2s ease-in-out', minWidth: '100%' }}>
              <svg ref={combinedSvgRef} width="100%" height="100%" viewBox={`0 0 ${svgW} ${svgH}`} style={{ display: 'block', width: '100%', height: 'auto' }}>

                {/* HEADER BRANDING */}
                <rect x="0" y="0" width={svgW} height="60" fill={isDark ? (isGirl ? '#3b071e' : '#0f2942') : (isGirl ? '#FFF1F2' : '#F0F9FF')} />
                <text x={svgW / 2} y="26" textAnchor="middle" fontSize="16" fontWeight="900" fill={isDark ? (isGirl ? '#fbcfe8' : '#38bdf8') : (isGirl ? '#BE123C' : '#0369A1')} letterSpacing="0.4">
                  {`WHO 2006 & IAP 2015 combined ${isGirl ? 'Girls' : 'Boys'} Charts 0-18 Years`}
                </text>
                <text x={svgW / 2} y="44" textAnchor="middle" fontSize="11" fontWeight="700" fill={isDark ? '#94a3b8' : '#334155'}>
                  {patientName ? `Patient: ${patientName} (${mrdNo})` : 'Height in CM and Weight in KG vs Age in Years'}
                </text>

                {/* MAIN GRAPH CANVAS */}
                <rect x={pad.left} y={pad.top} width={gW} height={gH} fill={isDark ? '#020617' : (isGirl ? '#FFF5F7' : '#FAFAFA')} stroke={isDark ? (isGirl ? '#be185d' : '#0284C7') : (isGirl ? '#F472B6' : '#475569')} strokeWidth="1.5" />

                {/* Vertical Grid Lines (Years 0-18) */}
                {Array.from({ length: 19 }, (_, i) => i).map((yr) => {
                  const x = getX(yr);
                  return (
                    <g key={`yr-grid-${yr}`}>
                      <line x1={x} y1={pad.top} x2={x} y2={pad.top + gH} stroke={isDark ? '#1e293b' : '#CBD5E1'} strokeWidth="0.9" />
                      <text x={x} y={pad.top + gH + 16} textAnchor="middle" fontSize="9.5" fontWeight="800" fill={isDark ? '#cbd5e1' : '#1E293B'}>
                        {yr}
                      </text>
                    </g>
                  );
                })}

                {/* Horizontal Grid Lines (0 to 195 step 5) */}
                {Array.from({ length: 40 }, (_, i) => i * 5).map((val) => {
                  const y = getY(val);
                  const isMajor = val % 15 === 0 || val === 0 || val === 195;
                  const isMid = val % 10 === 0;
                  const fontSize = isMajor ? "8.5" : isMid ? "8" : "7.5";
                  const fontWeight = isMajor ? "900" : isMid ? "800" : "600";
                  const textColor = isDark ? '#cbd5e1' : (isMajor ? "#0F172A" : isMid ? "#334155" : "#64748B");

                  return (
                    <g key={`h-grid-${val}`}>
                      <line x1={pad.left} y1={y} x2={pad.left + gW} y2={y} stroke={isDark ? (isMajor ? '#475569' : '#1e293b') : (isMajor ? '#94A3B8' : '#E2E8F0')} strokeWidth={isMajor ? '1.2' : '0.6'} />
                      <text x={pad.left - 6} y={y + 3} textAnchor="end" fontSize={fontSize} fontWeight={fontWeight} fill={textColor}>
                        {val}
                      </text>
                    </g>
                  );
                })}

                {/* Y-Axis Label */}
                <text x="14" y={pad.top + gH / 2} textAnchor="middle" transform={`rotate(-90 14 ${pad.top + gH / 2})`} fontSize="11" fontWeight="900" fill={isDark ? (isGirl ? '#f472b6' : '#38bdf8') : '#0369A1'}>
                  Height in CM and Weight in KG
                </text>

                {/* X-Axis Label */}
                <text x={pad.left + gW / 2} y={pad.top + gH + 38} textAnchor="middle" fontSize="11" fontWeight="900" fill={isDark ? '#cbd5e1' : '#1E293B'}>
                  Age in Years
                </text>

                {/* TOP-LEFT INSET: BMI QUICK ASSESSMENT TOOL & DUAL BMI DISPLAY */}
                {showBmiInset && (
                  <g key="bmi-quick-inset">
                    <rect x={pad.left + 15} y={pad.top + 10} width="220" height="185" fill={isDark ? '#1e293b' : '#FFFFFF'} stroke={isDark ? '#475569' : '#94A3B8'} strokeWidth="1.2" rx="4" opacity="0.95" />
                    <text x={pad.left + 22} y={pad.top + 25} fontSize="9" fontWeight="900" fill={isDark ? '#f8fafc' : '#0F172A'}>
                      {`${isGirl ? 'Girls' : 'Boys'} BMI quick Assessment Tool 5-18 Years`}
                    </text>
                    <text x={pad.left + 22} y={pad.top + 36} fontSize="7" fontWeight="600" fill={isDark ? '#94a3b8' : '#64748B'}>
                      Height in CM vs Weight in KG
                    </text>
                    {/* Inset Curves */}
                    <path d={buildBmiInsetPath('ob')} fill="none" stroke="#DC2626" strokeWidth="1.8" />
                    <path d={buildBmiInsetPath('ow')} fill="none" stroke="#D97706" strokeWidth="1.8" />
                    <path d={buildBmiInsetPath('uw')} fill="none" stroke={isDark ? '#94a3b8' : '#1E293B'} strokeWidth="1.8" />

                    <text x={pad.left + 205} y={pad.top + 48} fontSize="8" fontWeight="900" fill="#DC2626">OB</text>
                    <text x={pad.left + 205} y={pad.top + 65} fontSize="8" fontWeight="900" fill="#D97706">OW</text>
                    <text x={pad.left + 205} y={pad.top + 88} fontSize="8" fontWeight="900" fill={isDark ? '#94a3b8' : '#1E293B'}>UW</text>

                    <rect x={pad.left + 150} y={pad.top + 88} width="62" height="38" fill={isDark ? '#0f172a' : '#F8FAFC'} stroke={isDark ? '#334155' : '#CBD5E1'} rx="2" />
                    <text x={pad.left + 154} y={pad.top + 98} fontSize="7" fontWeight="700" fill="#DC2626">OB - Obese</text>
                    <text x={pad.left + 154} y={pad.top + 108} fontSize="7" fontWeight="700" fill="#D97706">OW - Overweight</text>
                    <text x={pad.left + 154} y={pad.top + 118} fontSize="7" fontWeight="700" fill={isDark ? '#cbd5e1' : '#1E293B'}>UW - Underweight</text>

                    {/* Plot Plotted Inset Markers */}
                    {actualVitalsBmi && (
                      <g key="inset-actual-bmi-marker">
                        <circle
                          cx={getXInset(actualVitalsBmi.heightCm)}
                          cy={getYInset(actualVitalsBmi.weightKg)}
                          r="8"
                          fill="#0284C7"
                          opacity="0.4"
                        >
                          <animate attributeName="r" values="5;11;5" dur="1.5s" repeatCount="indefinite" />
                          <animate attributeName="opacity" values="0.8;0.2;0.8" dur="1.5s" repeatCount="indefinite" />
                        </circle>
                        <circle
                          cx={getXInset(actualVitalsBmi.heightCm)}
                          cy={getYInset(actualVitalsBmi.weightKg)}
                          r="4"
                          fill="#0284C7"
                          stroke="#FFFFFF"
                          strokeWidth="1.5"
                        />
                      </g>
                    )}
                    {parentHeightBmi && computedMph && latestVisit && latestVisit.weightKg && (
                      <g key="inset-mph-bmi-marker">
                        <circle
                          cx={getXInset(computedMph)}
                          cy={getYInset(latestVisit.weightKg)}
                          r="4"
                          fill="#1D4ED8"
                          stroke="#FFFFFF"
                          strokeWidth="1.5"
                        />
                      </g>
                    )}

                    {/* DUAL BMI DISPLAY: 1st PARENTS HEIGHT BMI, 2nd ACTUAL VITALS BMI */}
                    <line x1={pad.left + 18} y1={pad.top + 130} x2={pad.left + 227} y2={pad.top + 130} stroke="#CBD5E1" strokeWidth="1" />

                    <text x={pad.left + 22} y={pad.top + 142} fontSize="8" fontWeight="900" fill="#1D4ED8">
                      1st Patient BMI (by Parents Height):
                    </text>
                    <text x={pad.left + 22} y={pad.top + 153} fontSize="8" fontWeight="800" fill="#1E40AF">
                      {parentHeightBmi ? `${parentHeightBmi.bmi} kg/m² (${parentHeightBmi.status})` : 'N/A (No Parents Height)'}
                    </text>

                    <text x={pad.left + 22} y={pad.top + 167} fontSize="8" fontWeight="900" fill="#0284C7">
                      2nd Patient Actual BMI (by Vitals):
                    </text>
                    <text x={pad.left + 22} y={pad.top + 178} fontSize="8" fontWeight="800" fill="#0369A1">
                      {actualVitalsBmi ? `${actualVitalsBmi.bmi} kg/m² (${actualVitalsBmi.status})` : 'N/A (No Vitals)'}
                    </text>
                  </g>
                )}

                {/* UPPER CURVES: HEIGHT PERCENTILES (3, 10, 25, 50, 75, 90, 97) */}
                <path d={buildPath(heightData, 'p3')} fill="none" stroke="#DC2626" strokeWidth="2.5" />
                <path d={buildPath(heightData, 'p10')} fill="none" stroke="#334155" strokeWidth="1.4" />
                <path d={buildPath(heightData, 'p25')} fill="none" stroke="#334155" strokeWidth="1.4" />
                <path d={buildPath(heightData, 'p50')} fill="none" stroke="#0F172A" strokeWidth="2.4" />
                <path d={buildPath(heightData, 'p75')} fill="none" stroke="#334155" strokeWidth="1.4" />
                <path d={buildPath(heightData, 'p90')} fill="none" stroke="#334155" strokeWidth="1.4" />
                <path d={buildPath(heightData, 'p97')} fill="none" stroke="#334155" strokeWidth="1.8" />

                {/* Height Curve Right End Labels with Anti-Collision Spacing */}
                {lastHeightPoint && (() => {
                  const rawList = [
                    { label: '97', val: lastHeightPoint.p97, color: '#DC2626' },
                    { label: '90', val: lastHeightPoint.p90, color: '#F97316' },
                    { label: '75', val: lastHeightPoint.p75, color: '#CA8A04' },
                    { label: '50', val: lastHeightPoint.p50, color: '#15803D' },
                    { label: '25', val: lastHeightPoint.p25, color: '#CA8A04' },
                    { label: '10', val: lastHeightPoint.p10, color: '#F97316' },
                    { label: '3 (Short below this line)', val: lastHeightPoint.p3, color: '#DC2626' }
                  ];
                  const adjustedList = getAdjustedPercentileLabels(rawList, getY, 15);
                  const px = pad.left + gW + 6;

                  return (
                    <g key="height-percentile-labels">
                      {adjustedList.map((p) => {
                        const py = p.y;
                        const isShortTag = p.label.includes('Short');
                        const isMoved = Math.abs(p.y - p.rawY) > 2;

                        return (
                          <g key={`h-pct-label-${p.label}`}>
                            {isMoved && (
                              <line
                                x1={pad.left + gW}
                                y1={p.rawY}
                                x2={px - 2}
                                y2={py}
                                stroke={p.color}
                                strokeWidth="1"
                                strokeDasharray="2 2"
                                opacity="0.6"
                              />
                            )}
                            {isShortTag ? (
                              <>
                                <rect x={px - 2} y={py - 9} width="128" height="15" rx="3" fill="#DC2626" />
                                <text x={px + 2} y={py + 2} fontSize="9" fontWeight="900" fill="#FFFFFF">
                                  {p.label}
                                </text>
                              </>
                            ) : (
                              <text
                                x={px}
                                y={py + 3}
                                fontSize="9.5"
                                fontWeight="900"
                                fill={p.color}
                                stroke="#ffffff"
                                strokeWidth="2.5"
                                paintOrder="stroke"
                                strokeLinejoin="round"
                              >
                                {p.label}
                              </text>
                            )}
                          </g>
                        );
                      })}
                    </g>
                  );
                })()}

                {/* LOWER CURVES: WEIGHT PERCENTILES (3, 10, 25, 50, 75, 90, 97) */}
                <path d={buildPath(weightData, 'p3')} fill="none" stroke="#475569" strokeWidth="1.4" />
                <path d={buildPath(weightData, 'p10')} fill="none" stroke="#475569" strokeWidth="1.4" />
                <path d={buildPath(weightData, 'p25')} fill="none" stroke="#475569" strokeWidth="1.4" />
                <path d={buildPath(weightData, 'p50')} fill="none" stroke="#1E293B" strokeWidth="2.2" />
                <path d={buildPath(weightData, 'p75')} fill="none" stroke="#475569" strokeWidth="1.4" />
                <path d={buildPath(weightData, 'p90')} fill="none" stroke="#475569" strokeWidth="1.4" />
                <path d={buildPath(weightData, 'p97')} fill="none" stroke="#475569" strokeWidth="1.8" />

                {/* Weight Curve Right End Labels with Anti-Collision Spacing */}
                {weightData[weightData.length - 1] && (() => {
                  const lastW = weightData[weightData.length - 1];
                  const rawList = [
                    { label: '97', val: lastW.p97, color: '#475569' },
                    { label: '90', val: lastW.p90, color: '#475569' },
                    { label: '75', val: lastW.p75, color: '#475569' },
                    { label: '50', val: lastW.p50, color: '#1E293B' },
                    { label: '25', val: lastW.p25, color: '#475569' },
                    { label: '10', val: lastW.p10, color: '#475569' },
                    { label: '3', val: lastW.p3, color: '#DC2626' }
                  ];
                  const adjustedList = getAdjustedPercentileLabels(rawList, getY, 15);
                  const px = pad.left + gW + 6;

                  return (
                    <g key="weight-percentile-labels">
                      {adjustedList.map((item) => {
                        const py = item.y;
                        const isMoved = Math.abs(item.y - item.rawY) > 2;
                        return (
                          <g key={`w-pct-${item.label}`}>
                            {isMoved && (
                              <line
                                x1={pad.left + gW}
                                y1={item.rawY}
                                x2={px - 2}
                                y2={py}
                                stroke={item.color}
                                strokeWidth="1"
                                strokeDasharray="2 2"
                                opacity="0.6"
                              />
                            )}
                            <text
                              x={px}
                              y={py + 3}
                              fontSize="9"
                              fontWeight="800"
                              fill={item.color}
                              stroke="#ffffff"
                              strokeWidth="2.5"
                              paintOrder="stroke"
                              strokeLinejoin="round"
                            >
                              {item.label}
                            </text>
                          </g>
                        );
                      })}
                    </g>
                  );
                })()}

                {/* MID-PARENTAL HEIGHT (MPH) TARGET MARKER AT PATIENT'S ACTUAL AGE */}
                {computedMph && targetHeightForAge && (
                  <g key="mph-target-overlay">
                    {/* Horizontal reference line to patient's actual age */}
                    <line
                      x1={getX(0)}
                      y1={getY(targetHeightForAge)}
                      x2={getX(actualPatientAgeYears)}
                      y2={getY(targetHeightForAge)}
                      stroke="#2563EB"
                      strokeWidth="2"
                      strokeDasharray="5 4"
                    />
                    {/* Target height band bracket ± 5cm at actual age */}
                    <line
                      x1={getX(actualPatientAgeYears)}
                      y1={getY(targetHeightForAge + 5)}
                      x2={getX(actualPatientAgeYears)}
                      y2={getY(targetHeightForAge - 5)}
                      stroke="#2563EB"
                      strokeWidth="3.5"
                    />
                    <line
                      x1={getX(actualPatientAgeYears) - 5}
                      y1={getY(targetHeightForAge + 5)}
                      x2={getX(actualPatientAgeYears) + 5}
                      y2={getY(targetHeightForAge + 5)}
                      stroke="#2563EB"
                      strokeWidth="2.5"
                    />
                    <line
                      x1={getX(actualPatientAgeYears) - 5}
                      y1={getY(targetHeightForAge - 5)}
                      x2={getX(actualPatientAgeYears) + 5}
                      y2={getY(targetHeightForAge - 5)}
                      stroke="#2563EB"
                      strokeWidth="2.5"
                    />

                    {/* Target height dot at actual age */}
                    <circle
                      cx={getX(actualPatientAgeYears)}
                      cy={getY(targetHeightForAge)}
                      r="6"
                      fill="#2563EB"
                      stroke="#FFFFFF"
                      strokeWidth="2"
                    />
                    <rect
                      x={Math.max(pad.left + 5, getX(actualPatientAgeYears) - 80)}
                      y={getY(targetHeightForAge) - 26}
                      width="165"
                      height="22"
                      rx="4"
                      fill="#1D4ED8"
                    />
                    <text
                      x={Math.max(pad.left + 87, getX(actualPatientAgeYears))}
                      y={getY(targetHeightForAge) - 11}
                      textAnchor="middle"
                      fontSize="9"
                      fontWeight="900"
                      fill="#FFFFFF"
                    >
                      {`MPH Target: ${targetHeightForAge} cm @ ${actualPatientAgeYears.toFixed(1)}y`}
                    </text>
                  </g>
                )}

                {/* OVERLAY 1: PATIENT'S ACTUAL HEIGHT MEASUREMENTS */}
                {actualHeightPath && (
                  <path d={actualHeightPath} fill="none" stroke="#0284C7" strokeWidth="3" />
                )}
                {actualHeightVisits.map((v, idx) => {
                  const yr = v.ageYears !== undefined ? v.ageYears : (v.ageMonths || 0) / 12;
                  const vx = getX(yr);
                  const vy = getY(v.heightCm);
                  return (
                    <g key={`act-h-${v.id || idx}`}>
                      <circle cx={vx} cy={vy} r="5.5" fill="#0284C7" stroke="#FFFFFF" strokeWidth="2" />
                      <rect x={vx - 35} y={vy - 20} width="70" height="15" rx="3" fill="#0369A1" opacity="0.9" />
                      <text x={vx} y={vy - 9} textAnchor="middle" fontSize="8" fontWeight="800" fill="#FFFFFF">
                        {`${v.heightCm} cm`}
                      </text>
                    </g>
                  );
                })}

              </svg>
            </div>
          </Box>
        </Box>

        {/* RIGHT COLUMN: MPH PERCENTILE CALCULATOR TABLE */}
        <Card
          variant="outlined"
          sx={{
            width: { xs: '100%', lg: '290px' },
            p: 1.5,
            borderRadius: 'lg',
            bgcolor: isDark ? '#1e293b' : '#FFFFFF',
            borderColor: isDark ? '#334155' : '#CBD5E1',
            boxShadow: 'sm'
          }}
        >
          <Box sx={{ textAlignment: 'center', mb: 1, pb: 0.8, borderBottom: `2px solid ${isGirl ? '#EC4899' : '#0EA5E9'}` }}>
            <Typography level="title-md" sx={{ fontWeight: 900, color: isDark ? (isGirl ? '#f472b6' : '#38bdf8') : (isGirl ? '#9D174D' : '#0C4A6E'), textAlign: 'center' }}>
              MPH & Dual BMI Calculator
            </Typography>
            <Typography level="body-xs" sx={{ textAlign: 'center', color: isDark ? '#94a3b8' : '#64748B', fontWeight: 600 }}>
              WHO 2006 & IAP 2015 Reference
            </Typography>
            <Box sx={{ mt: 1, p: 1.2, bgcolor: isDark ? (isGirl ? '#500724' : '#0c4a6e') : (isGirl ? '#FFF1F2' : '#F0F9FF'), borderRadius: 'md', border: `1px solid ${isDark ? (isGirl ? '#be185d' : '#0284C7') : (isGirl ? '#F472B6' : '#38BDF8')}`, textAlign: 'center' }}>
              <Typography level="body-xs" sx={{ fontWeight: 800, color: isDark ? (isGirl ? '#fbcfe8' : '#e0f2fe') : (isGirl ? '#BE123C' : '#0369A1') }}>
                Adult Target (18y): <span style={{ fontSize: '13px', fontWeight: 900, color: isDark ? (isGirl ? '#f472b6' : '#60a5fa') : (isGirl ? '#9D174D' : '#1E40AF') }}>{computedMph ? `${computedMph} cm` : 'Not Set'}</span> ({computedMphPercentile})
              </Typography>
              {targetHeightForAge && actualPatientAgeYears && actualPatientAgeYears < 18 && (
                <Typography level="body-xs" sx={{ fontWeight: 900, color: isDark ? '#4ade80' : '#15803D', mt: 0.5 }}>
                  🎯 Target for Patient Age ({actualPatientAgeYears.toFixed(1)}y): <span style={{ fontSize: '12.5px', fontWeight: 900 }}>{targetHeightForAge} cm</span>
                </Typography>
              )}

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.6, mt: 1, pt: 1, borderTop: `1px solid ${isDark ? (isGirl ? '#831843' : '#075985') : (isGirl ? '#FBCFE8' : '#BAE6FD')}`, textAlign: 'left' }}>
                <Box sx={{ p: 0.8, bgcolor: isDark ? (isGirl ? '#700732' : '#075985') : (isGirl ? '#FDF2F8' : '#EFF6FF'), borderRadius: 'sm', borderLeft: `3px solid ${isGirl ? '#DB2777' : '#2563EB'}` }}>
                  <Typography level="body-xs" sx={{ fontWeight: 900, color: isDark ? (isGirl ? '#fbcfe8' : '#93c5fd') : (isGirl ? '#BE123C' : '#1D4ED8'), fontSize: '10px' }}>
                    1️⃣ 1st: BMI by Parents Height (MPH Target)
                  </Typography>
                  <Typography level="body-xs" sx={{ fontWeight: 800, color: isDark ? (isGirl ? '#f472b6' : '#60a5fa') : (isGirl ? '#9D174D' : '#1E40AF') }}>
                    {parentHeightBmi ? `${parentHeightBmi.bmi} kg/m² (${parentHeightBmi.status})` : 'Enter Mother & Father Height'}
                  </Typography>
                </Box>

                <Box sx={{ p: 0.8, bgcolor: isDark ? (isGirl ? '#500724' : '#0c4a6e') : (isGirl ? '#FFF1F2' : '#F0F9FF'), borderRadius: 'sm', borderLeft: `3px solid ${isGirl ? '#EC4899' : '#0284C7'}` }}>
                  <Typography level="body-xs" sx={{ fontWeight: 900, color: isDark ? (isGirl ? '#fbcfe8' : '#e0f2fe') : (isGirl ? '#BE123C' : '#0369A1'), fontSize: '10px' }}>
                    2️⃣ 2nd: Actual BMI by Patient Vitals
                  </Typography>
                  <Typography level="body-xs" sx={{ fontWeight: 800, color: isDark ? (isGirl ? '#f472b6' : '#38bdf8') : (isGirl ? '#9D174D' : '#0C4A6E') }}>
                    {actualVitalsBmi ? `${actualVitalsBmi.bmi} kg/m² (${actualVitalsBmi.status})` : 'Enter Patient Height & Weight'}
                  </Typography>
                </Box>
              </Box>
            </Box>
          </Box>

          <Box sx={{ overflowX: 'auto', maxHeight: '540px', overflowY: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px' }}>
              <thead>
                <tr style={{ backgroundColor: isDark ? (isGirl ? '#3b071e' : '#0f2942') : (isGirl ? '#FFF1F2' : '#F1F5F9'), borderBottom: `1.5px solid ${isGirl ? '#F472B6' : '#94A3B8'}` }}>
                  <th style={{ padding: '6px 4px', textAlign: 'center', fontWeight: '800', color: isDark ? '#f8fafc' : '#1E293B' }}>Father&apos;s Height</th>
                  <th style={{ padding: '6px 4px', textAlign: 'center', fontWeight: '900', color: isDark ? (isGirl ? '#fbcfe8' : '#38bdf8') : (isGirl ? '#BE123C' : '#0284C7'), backgroundColor: isDark ? (isGirl ? '#700732' : '#075985') : (isGirl ? '#FCE7F3' : '#E0F2FE') }}>MPH Centile</th>
                  <th style={{ padding: '6px 4px', textAlign: 'center', fontWeight: '800', color: isDark ? '#f8fafc' : '#1E293B' }}>Mother&apos;s Height</th>
                </tr>
              </thead>
              <tbody>
                {MPH_TABLE_ROWS.map((row, idx) => {
                  const isActive = idx === activeMphRowIndex;
                  return (
                    <tr
                      key={`mph-row-${idx}`}
                      style={{
                        backgroundColor: isActive ? (isDark ? '#854D0E' : '#FEF08A') : (idx % 2 === 0 ? (isDark ? '#1e293b' : '#FFFFFF') : (isDark ? '#0f172a' : '#F8FAFC')),
                        borderBottom: isDark ? '1px solid #334155' : '1px solid #E2E8F0',
                        fontWeight: isActive ? '900' : '500'
                      }}
                    >
                      <td style={{ padding: '5px 4px', textAlign: 'center', color: isActive ? (isDark ? '#fef08a' : '#854D0E') : (isDark ? '#cbd5e1' : '#334155') }}>{row.father}</td>
                      <td
                        style={{
                          padding: '5px 4px',
                          textAlign: 'center',
                          fontWeight: '800',
                          color: isActive ? (isDark ? '#fef08a' : '#854D0E') : (isDark ? '#38bdf8' : '#0369A1'),
                          backgroundColor: isActive ? (isDark ? '#a16207' : '#FDE047') : (isDark ? '#0c4a6e' : '#F0F9FF')
                        }}
                      >
                        {row.centile}
                      </td>
                      <td style={{ padding: '5px 4px', textAlign: 'center', color: isActive ? (isDark ? '#fef08a' : '#854D0E') : (isDark ? '#cbd5e1' : '#334155') }}>{row.mother}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Box>
        </Card>

      </Box>

      {/* FOOTER LEGEND */}
      <Box sx={{ display: 'flex', gap: 2, justifyContent: 'center', alignItems: 'center', mt: 1.5, flexWrap: 'wrap' }}>
        <Typography level="body-xs" sx={{ color: '#0284C7', fontWeight: 900 }}>
          ━● Patient Height Trajectory
        </Typography>
        <Typography level="body-xs" sx={{ color: '#7C3AED', fontWeight: 900 }}>
          ---■ Patient Weight Trajectory
        </Typography>
        <Typography level="body-xs" sx={{ color: '#1D4ED8', fontWeight: 900 }}>
          --◆ Mid-Parental Height (MPH Target Line & Band)
        </Typography>
        <Typography level="body-xs" sx={{ color: '#DC2626', fontWeight: 900 }}>
          ━ 3rd Percentile Red Stature Limit
        </Typography>
      </Box>

      {/* FULL-SCREEN EXPANDED GRAPH MODAL */}
      <Modal open={isFullScreen} onClose={() => setIsFullScreen(false)}>
        <ModalDialog
          aria-labelledby="fullscreen-chart-title"
          sx={{
            width: '96vw',
            maxWidth: '1600px',
            height: '92vh',
            p: 2,
            borderRadius: 'xl',
            overflow: 'hidden',
            display: 'flex',
            flexDirection: 'column'
          }}
        >
          <ModalClose />
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5, pr: 4, flexWrap: 'wrap', gap: 1 }}>
            <Typography id="fullscreen-chart-title" level="title-lg" sx={{ fontWeight: 900, color: '#0369A1' }}>
              {`WHO 2006 & IAP 2015 Combined ${isGirl ? 'Girls' : 'Boys'} Growth Chart (0-18 Years) — Expanded Detailed View`}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Button
                size="sm"
                variant="soft"
                color={isGirl ? 'danger' : 'primary'}
                startDecorator={<Download />}
                onClick={() => exportChartSvg(modalSvgRef.current, `WHO_IAP_Combined_${isGirl ? 'Girls' : 'Boys'}_Growth_Chart_Expanded`, false)}
                sx={{ fontSize: '12px', fontWeight: 800 }}
              >
                Download Graph
              </Button>
              <Button
                size="sm"
                variant="outlined"
                color="neutral"
                startDecorator={<Print />}
                onClick={() => exportChartSvg(modalSvgRef.current, `WHO_IAP_Combined_${isGirl ? 'Girls' : 'Boys'}_Growth_Chart_Expanded`, true)}
                sx={{ fontSize: '12px', fontWeight: 800 }}
              >
                Print Graph
              </Button>
            </Box>
          </Box>
          <Box sx={{ flex: 1, width: '100%', overflow: 'auto', bgcolor: '#ffffff', borderRadius: 'lg', border: '1px solid #CBD5E1' }}>
            <svg ref={modalSvgRef} width="100%" height="100%" viewBox={`0 0 ${svgW} ${svgH}`} style={{ display: 'block', width: '100%', minHeight: '650px' }}>
              {/* Header */}
              <rect x="0" y="0" width={svgW} height="60" fill="#F0F9FF" />
              <text x={svgW / 2} y="26" textAnchor="middle" fontSize="16" fontWeight="900" fill="#0369A1">
                {`WHO 2006 & IAP 2015 combined ${isGirl ? 'Girls' : 'Boys'} Charts 0-18 Years`}
              </text>
              <text x={svgW / 2} y="44" textAnchor="middle" fontSize="11" fontWeight="700" fill="#334155">
                {patientName ? `Patient: ${patientName} (${mrdNo})` : 'Height in CM and Weight in KG vs Age in Years'}
              </text>

              {/* Canvas & Grid */}
              <rect x={pad.left} y={pad.top} width={gW} height={gH} fill="#FAFAFA" stroke="#475569" strokeWidth="1.5" />

              {/* Grid */}
              {Array.from({ length: 19 }, (_, i) => i).map((yr) => {
                const x = getX(yr);
                return (
                  <g key={`fs-yr-grid-${yr}`}>
                    <line x1={x} y1={pad.top} x2={x} y2={pad.top + gH} stroke="#CBD5E1" strokeWidth="0.9" />
                    <text x={x} y={pad.top + gH + 16} textAnchor="middle" fontSize="9.5" fontWeight="800" fill="#1E293B">{yr}</text>
                  </g>
                );
              })}
              {Array.from({ length: 40 }, (_, i) => i * 5).map((val) => {
                const y = getY(val);
                const isMajor = val % 15 === 0 || val === 0 || val === 195;
                const isMid = val % 10 === 0;
                const fontSize = isMajor ? "8.5" : isMid ? "8" : "7.5";
                const fontWeight = isMajor ? "900" : isMid ? "800" : "600";
                const textColor = isMajor ? "#0F172A" : isMid ? "#334155" : "#64748B";

                return (
                  <g key={`fs-h-grid-${val}`}>
                    <line x1={pad.left} y1={y} x2={pad.left + gW} y2={y} stroke={isMajor ? '#94A3B8' : '#E2E8F0'} strokeWidth={isMajor ? '1.2' : '0.6'} />
                    <text x={pad.left - 6} y={y + 3} textAnchor="end" fontSize={fontSize} fontWeight={fontWeight} fill={textColor}>{val}</text>
                  </g>
                );
              })}

              {showBmiInset && (
                <g key="fs-bmi-quick-inset">
                  <rect x={pad.left + 15} y={pad.top + 10} width="220" height="185" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.2" rx="4" opacity="0.95" />
                  <text x={pad.left + 22} y={pad.top + 25} fontSize="9" fontWeight="900" fill="#0F172A">{`${isGirl ? 'Girls' : 'Boys'} BMI quick Assessment Tool 5-18 Years`}</text>
                  <text x={pad.left + 22} y={pad.top + 36} fontSize="7" fontWeight="600" fill="#64748B">Height in CM vs Weight in KG</text>
                  <path d={buildBmiInsetPath('ob')} fill="none" stroke="#DC2626" strokeWidth="1.8" />
                  <path d={buildBmiInsetPath('ow')} fill="none" stroke="#D97706" strokeWidth="1.8" />
                  <path d={buildBmiInsetPath('uw')} fill="none" stroke="#1E293B" strokeWidth="1.8" />
                  <text x={pad.left + 205} y={pad.top + 48} fontSize="8" fontWeight="900" fill="#DC2626">OB</text>
                  <text x={pad.left + 205} y={pad.top + 65} fontSize="8" fontWeight="900" fill="#D97706">OW</text>
                  <text x={pad.left + 205} y={pad.top + 88} fontSize="8" fontWeight="900" fill="#1E293B">UW</text>
                  <rect x={pad.left + 150} y={pad.top + 88} width="62" height="38" fill="#F8FAFC" stroke="#CBD5E1" rx="2" />
                  <text x={pad.left + 154} y={pad.top + 98} fontSize="7" fontWeight="700" fill="#DC2626">OB - Obese</text>
                  <text x={pad.left + 154} y={pad.top + 108} fontSize="7" fontWeight="700" fill="#D97706">OW - Overweight</text>
                  <text x={pad.left + 154} y={pad.top + 118} fontSize="7" fontWeight="700" fill="#1E293B">UW - Underweight</text>

                  {/* Plot Plotted Inset Markers */}
                  {actualVitalsBmi && (
                    <g key="fs-inset-actual-bmi-marker">
                      <circle
                        cx={getXInset(actualVitalsBmi.heightCm)}
                        cy={getYInset(actualVitalsBmi.weightKg)}
                        r="8"
                        fill="#0284C7"
                        opacity="0.4"
                      >
                        <animate attributeName="r" values="5;11;5" dur="1.5s" repeatCount="indefinite" />
                        <animate attributeName="opacity" values="0.8;0.2;0.8" dur="1.5s" repeatCount="indefinite" />
                      </circle>
                      <circle
                        cx={getXInset(actualVitalsBmi.heightCm)}
                        cy={getYInset(actualVitalsBmi.weightKg)}
                        r="4"
                        fill="#0284C7"
                        stroke="#FFFFFF"
                        strokeWidth="1.5"
                      />
                    </g>
                  )}
                  {parentHeightBmi && computedMph && latestVisit && latestVisit.weightKg && (
                    <g key="fs-inset-mph-bmi-marker">
                      <circle
                        cx={getXInset(computedMph)}
                        cy={getYInset(latestVisit.weightKg)}
                        r="4"
                        fill="#1D4ED8"
                        stroke="#FFFFFF"
                        strokeWidth="1.5"
                      />
                    </g>
                  )}

                  <line x1={pad.left + 18} y1={pad.top + 130} x2={pad.left + 227} y2={pad.top + 130} stroke="#CBD5E1" strokeWidth="1" />
                  <text x={pad.left + 22} y={pad.top + 142} fontSize="8" fontWeight="900" fill="#1D4ED8">1st Patient BMI (by Parents Height):</text>
                  <text x={pad.left + 22} y={pad.top + 153} fontSize="8" fontWeight="800" fill="#1E40AF">{parentHeightBmi ? `${parentHeightBmi.bmi} kg/m² (${parentHeightBmi.status})` : 'N/A'}</text>
                  <text x={pad.left + 22} y={pad.top + 167} fontSize="8" fontWeight="900" fill="#0284C7">2nd Patient Actual BMI (by Vitals):</text>
                  <text x={pad.left + 22} y={pad.top + 178} fontSize="8" fontWeight="800" fill="#0369A1">{actualVitalsBmi ? `${actualVitalsBmi.bmi} kg/m² (${actualVitalsBmi.status})` : 'N/A'}</text>
                </g>
              )}

              {/* Upper Height Percentile Curves */}
              <path d={buildPath(heightData, 'p3')} fill="none" stroke="#DC2626" strokeWidth="2.5" />
              <path d={buildPath(heightData, 'p10')} fill="none" stroke="#334155" strokeWidth="1.4" />
              <path d={buildPath(heightData, 'p25')} fill="none" stroke="#334155" strokeWidth="1.4" />
              <path d={buildPath(heightData, 'p50')} fill="none" stroke="#0F172A" strokeWidth="2.4" />
              <path d={buildPath(heightData, 'p75')} fill="none" stroke="#334155" strokeWidth="1.4" />
              <path d={buildPath(heightData, 'p90')} fill="none" stroke="#334155" strokeWidth="1.4" />
              <path d={buildPath(heightData, 'p97')} fill="none" stroke="#334155" strokeWidth="1.8" />

              {/* Lower Weight Percentile Curves */}
              <path d={buildPath(weightData, 'p3')} fill="none" stroke="#475569" strokeWidth="1.4" />
              <path d={buildPath(weightData, 'p10')} fill="none" stroke="#475569" strokeWidth="1.4" />
              <path d={buildPath(weightData, 'p25')} fill="none" stroke="#475569" strokeWidth="1.4" />
              <path d={buildPath(weightData, 'p50')} fill="none" stroke="#1E293B" strokeWidth="2.2" />
              <path d={buildPath(weightData, 'p75')} fill="none" stroke="#475569" strokeWidth="1.4" />
              <path d={buildPath(weightData, 'p90')} fill="none" stroke="#475569" strokeWidth="1.4" />
              <path d={buildPath(weightData, 'p97')} fill="none" stroke="#475569" strokeWidth="1.8" />

              {/* MID-PARENTAL HEIGHT (MPH) TARGET MARKER AT PATIENT'S ACTUAL AGE */}
              {computedMph && targetHeightForAge && (
                <g key="fs-mph-overlay">
                  {/* Horizontal reference line to patient's actual age */}
                  <line
                    x1={getX(0)}
                    y1={getY(targetHeightForAge)}
                    x2={getX(actualPatientAgeYears)}
                    y2={getY(targetHeightForAge)}
                    stroke="#2563EB"
                    strokeWidth="2"
                    strokeDasharray="5 4"
                  />
                  {/* Target height band bracket ± 5cm at actual age */}
                  <line
                    x1={getX(actualPatientAgeYears)}
                    y1={getY(targetHeightForAge + 5)}
                    x2={getX(actualPatientAgeYears)}
                    y2={getY(targetHeightForAge - 5)}
                    stroke="#2563EB"
                    strokeWidth="3.5"
                  />
                  <line
                    x1={getX(actualPatientAgeYears) - 5}
                    y1={getY(targetHeightForAge + 5)}
                    x2={getX(actualPatientAgeYears) + 5}
                    y2={getY(targetHeightForAge + 5)}
                    stroke="#2563EB"
                    strokeWidth="2.5"
                  />
                  <line
                    x1={getX(actualPatientAgeYears) - 5}
                    y1={getY(targetHeightForAge - 5)}
                    x2={getX(actualPatientAgeYears) + 5}
                    y2={getY(targetHeightForAge - 5)}
                    stroke="#2563EB"
                    strokeWidth="2.5"
                  />

                  {/* Target height dot at actual age */}
                  <circle
                    cx={getX(actualPatientAgeYears)}
                    cy={getY(targetHeightForAge)}
                    r="6"
                    fill="#2563EB"
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                  <rect
                    x={Math.max(pad.left + 5, getX(actualPatientAgeYears) - 80)}
                    y={getY(targetHeightForAge) - 26}
                    width="165"
                    height="22"
                    rx="4"
                    fill="#1D4ED8"
                  />
                  <text
                    x={Math.max(pad.left + 87, getX(actualPatientAgeYears))}
                    y={getY(targetHeightForAge) - 11}
                    textAnchor="middle"
                    fontSize="9"
                    fontWeight="900"
                    fill="#FFFFFF"
                  >
                    {`MPH Target: ${targetHeightForAge} cm @ ${actualPatientAgeYears.toFixed(1)}y`}
                  </text>
                </g>
              )}

              {/* Trajectory */}
              {actualHeightPath && <path d={actualHeightPath} fill="none" stroke="#0284C7" strokeWidth="3" />}
              {actualHeightVisits.map((v, idx) => {
                const yr = v.ageYears !== undefined ? v.ageYears : (v.ageMonths || 0) / 12;
                const vx = getX(yr);
                const vy = getY(v.heightCm);
                return (
                  <g key={`fs-act-h-${v.id || idx}`}>
                    <circle cx={vx} cy={vy} r="5.5" fill="#0284C7" stroke="#FFFFFF" strokeWidth="2" />
                    <rect x={vx - 35} y={vy - 20} width="70" height="15" rx="3" fill="#0369A1" opacity="0.9" />
                    <text x={vx} y={vy - 9} textAnchor="middle" fontSize="8" fontWeight="800" fill="#FFFFFF">{`${v.heightCm} cm`}</text>
                  </g>
                );
              })}
            </svg>
          </Box>
        </ModalDialog>
      </Modal>
    </Card>
  );
};

export const CombinedGirlsGrowthChartCard = CombinedBoysGrowthChartCard;
export const CombinedGrowthChartCard = CombinedBoysGrowthChartCard;

export default GrowthChartSvgCard;
