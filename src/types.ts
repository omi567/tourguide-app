export type DestinationName =
  | "Cox's Bazar"
  | 'Sajek Valley'
  | 'Bandarban'
  | 'Sylhet'
  | 'Old Dhaka'
  | 'Saint Martin';

export type LanguageOption = 'Bangla' | 'English' | 'Hindi' | 'Arabic';

export type SpecialityOption =
  | 'historical'
  | 'nature'
  | 'beach'
  | 'food'
  | 'city'
  | 'religious'
  | 'custom';

export type TrustBadge = 'ID Verified' | 'Certified Guide' | 'Top Rated';

export type VerificationStatus = 'approved' | 'pending' | 'rejected' | 'suspended';

export type UserRole = 'tourist' | 'guide' | 'admin';

export type PolicyPageId = 'privacy' | 'terms' | 'cancellation' | 'help';

export interface DestinationInfo {
  id: string;
  name: DestinationName;
  division: string;
  tagline: string;
  highlights: string[];
  image: string;
  avgPriceBdt: number;
}

export interface Review {
  id: string;
  guideId: string;
  bookingId?: string;
  authorName: string;
  rating: number;
  date: string;
  comment: string;
}

export interface GuideVerificationChecklist {
  nidFrontUploaded: boolean;
  nidBackUploaded: boolean;
  liveSelfieCompleted: boolean;
  phoneOtpVerified: boolean;
  presentAddressProofUploaded: boolean;
  policeClearanceOrDeclared: boolean;
  experienceProofUploaded: boolean;
  bpcCertificateUploaded: boolean;
  payoutMatchesNid: boolean;
}

export interface Guide {
  id: string;
  name: string;
  nidName: string;
  initials: string;
  avatarBg: string;
  destination: DestinationName;
  serviceAreas: DestinationName[];
  languages: LanguageOption[];
  specialities: SpecialityOption[];
  experienceYears: number;
  completedTours: number;
  pricePerDay: number;
  badge: TrustBadge;
  unavailableDates: string[]; // YYYY-MM-DD
  bio: string;
  reviews: Review[];
  verificationStatus: VerificationStatus;
  rejectionReason?: string;
  bpcCertified: boolean;
  phone: string;
  email: string;
  presentAddress: string;
  permanentAddress: string;
  emergencyContact: string;
  payoutMethod: 'bKash' | 'Nagad' | 'Bank Transfer';
  payoutAccountNumber: string;
  payoutAccountName: string;
  checklist: GuideVerificationChecklist;
  submittedAt?: string;
  isCurrentUserGuide?: boolean;
}

export type PaymentMethod = 'bKash' | 'Nagad' | 'Card';

export type BookingStatus = 'pending_guide' | 'upcoming' | 'completed' | 'cancelled';

export type EscrowStatus =
  | 'held_in_escrow'
  | 'releasing_24h'
  | 'released'
  | 'refunded_full'
  | 'refunded_partial';

export interface Booking {
  id: string;
  guideId: string;
  touristId: string;
  touristName: string;
  destination: DestinationName;
  startDate: string; // YYYY-MM-DD
  days: number;
  travellers: number;
  dailyRate: number;
  subtotal: number;
  platformFee: number; // 5%
  totalAmount: number;
  paymentMethod: PaymentMethod;
  messageToGuide: string;
  status: BookingStatus;
  escrowStatus: EscrowStatus;
  createdAt: string;
  completedAt?: string;
  cancelledAt?: string;
  cancellationReason?: string;
  refundAmount?: number;
  refundPercent?: number;
  reviewed?: boolean;
}

export interface ChatMessage {
  id: string;
  guideId: string;
  sender: 'tourist' | 'guide';
  text: string;
  timestamp: string;
  maskedWarning?: boolean;
}

export interface Complaint {
  id: string;
  bookingId?: string;
  guideId?: string;
  reporterName: string;
  category: 'Guide Conduct' | 'Payment & Escrow' | 'Safety Concern' | 'Itinerary Issue' | 'Other';
  description: string;
  status: 'open' | 'resolved';
  createdAt: string;
  resolutionNote?: string;
}

export interface TouristUser {
  id: string;
  name: string;
  phone: string;
  email: string;
  authMethod: 'phone' | 'email' | 'google';
  nidStatus: 'unverified' | 'pending' | 'verified';
  nidNumber?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;
}

export interface PayoutRecord {
  id: string;
  guideId: string;
  bookingId: string;
  amountBdt: number;
  method: 'bKash' | 'Nagad' | 'Bank Transfer';
  accountMask: string;
  status: 'Held in Escrow' | 'Releasing (24h)' | 'Paid Out';
  date: string;
}
