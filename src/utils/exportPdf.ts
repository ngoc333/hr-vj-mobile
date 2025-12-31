import { pdf } from '@react-pdf/renderer';
import type { ReactElement } from 'react';

interface ExportPdfOptions {
  filename?: string;
  document: ReactElement;
  onStart?: () => void;
  onComplete?: () => void;
  onError?: (error: Error) => void;
}

export const exportToPdf = async ({
  filename = 'phieu-luong.pdf',
  document,
  onStart,
  onComplete,
  onError,
}: ExportPdfOptions): Promise<void> => {
  if (!document) {
    onError?.(new Error('Document not provided'));
    return;
  }

  try {
    onStart?.();

    // Generate the PDF blob using @react-pdf/renderer
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const blob = await pdf(document as any).toBlob();

    // Create a download link
    const url = URL.createObjectURL(blob);
    const link = window.document.createElement('a');
    link.href = url;
    link.download = filename;
    
    // Trigger download
    window.document.body.appendChild(link);
    link.click();
    
    // Cleanup
    window.document.body.removeChild(link);
    URL.revokeObjectURL(url);

    onComplete?.();
  } catch (error) {
    console.error('Error exporting PDF:', error);
    onError?.(error as Error);
  }
};
