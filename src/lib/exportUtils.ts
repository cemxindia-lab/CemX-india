import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { StockEntry, Plant } from '../types';

export function exportToExcel(
  data: StockEntry[],
  plants: Plant[],
  fileName: string = 'CEMX_INDIA_Stock_Report',
  sheetTitle: string = 'Stock Report'
) {
  const plantMap = new Map(plants.map(p => [p.id, p.name]));

  // Build formatted rows
  const rows = data.map((item, index) => ({
    'SL No': index + 1,
    'Plant Name': plantMap.get(item.plant_id) || item.plant_id,
    'Date': item.date,
    'Material Description': item.material,
    'Opening Stock': item.opening,
    'Inward Quantity': item.inward,
    'Consumption Quantity': item.consumption,
    'Closing Stock': item.closing,
    'Unit': item.unit || 'MT',
    'Last Updated': item.updated_at ? new Date(item.updated_at).toLocaleTimeString() : '-'
  }));

  // Calculate totals
  const totalOpening = data.reduce((sum, d) => sum + (Number(d.opening) || 0), 0);
  const totalInward = data.reduce((sum, d) => sum + (Number(d.inward) || 0), 0);
  const totalConsumption = data.reduce((sum, d) => sum + (Number(d.consumption) || 0), 0);
  const totalClosing = data.reduce((sum, d) => sum + (Number(d.closing) || 0), 0);

  // Add Summary Row
  rows.push({
    'SL No': '' as any,
    'Plant Name': 'TOTAL AGGREGATE',
    'Date': '',
    'Material Description': 'All Materials (Consolidated)',
    'Opening Stock': Math.round(totalOpening * 100) / 100,
    'Inward Quantity': Math.round(totalInward * 100) / 100,
    'Consumption Quantity': Math.round(totalConsumption * 100) / 100,
    'Closing Stock': Math.round(totalClosing * 100) / 100,
    'Unit': 'Mixed',
    'Last Updated': new Date().toLocaleString()
  });

  const worksheet = XLSX.utils.json_to_sheet(rows);

  // Column width hints
  const colWidths = [
    { wch: 8 },  // SL No
    { wch: 22 }, // Plant Name
    { wch: 14 }, // Date
    { wch: 22 }, // Material
    { wch: 16 }, // Opening
    { wch: 16 }, // Inward
    { wch: 18 }, // Consumption
    { wch: 16 }, // Closing
    { wch: 10 }, // Unit
    { wch: 20 }  // Last Updated
  ];
  worksheet['!cols'] = colWidths;

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, sheetTitle.substring(0, 31));

  XLSX.writeFile(workbook, `${fileName}_${new Date().toISOString().split('T')[0]}.xlsx`);
}

export function exportToCSV(
  data: StockEntry[],
  plants: Plant[],
  fileName: string = 'CEMX_INDIA_Stock'
) {
  const plantMap = new Map(plants.map(p => [p.id, p.name]));
  const headers = ['SL No', 'Plant', 'Date', 'Material', 'Opening', 'Inward', 'Consumption', 'Closing', 'Unit'];
  
  const csvRows = [
    headers.join(','),
    ...data.map((item, idx) => [
      idx + 1,
      `"${plantMap.get(item.plant_id) || item.plant_id}"`,
      item.date,
      `"${item.material}"`,
      item.opening,
      item.inward,
      item.consumption,
      item.closing,
      item.unit || 'MT'
    ].join(','))
  ];

  const blob = new Blob([csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `${fileName}_${new Date().toISOString().split('T')[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function exportToPDF(
  data: StockEntry[],
  plants: Plant[],
  fileName: string = 'CEMX_INDIA_Stock_Report',
  subtitle: string = 'Day-wise Raw Material Stock Report'
) {
  const doc = new jsPDF('landscape');
  const plantMap = new Map(plants.map(p => [p.id, p.name]));

  // Header Title
  doc.setFontSize(18);
  doc.setTextColor(15, 106, 61); // CEMX Green
  doc.text('CEMX INDIA – Ready-Mix Concrete Stock Report', 14, 18);

  doc.setFontSize(10);
  doc.setTextColor(80, 80, 80);
  doc.text(`${subtitle} | Generated on ${new Date().toLocaleDateString('en-GB')} ${new Date().toLocaleTimeString()}`, 14, 25);

  const tableBody = data.map((item, idx) => [
    idx + 1,
    plantMap.get(item.plant_id) || item.plant_id,
    item.date,
    item.material,
    item.unit || 'MT',
    item.opening.toLocaleString(),
    item.inward.toLocaleString(),
    item.consumption.toLocaleString(),
    item.closing.toLocaleString()
  ]);

  // Summary Row
  const totalInward = data.reduce((sum, d) => sum + (Number(d.inward) || 0), 0);
  const totalConsumption = data.reduce((sum, d) => sum + (Number(d.consumption) || 0), 0);
  const totalClosing = data.reduce((sum, d) => sum + (Number(d.closing) || 0), 0);

  tableBody.push([
    '',
    'TOTAL SUMMARY',
    '',
    'All Materials',
    '-',
    '-',
    totalInward.toLocaleString(),
    totalConsumption.toLocaleString(),
    totalClosing.toLocaleString()
  ]);

  autoTable(doc, {
    startY: 30,
    head: [['#', 'Plant', 'Date', 'Material', 'Unit', 'Opening', 'Inward', 'Consumption', 'Closing']],
    body: tableBody,
    theme: 'grid',
    headStyles: {
      fillColor: [15, 106, 61],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 9
    },
    bodyStyles: {
      fontSize: 8.5,
      textColor: [30, 30, 30]
    },
    alternateRowStyles: {
      fillColor: [248, 250, 248]
    },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 42 },
      2: { cellWidth: 26, halign: 'center' },
      3: { cellWidth: 45 },
      4: { cellWidth: 16, halign: 'center' },
      5: { cellWidth: 28, halign: 'right' },
      6: { cellWidth: 28, halign: 'right' },
      7: { cellWidth: 28, halign: 'right' },
      8: { cellWidth: 28, halign: 'right', fontStyle: 'bold' }
    }
  });

  doc.save(`${fileName}_${new Date().toISOString().split('T')[0]}.pdf`);
}

export interface MonthlyMaterialSummary {
  material: string;
  unit: string;
  totalInward: number;
  totalConsumption: number;
  closingStock: number; // 30th/31st month end
}

export function exportMonthlyToExcel(
  summaries: MonthlyMaterialSummary[],
  plantName: string,
  monthName: string,
  fileName: string = 'CEMX_Monthly_Quantity'
) {
  const rows = summaries.map((s, idx) => ({
    'SL No': idx + 1,
    'Plant Name': plantName,
    'Month': monthName,
    'Material Name': s.material,
    'Unit': s.unit,
    'Total Month Inward': s.totalInward,
    'Total Month Consumption': s.totalConsumption,
    'Month-End Closing Stock (30th/31st)': s.closingStock
  }));

  const worksheet = XLSX.utils.json_to_sheet(rows);
  worksheet['!cols'] = [
    { wch: 8 },
    { wch: 22 },
    { wch: 16 },
    { wch: 25 },
    { wch: 10 },
    { wch: 20 },
    { wch: 24 },
    { wch: 32 }
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Monthly Total');
  XLSX.writeFile(workbook, `${fileName}_${monthName.replace(/\s+/g, '_')}.xlsx`);
}

export function exportMonthlyToPDF(
  summaries: MonthlyMaterialSummary[],
  plantName: string,
  monthName: string,
  fileName: string = 'CEMX_Monthly_Quantity'
) {
  const doc = new jsPDF('portrait');

  doc.setFontSize(18);
  doc.setTextColor(15, 106, 61);
  doc.text('CEMX INDIA – Monthly Total Quantity Report', 14, 18);

  doc.setFontSize(10);
  doc.setTextColor(80, 80, 80);
  doc.text(`Plant: ${plantName} | Month: ${monthName} | Generated: ${new Date().toLocaleDateString('en-GB')}`, 14, 26);

  const tableBody = summaries.map((s, idx) => [
    idx + 1,
    s.material,
    s.unit,
    s.totalInward.toLocaleString(),
    s.totalConsumption.toLocaleString(),
    s.closingStock.toLocaleString()
  ]);

  // Totals
  const sumInward = summaries.reduce((acc, i) => acc + i.totalInward, 0);
  const sumConsumption = summaries.reduce((acc, i) => acc + i.totalConsumption, 0);
  const sumClosing = summaries.reduce((acc, i) => acc + i.closingStock, 0);

  tableBody.push([
    '',
    'TOTAL (MT & Ltr Combined)',
    '-',
    sumInward.toLocaleString(),
    sumConsumption.toLocaleString(),
    sumClosing.toLocaleString()
  ]);

  autoTable(doc, {
    startY: 32,
    head: [['#', 'Material Description', 'Unit', 'Total Month Inward', 'Total Month Consumption', 'Month-End Closing (30th/31st)']],
    body: tableBody,
    theme: 'grid',
    headStyles: {
      fillColor: [15, 106, 61],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 9.5
    },
    bodyStyles: {
      fontSize: 9,
      textColor: [30, 30, 30]
    },
    alternateRowStyles: {
      fillColor: [248, 250, 248]
    },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 55 },
      2: { cellWidth: 18, halign: 'center' },
      3: { cellWidth: 35, halign: 'right' },
      4: { cellWidth: 40, halign: 'right' },
      5: { cellWidth: 40, halign: 'right', fontStyle: 'bold' }
    }
  });

  doc.save(`${fileName}_${monthName.replace(/\s+/g, '_')}.pdf`);
}

