// Utility to flatten nested objects for CSV formatting
export const flattenObject = (obj, prefix = '') => {
  return Object.keys(obj).reduce((acc, k) => {
    const pre = prefix.length ? prefix + '_' : '';
    if (obj[k] !== null && typeof obj[k] === 'object' && !(obj[k] instanceof Date) && !Array.isArray(obj[k])) {
      Object.assign(acc, flattenObject(obj[k], pre + k));
    } else if (Array.isArray(obj[k])) {
      acc[pre + k] = obj[k].map(item => typeof item === 'object' ? JSON.stringify(item) : item).join('; ');
    } else {
      acc[pre + k] = obj[k] === undefined || obj[k] === null ? '' : obj[k];
    }
    return acc;
  }, {});
};

// Reusable CSV export utility
export const exportToCSV = (data, filename = 'transitops_report.csv') => {
  if (!data || !data.length) {
    console.warn('CSV Export: No data provided.');
    return;
  }

  // Flatten nested structures (e.g. vehicle.registrationNumber -> vehicle_registrationNumber)
  const flattenedData = data.map(row => flattenObject(row));

  // Determine all unique column headers
  const headers = Array.from(
    new Set(flattenedData.reduce((acc, row) => acc.concat(Object.keys(row)), []))
  );

  const csvRows = [];
  
  // Headers row
  csvRows.push(headers.map(h => `"${h.replace(/"/g, '""')}"`).join(','));
  
  // Data rows
  for (const row of flattenedData) {
    const values = headers.map(header => {
      const val = row[header];
      // Format dates and escape quotes
      let formattedVal = val instanceof Date ? val.toISOString() : String(val);
      formattedVal = formattedVal.replace(/"/g, '""');
      return `"${formattedVal}"`;
    });
    csvRows.push(values.join(','));
  }
  
  const csvContent = "\uFEFF" + csvRows.join('\n'); // Add UTF-8 BOM for Excel support
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  
  // Trigger download
  const link = document.createElement("a");
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};
export default exportToCSV;
