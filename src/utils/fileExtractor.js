export async function extractTextFromFile(file) {
  if (!file) return { text: '', fileName: '', isCsv: false, isJson: false };

  const fileName = file.name || 'document.txt';
  const extension = fileName.split('.').pop().toLowerCase();

  const isCsv = extension === 'csv';
  const isJson = extension === 'json';

  if (['txt', 'csv', 'json', 'xml', 'eml', 'log', 'md', 'env', 'tsv'].includes(extension)) {
    const text = await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target?.result || '');
      reader.onerror = (err) => reject(err);
      reader.readAsText(file);
    });
    return { text: String(text), fileName, isCsv, isJson, extension };
  }

  const arrayBuffer = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => resolve(e.target?.result || new ArrayBuffer(0));
    reader.onerror = (err) => reject(err);
    reader.readAsArrayBuffer(file);
  });

  const decoder = new TextDecoder('utf-8', { fatal: false });
  const rawString = decoder.decode(arrayBuffer);
  const cleanMatches = rawString.match(/[\x20-\x7E\r\n\t]{4,}/g) || [];
  const extractedText = cleanMatches.join('\n');

  return {
    text: extractedText || `[Binary content extracted from ${fileName}]`,
    fileName,
    isCsv: false,
    isJson: false,
    extension,
  };
}
