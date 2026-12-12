export type LeadStatus = "new" | "contacted" | "enrolled" | "archived";

export type PaymentStatus =
  | "free"
  | "pending"
  | "paid"
  | "failed"
  | "cancelled";

export type EventStatus = "upcoming" | "completed";

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone: string;
  topic: string;
  sessionId?: string | null;
  preferredTime?: string;
  challenge?: string;
  source?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  status: LeadStatus;
  paymentStatus?: PaymentStatus;
  bookingId?: string | null;
  notes?: string;
  createdAt: string;
}

export interface Booking {
  id: string;
  leadId?: string | null;
  name: string;
  email: string;
  phone: string;
  sessionId?: string | null;
  topic: string;
  sessionDate: string;
  duration: string;
  preferredTime?: string;
  amount: number;
  currencyCode: string;
  currencySymbol: string;
  paymentStatus: PaymentStatus;
  paymentFailureReason?: string;
  razorpayOrderId?: string | null;
  razorpayPaymentId?: string | null;
  razorpaySignature?: string | null;
  eventStatus: EventStatus;
  meetingLink?: string;
  paidAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface OtpRecord {
  email: string;
  codeHash: string;
  attempts: number;
  expiresAt: string;
  createdAt: string;
}

export interface Review {
  id: string;
  name: string;
  roleOrCity: string;
  topic: string;
  rating: number;
  quote: string;
  beforeState?: string;
  afterState?: string;
  imageUrl?: string | null;
  verified: boolean;
  featured: boolean;
  createdAt: string;
}

export interface SessionTopic {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  category: string;
  duration: string;
  format: string;
  price: number;
  originalPrice?: number | null;
  badge?: string;
  highlights: string[];
  nextDate: string;
  meetingLink?: string;
  featured: boolean;
  active: boolean;
  order: number;
}

export interface SiteSettings {
  id: "global";
  currencySymbol: string;
  heroOfferBadge: string;
  nextLiveBanner: string;
  discoveryCallPrice: number;
  discoveryCallLabel: string;
  whatsappNumber: string;
}

export interface PublicSiteData {
  sessions: SessionTopic[];
  reviews: Review[];
  settings: SiteSettings;
  dbMode: "mongodb" | "local-fallback";
}
