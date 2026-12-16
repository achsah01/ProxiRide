export const WCC_ADDRESS =
  "Women's Christian College, 369X+VCM, 51, College Road, opposite Standard Chartered Bank, Subba Road Avenue, Nungambakkam, Chennai, Tamil Nadu 600006, India";

export const isWccAddress = (value: string) => {
  const normalized = value.normalize('NFKD').toLowerCase()
    .replace(/[’']/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  return normalized.includes('womens christian college') ||
    normalized.includes('369x vcm') ||
    normalized === 'wcc' ||
    normalized === 'wcc campus';
};

export const resolveChennaiAddress = (value: string) => isWccAddress(value)
  ? WCC_ADDRESS
  : /chennai/i.test(value)
    ? value
    : `${value}, Chennai, Tamil Nadu, India`;

export const hasExactlyOneWccEndpoint = (pickup: string, drop: string) =>
  isWccAddress(pickup) !== isWccAddress(drop);
