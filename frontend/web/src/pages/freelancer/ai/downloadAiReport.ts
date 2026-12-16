export function downloadTextReport(fileName: string, title: string, lines: string[]): void {
  const payload = [title, '='.repeat(title.length), '', ...lines].join('\n');
  const blob = new Blob([payload], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  anchor.click();
  URL.revokeObjectURL(url);
}
