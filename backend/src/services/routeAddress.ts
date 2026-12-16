export const resolveChennaiAddress = (value: string) => {
  const normalized = value.trim();
  if (/\bchennai\b/i.test(normalized)) return normalized;
  return `${normalized}, Chennai, Tamil Nadu, India`;
};
