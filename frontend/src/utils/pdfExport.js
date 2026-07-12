import { jsPDF } from 'jspdf';

export const exportToPDF = (reportData, kpis) => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  // Pages counter
  let pageNumber = 1;

  // Header drawing helper
  const drawHeader = () => {
    // Top border accent
    doc.setFillColor(2, 132, 199); // Sky-600
    doc.rect(0, 0, 210, 4, 'F');

    // Title
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.setTextColor(15, 23, 42); // Slate-900
    doc.text("TransitOps", 14, 18);

    // Subtitle
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139); // Slate-500
    doc.text("Smart Transport Operations Platform – Fleet Performance Report", 14, 23);

    // Horizontal Separator Line
    doc.setDrawColor(226, 232, 240); // Slate-200
    doc.setLineWidth(0.5);
    doc.line(14, 26, 196, 26);

    // Metadata
    doc.setFontSize(8);
    doc.text(`Generated on: ${new Date().toLocaleString('en-IN')}`, 14, 32);
    doc.text(`Page: ${pageNumber}`, 180, 32);
  };

  drawHeader();

  // --- Executive KPI Summary Cards ---
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text("EXECUTIVE PERFORMANCE SUMMARY", 14, 40);

  // Card drawing utility
  const drawKPICard = (x, y, w, h, label, value) => {
    // Card background
    doc.setFillColor(248, 250, 252); // Slate-50
    doc.rect(x, y, w, h, 'F');
    // Light border
    doc.setDrawColor(241, 245, 249); // Slate-100
    doc.rect(x, y, w, h, 'D');

    // Label
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(100, 116, 139); // Slate-500
    doc.text(label.toUpperCase(), x + 4, y + 5.5);

    // Value
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10.5);
    doc.setTextColor(2, 132, 199); // Sky-600
    doc.text(value, x + 4, y + 12);
  };

  // KPI Card Grid layout: 3 columns, 2 rows
  const cardW = 57;
  const cardH = 15;
  const startY = 44;

  // Row 1
  drawKPICard(14, startY, cardW, cardH, "Operational Cost", `INR ${kpis.totalOperationalCost.toLocaleString('en-IN')}`);
  drawKPICard(14 + cardW + 3, startY, cardW, cardH, "Total Fuel Cost", `INR ${kpis.totalFuelCost.toLocaleString('en-IN')}`);
  drawKPICard(14 + (cardW + 3) * 2, startY, cardW, cardH, "Maintenance Cost", `INR ${kpis.totalMaintenanceCost.toLocaleString('en-IN')}`);

  // Row 2
  drawKPICard(14, startY + cardH + 3, cardW, cardH, "Fuel Efficiency", `${kpis.avgFuelEfficiency} km/L`);
  drawKPICard(14 + cardW + 3, startY + cardH + 3, cardW, cardH, "Fleet Utilization", `${kpis.fleetUtilization}%`);
  drawKPICard(14 + (cardW + 3) * 2, startY + cardH + 3, cardW, cardH, "Average Vehicle ROI", `${kpis.avgROI}%`);

  // --- Vehicle Performance Table ---
  let tableY = startY + (cardH + 3) * 2 + 10;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);
  doc.text("VEHICLE ROI & OPERATIONAL METRICS", 14, tableY);

  tableY += 4;
  // Table Headers Background
  doc.setFillColor(30, 41, 59); // Slate-800
  doc.rect(14, tableY, 182, 7.5, 'F');

  // Headers Text
  doc.setFont("helvetica", "bold");
  doc.setFontSize(8.5);
  doc.setTextColor(255, 255, 255); // White
  
  doc.text("Reg Number", 16, tableY + 5);
  doc.text("Vehicle Name", 42, tableY + 5);
  doc.text("Type", 82, tableY + 5);
  doc.text("Revenue", 102, tableY + 5);
  doc.text("Cost", 130, tableY + 5);
  doc.text("Efficiency", 158, tableY + 5);
  doc.text("ROI (%)", 182, tableY + 5);

  tableY += 7.5; // Move down after headers
  
  // Render Rows
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(51, 65, 85); // Slate-700

  let index = 0;
  for (const v of reportData) {
    // Page break logic
    if (tableY > 265) {
      doc.addPage();
      pageNumber++;
      tableY = 25; // Reset y on new page
      drawHeader();
      
      // Re-draw headers on new page
      doc.setFillColor(30, 41, 59);
      doc.rect(14, tableY, 182, 7.5, 'F');
      doc.setFont("helvetica", "bold");
      doc.setFontSize(8.5);
      doc.setTextColor(255, 255, 255);
      doc.text("Reg Number", 16, tableY + 5);
      doc.text("Vehicle Name", 42, tableY + 5);
      doc.text("Type", 82, tableY + 5);
      doc.text("Revenue", 102, tableY + 5);
      doc.text("Cost", 130, tableY + 5);
      doc.text("Efficiency", 158, tableY + 5);
      doc.text("ROI (%)", 182, tableY + 5);
      tableY += 7.5;
      
      doc.setFont("helvetica", "normal");
      doc.setFontSize(8);
      doc.setTextColor(51, 65, 85);
    }

    // Zebra striping background
    if (index % 2 === 0) {
      doc.setFillColor(248, 250, 252); // Slate-50
      doc.rect(14, tableY, 182, 7.5, 'F');
    }

    // Grid lines
    doc.setDrawColor(241, 245, 249); // Slate-100
    doc.line(14, tableY + 7.5, 196, tableY + 7.5);

    // Row texts
    doc.text(v.registrationNumber, 16, tableY + 5);
    doc.text(v.vehicleName.length > 20 ? v.vehicleName.slice(0, 18) + '..' : v.vehicleName, 42, tableY + 5);
    doc.text(v.type, 82, tableY + 5);
    doc.text(`INR ${v.totalRevenue.toLocaleString('en-IN')}`, 102, tableY + 5);
    doc.text(`INR ${v.operationalCost.toLocaleString('en-IN')}`, 130, tableY + 5);
    doc.text(`${v.fuelEfficiency} km/L`, 158, tableY + 5);
    
    // Color code ROI (green for positive, red for negative)
    if (v.roi >= 0) {
      doc.setTextColor(16, 185, 129); // Success-500
    } else {
      doc.setTextColor(239, 68, 68); // Danger-500
    }
    doc.text(`${v.roi}%`, 182, tableY + 5);
    doc.setTextColor(51, 65, 85); // Reset text color

    tableY += 7.5;
    index++;
  }

  // Draw Footer line
  doc.setDrawColor(226, 232, 240); // Slate-200
  doc.line(14, 278, 196, 278);

  // Save the generated document
  doc.save('transitops_operations_report.pdf');
};
export default exportToPDF;
