export function downloadFile() {
  const pdfFileName = 'SandhyaVamdanam.pdf';
  const downloadUrl = `/${pdfFileName}`;
  const link = document.createElement('a');
  link.href = downloadUrl;
  link.download = pdfFileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}