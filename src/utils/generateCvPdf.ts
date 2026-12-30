export const CV_PDF_URL = '/assets/aistudio/MarlonPimienta_Ingeniero-Multimedia_6bec47ac.pdf';
export const CV_DOWNLOAD_FILENAME = 'MarlonPimienta_Ingeniero-Multimedia.pdf';

/**
 * Downloads the official uploaded CV PDF directly from static assets.
 */
export function downloadCvPdf(): void {
  const anchor = document.createElement('a');
  anchor.href = CV_PDF_URL;
  anchor.download = CV_DOWNLOAD_FILENAME;
  anchor.rel = 'noopener';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}
