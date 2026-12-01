/**
 * Download Helper
 * Triggers a direct download of the course's real PDF study material
 */
export async function downloadNotesFile(noteTitle, courseTitle, noteUrl) {
  if (!noteUrl) {
    alert('Study notes file URL is not available.');
    return;
  }

  try {
    const safeFilename = (noteTitle || `${courseTitle || 'Course'}_Notes`)
      .replace(/[^a-zA-Z0-9._-]/g, '_');
    const finalName = safeFilename.toLowerCase().endsWith('.pdf')
      ? safeFilename
      : `${safeFilename}.pdf`;

    // For local /course-notes/*.pdf, data: URLs, or blob: URLs, trigger direct file download
    if (noteUrl.startsWith('/') || noteUrl.startsWith('blob:') || noteUrl.startsWith('data:')) {
      const link = document.createElement('a');
      link.href = noteUrl;
      link.download = finalName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return;
    }

    // For remote Supabase Storage / HTTPS PDFs, fetch as Blob to force download
    const response = await fetch(noteUrl);
    if (!response.ok) throw new Error('Network download failed');
    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = finalName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(objectUrl);
  } catch (err) {
    console.error('Download error, opening PDF directly:', err);
    window.open(noteUrl, '_blank', 'noopener,noreferrer');
  }
}
