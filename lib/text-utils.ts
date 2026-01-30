export const trimWhitespace = (text: string): string => {
  return text.trim().replace(/\s+/g, ' ');
};

export const collapseNewlines = (text: string): string => {
  return text.replace(/\n+/g, '\n');
};

export const wrapLines = (text: string, maxCharsPerLine: number): string => {
  const lines = text.split('\n');
  const wrappedLines = lines.flatMap(line => {
    if (line.length <= maxCharsPerLine) {
      return line;
    }
    const chunks = [];
    for (let i = 0; i < line.length; i += maxCharsPerLine) {
      chunks.push(line.substring(i, i + maxCharsPerLine));
    }
    return chunks;
  });
  return wrappedLines.join('\n');
};
