import { Booking, Guide } from '../types';

export function formatBDT(amount: number): string {
  return `৳${amount.toLocaleString('en-US')}`;
}

export function toISODate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDaysISO(baseDate: Date, offsetDays: number): string {
  const copy = new Date(baseDate);
  copy.setDate(copy.getDate() + offsetDays);
  return toISODate(copy);
}

export function getNext30Days(startFrom: Date = new Date()): {
  iso: string;
  dayNum: number;
  weekday: string;
  monthShort: string;
}[] {
  const result = [];
  for (let i = 0; i < 30; i++) {
    const d = new Date(startFrom);
    d.setDate(d.getDate() + i);
    result.push({
      iso: toISODate(d),
      dayNum: d.getDate(),
      weekday: d.toLocaleDateString('en-US', { weekday: 'short' }),
      monthShort: d.toLocaleDateString('en-US', { month: 'short' }),
    });
  }
  return result;
}

export function formatDateReadable(iso: string): string {
  const parts = iso.split('-').map(Number);
  if (parts.length !== 3) return iso;
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  return d.toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function getGuideRating(guide: Guide): { rating: number; reviewCount: number } {
  const count = guide.reviews.length;
  if (count === 0) return { rating: 5.0, reviewCount: 0 };
  const sum = guide.reviews.reduce((acc, r) => acc + r.rating, 0);
  return {
    rating: Number((sum / count).toFixed(1)),
    reviewCount: count,
  };
}

export function calculateBookingPrice(dailyRate: number, days: number) {
  const subtotal = dailyRate * days;
  const platformFee = Math.round(subtotal * 0.05);
  const totalAmount = subtotal + platformFee;
  return { subtotal, platformFee, totalAmount };
}

/**
 * Cancellation Policy:
 * - 48+ hours before tour start (09:00 AM on startDate): 100% full refund
 * - Under 48 hours before tour start: 50% refund
 */
export function calculateCancellationRefund(booking: Booking): {
  hoursRemaining: number;
  refundPercent: number;
  refundAmount: number;
  isFreeCancellation: boolean;
} {
  const [y, m, d] = booking.startDate.split('-').map(Number);
  const tourStart = new Date(y, m - 1, d, 9, 0, 0);
  const now = new Date();
  const diffMs = tourStart.getTime() - now.getTime();
  const hoursRemaining = Math.max(0, Math.round(diffMs / (1000 * 60 * 60)));
  const isFreeCancellation = hoursRemaining >= 48;
  const refundPercent = isFreeCancellation ? 100 : 50;
  const refundAmount = isFreeCancellation
    ? booking.totalAmount
    : Math.round(booking.totalAmount * 0.5);

  return {
    hoursRemaining,
    refundPercent,
    refundAmount,
    isFreeCancellation,
  };
}

/**
 * Contact privacy guard:
 * Masks BD phone numbers (+880 / 01xxx / 8+ consecutive digits) and social/URL links
 * until a confirmed booking exists with the guide.
 */
export function sanitizeChatText(
  text: string,
  hasConfirmedBooking: boolean
): { sanitized: string; hadBlockedContent: boolean } {
  if (hasConfirmedBooking) {
    return { sanitized: text, hadBlockedContent: false };
  }

  let hadBlockedContent = false;
  let result = text;

  // Phone numbers: +880..., 880..., 01..., or any 7+ digits with spaces/dashes
  const phoneRegex = /(\+?880[\s-]?\d[\d\s-]{6,12}|\b01[3-9]\d[\d\s-]{7,10}\b|\b\d[\d\s-]{6,13}\d\b)/gi;
  if (phoneRegex.test(result)) {
    hadBlockedContent = true;
    result = result.replace(phoneRegex, '[Phone hidden until booking confirmed]');
  }

  // Social handles & links
  const socialRegex =
    /(https?:\/\/\S+|www\.\S+|\b(?:facebook|fb|instagram|insta|whatsapp|wa\.me|t\.me|telegram|messenger)\b(?:\.\S+|\/\S*|\s*[:@]\s*\S*)?|@[a-zA-Z0-9_.]{3,})/gi;
  if (socialRegex.test(result)) {
    hadBlockedContent = true;
    result = result.replace(socialRegex, '[Contact/link hidden until confirmed]');
  }

  return { sanitized: result, hadBlockedContent };
}

export function getSpecialityLabel(spec: string): string {
  const map: Record<string, string> = {
    historical: 'Historical',
    nature: 'Nature & Eco',
    beach: 'Beach & Coastal',
    food: 'Food & Culinary',
    city: 'City Heritage',
    religious: 'Religious Sites',
    custom: 'Custom Itinerary',
  };
  return map[spec] ?? spec;
}
