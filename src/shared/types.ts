export type VendorCategory =
  | 'Makeup Artist'
  | 'Wedding Decoration'
  | 'Catering'
  | 'Photography'
  | 'Wedding Venue'
  | 'Wedding Tent';

export type IndonesianCity =
  | 'Jakarta'
  | 'Bali'
  | 'Bandung'
  | 'Yogyakarta'
  | 'Surabaya';

export type VenueType =
  | 'Indoor Ballroom'
  | 'Garden Outdoor'
  | 'Beachfront / Villa'
  | 'Heritage Pendopo';

export type WeddingConcept =
  | 'Modern Minimalist'
  | 'Traditional Javanese / Sundanese'
  | 'Intimate Garden'
  | 'Luxury Grand Ballroom'
  | 'Tropical Bali Destination';

export interface Vendor {
  id: string;
  name: string;
  category: VendorCategory;
  price: number;
  priceNote: string;
  city: IndonesianCity;
  rating: number;
  reviewCount: number;
  image: string;
  availableDates: string[];
  coordinates: {
    lat: number;
    lng: number;
  };
  address: string;
  capacity?: number;
  venueType?: VenueType;
  highlights: string[];
  description: string;
  isDemo: true;
}

export interface WeddingPreferences {
  coupleNames: string;
  weddingDate: string;
  city: IndonesianCity;
  totalBudget: number;
  guestCount: number;
  concept: WeddingConcept;
  venueType: VenueType;
}

export interface MatchScoreBreakdown {
  budgetScore: number;
  locationScore: number;
  availabilityScore: number;
  ratingScore: number;
  totalScore: number;
}

export interface MatchedVendor {
  vendor: Vendor;
  eligible: boolean;
  exclusionReason?: string;
  breakdown: MatchScoreBreakdown;
}

export interface ChecklistItem {
  id: string;
  phase: string;
  task: string;
  timeframe: string;
  completed: boolean;
}

export interface AIBudgetAllocationItem {
  category: VendorCategory;
  percentage: number;
  amount_idr: number;
  rationale: string;
}

export interface AIRecommendedCategory {
  category: VendorCategory;
  priority: 'Essential' | 'High' | 'Optional';
  reason: string;
}

export interface AIVendorRecommendation {
  vendor_id: string;
  vendor_name: string;
  category: VendorCategory;
  match_explanation: string;
  why_it_fits: string;
}

export interface AISuggestion {
  type: 'budget_constraint' | 'alternative' | 'timeline_tip';
  title: string;
  detail: string;
  alternative_vendor_id?: string;
}

export interface AIPlanResponse {
  wedding_summary: string;
  budget_allocation: AIBudgetAllocationItem[];
  recommended_categories: AIRecommendedCategory[];
  planning_checklist: Array<{
    id: string;
    phase: string;
    task: string;
    timeframe: string;
  }>;
  recommendations: AIVendorRecommendation[];
  suggestions: AISuggestion[];
  generatedAt: string;
}

export type AppScreen =
  | 'home'
  | 'preferences'
  | 'assistant'
  | 'vendors'
  | 'venues'
  | 'budget'
  | 'dashboard';
