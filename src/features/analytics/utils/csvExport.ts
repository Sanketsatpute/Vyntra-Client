
type CsvValue = string | number | null | undefined;

export function downloadCsv(
  filename: string,
  headers: string[],
  rows: CsvValue[][],
): void {
  const escapeCell = (value: CsvValue): string => {
    let text = String(value ?? '');

    // Prevent spreadsheet formula injection.
    if (/^[=+\-@\t\r]/.test(text)) {
      text = `'${text}`;
    }

    return `"${text.replace(/"/g, '""')}"`;
  };

  const csvContent = [
    headers.map(escapeCell).join(','),
    ...rows.map((row) => row.map(escapeCell).join(',')),
  ].join('\r\n');

  // BOM helps Excel recognize UTF-8 correctly.
  const blob = new Blob(
    ['\uFEFF', csvContent],
    {
      type: 'text/csv;charset=utf-8;',
    },
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = filename;

  document.body.appendChild(link);
  link.click();
  link.remove();

  // Release the temporary object URL after the download starts.
  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);
}
