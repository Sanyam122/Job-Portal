/**
 * Utility functions for handling Java byte arrays from backend
 */

/**
 * Convert Java byte array to base64 string
 * Java bytes are signed (-128 to 127), need to convert to unsigned (0 to 255)
 * @param {Array<number>|string|null} byteArray - Byte array from Java backend
 * @returns {string|null} Base64 encoded string or null if invalid
 */
export function byteArrayToBase64(byteArray) {
  if (!byteArray) return null;

  // If it's already a string (base64 or data URL), return it
  if (typeof byteArray === 'string') {
    return byteArray;
  }

  // If it's not an array, log and return null
  if (!Array.isArray(byteArray)) {
    console.warn('[byteArrayToBase64] Expected array but got:', typeof byteArray, byteArray);
    return null;
  }

  if (byteArray.length === 0) return null;

  try {
    // Java bytes are signed (-128 to 127), convert to unsigned (0 to 255)
    const bytes = new Uint8Array(byteArray.map(b => b & 0xFF));

    // Convert to binary string
    let binary = '';
    const len = bytes.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(bytes[i]);
    }

    // Convert to base64
    return btoa(binary);
  } catch (error) {
    console.error('[byteArrayToBase64] Error converting byte array:', error);
    return null;
  }
}

/**
 * Convert byte array to data URL with MIME type
 * @param {Array<number>|string|null} byteArray - Byte array from Java backend
 * @param {string} mimeType - MIME type (e.g., 'application/pdf', 'image/jpeg')
 * @returns {string|null} Data URL or null if invalid
 */
export function byteArrayToDataUrl(byteArray, mimeType) {
  const base64 = byteArrayToBase64(byteArray);
  if (!base64) return null;

  // If it already has data URL prefix, use as is
  if (base64.startsWith('data:')) {
    return base64;
  }

  return `data:${mimeType};base64,${base64}`;
}

/**
 * Download byte array as file
 * @param {Array<number>|string|null} byteArray - Byte array from Java backend
 * @param {string} fileName - Name for downloaded file
 * @param {string} mimeType - MIME type
 */
export function downloadByteArray(byteArray, fileName, mimeType) {
  const base64 = byteArrayToBase64(byteArray);
  if (!base64) return;

  try {
    const binaryString = atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }

    const blob = new Blob([bytes], { type: mimeType });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error('[downloadByteArray] Error downloading file:', error);
  }
}

/**
 * Open byte array as PDF in new tab
 * @param {Array<number>|string|null} byteArray - Byte array from Java backend
 * @param {string} fileName - Name for the file
 */
export function openByteArrayAsPdf(byteArray, fileName) {
  const base64 = byteArrayToBase64(byteArray);
  if (!base64) {
    alert('File is not available or in an invalid format.');
    return;
  }

  try {
    // Check if it's a valid base64 data URL
    if (!base64.startsWith('data:application/pdf;base64,')) {
      // Try to open as blob URL
      const binaryString = atob(base64);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }

      const blob = new Blob([bytes], { type: 'application/pdf' });
      const blobUrl = URL.createObjectURL(blob);

      const newTab = window.open(blobUrl, '_blank');
      if (newTab) {
        newTab.focus();
        setTimeout(() => URL.revokeObjectURL(blobUrl), 10000);
      } else {
        // Fallback: trigger download if popup blocked
        const downloadLink = document.createElement('a');
        downloadLink.href = blobUrl;
        downloadLink.download = fileName;
        downloadLink.click();
        URL.revokeObjectURL(blobUrl);
      }
    } else {
      // Already a data URL, open directly
      const newTab = window.open(base64, '_blank');
      if (newTab) {
        newTab.focus();
      }
    }
  } catch (error) {
    console.error('[openByteArrayAsPdf] Error opening PDF:', error);
    alert('Sorry, there was an error opening the file. The file may be corrupted or in an unsupported format.');
  }
}