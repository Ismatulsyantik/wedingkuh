import type {
  IndonesianCity,
  MatchedVendor,
  Vendor,
  VendorCategory,
  WeddingPreferences,
} from './types.ts';

export const CATEGORY_BUDGET_SHARES: Record<VendorCategory, number> = {
  'Wedding Venue': 0.3,
  Catering: 0.32,
  'Wedding Decoration': 0.14,
  Photography: 0.09,
  'Makeup Artist': 0.08,
  'Wedding Tent': 0.07,
};

const NEARBY_CITIES: Record<IndonesianCity, IndonesianCity[]> = {
  Jakarta: ['Bandung'],
  Bandung: ['Jakarta', 'Yogyakarta'],
  Yogyakarta: ['Bandung', 'Surabaya'],
  Surabaya: ['Yogyakarta', 'Bali'],
  Bali: ['Surabaya'],
};

export function formatIDR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.round(amount) : 0;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(safe);
}

export function formatCompactIDR(amount: number): string {
  if (!Number.isFinite(amount)) return 'Rp 0';
  if (amount >= 1_000_000_000) {
    return `Rp ${(amount / 1_000_000_000).toFixed(2).replace(/\.?0+$/, '')} M`;
  }
  if (amount >= 1_000_000) {
    return `Rp ${(amount / 1_000_000).toFixed(1).replace(/\.0$/, '')} Jt`;
  }
  return formatIDR(amount);
}

function clampScore(value: number): number {
  return Math.max(0, Math.min(100, Math.round(value)));
}

export function evaluateVendorMatch(
  vendor: Vendor,
  prefs: WeddingPreferences
): MatchedVendor {
  const targetCategoryBudget =
    prefs.totalBudget * (CATEGORY_BUDGET_SHARES[vendor.category] ?? 0.15);

  // 1. Check strict eligibility rules first
  const hasDate = Boolean(prefs.weddingDate && prefs.weddingDate.trim().length > 0);
  const isAvailableOnDate = !hasDate || vendor.availableDates.includes(prefs.weddingDate);

  if (!isAvailableOnDate) {
    return {
      vendor,
      eligible: false,
      exclusionReason: `Unavailable on ${prefs.weddingDate}`,
      breakdown: {
        budgetScore: 0,
        locationScore: 0,
        availabilityScore: 0,
        ratingScore: 0,
        totalScore: 0,
      },
    };
  }

  if (
    (vendor.category === 'Wedding Venue' || vendor.category === 'Wedding Tent') &&
    typeof vendor.capacity === 'number' &&
    vendor.capacity < prefs.guestCount
  ) {
    return {
      vendor,
      eligible: false,
      exclusionReason: `Capacity (${vendor.capacity}) is below ${prefs.guestCount} guests`,
      breakdown: {
        budgetScore: 0,
        locationScore: 0,
        availabilityScore: 0,
        ratingScore: 0,
        totalScore: 0,
      },
    };
  }

  // 2. Budget compatibility (40%) -> normalized 0-100
  let budgetScore = 100;
  if (targetCategoryBudget <= 0) {
    budgetScore = 50;
  } else if (vendor.price <= targetCategoryBudget) {
    // Reward good value within allocation (90-100)
    const ratio = vendor.price / targetCategoryBudget;
    budgetScore = ratio >= 0.45 ? 100 : 92;
  } else {
    // Taper smoothly when over the target category share
    const overRatio = (vendor.price - targetCategoryBudget) / targetCategoryBudget;
    budgetScore = clampScore(100 - overRatio * 110);
  }

  // 3. Location compatibility (30%) -> normalized 0-100
  let locationScore = 25;
  if (vendor.city === prefs.city) {
    locationScore = 100;
  } else if (NEARBY_CITIES[prefs.city]?.includes(vendor.city)) {
    locationScore = 65;
  }

  // 4. Availability (20%) -> normalized 0-100
  const availabilityScore = hasDate ? 100 : clampScore((vendor.availableDates.length / 5) * 100);

  // 5. Rating (10%) -> normalized 0-100
  const ratingScore = clampScore((vendor.rating / 5) * 100);

  const totalScore = clampScore(
    budgetScore * 0.4 +
      locationScore * 0.3 +
      availabilityScore * 0.2 +
      ratingScore * 0.1
  );

  return {
    vendor,
    eligible: true,
    breakdown: {
      budgetScore,
      locationScore,
      availabilityScore,
      ratingScore,
      totalScore,
    },
  };
}

export function rankVendors(
  vendors: Vendor[],
  prefs: WeddingPreferences
): MatchedVendor[] {
  return vendors
    .map((vendor) => evaluateVendorMatch(vendor, prefs))
    .sort((a, b) => {
      if (a.eligible !== b.eligible) return a.eligible ? -1 : 1;
      return b.breakdown.totalScore - a.breakdown.totalScore;
    });
}
