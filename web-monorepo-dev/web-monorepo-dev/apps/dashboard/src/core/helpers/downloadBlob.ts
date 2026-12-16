/**
 * Downloads a blob with the specified filename
 * @param blob - The blob to download
 * @param filename - The filename for the download
 */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = filename;
  link.target = "_blank";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

/**
 * Extracts filename from Content-Disposition header
 * @param contentDisposition - The Content-Disposition header value
 * @param fallbackFilename - Fallback filename if extraction fails
 * @returns The extracted or fallback filename
 */
export function extractFilenameFromHeader(
  contentDisposition: string | null,
  fallbackFilename: string = "download",
): string {
  if (!contentDisposition) {
    return fallbackFilename;
  }

  const filenameMatch = contentDisposition.match(/filename="?([^"]+)"?/);

  if (filenameMatch && filenameMatch[1]) {
    return filenameMatch[1];
  }

  return fallbackFilename;
}

/**
 * Downloads a blob from a response, extracting filename from Content-Disposition header
 * @param response - The fetch response object
 * @param fallbackFilename - Fallback filename if extraction fails
 */
export async function downloadBlobFromResponse(
  response: Response,
  fallbackFilename: string = "download",
): Promise<void> {
  const blob = await response.blob();
  const contentDisposition = response.headers.get("content-disposition");
  const filename = extractFilenameFromHeader(
    contentDisposition,
    fallbackFilename,
  );

  downloadBlob(blob, filename);
}
