import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  ExternalLink,
  MapPin,
  Search,
  SlidersHorizontal,
  Users,
} from 'lucide-react';
import { useWedding } from '../context/WeddingContext.tsx';
import { evaluateVendorMatch, formatIDR } from '../shared/matching.ts';
import {
  INDONESIAN_CITIES,
  SUGGESTED_DATES,
  VENDOR_CATEGORIES,
} from '../shared/vendors.ts';
import type { IndonesianCity, VendorCategory } from '../shared/types.ts';
import { ResilientImage } from './ResilientImage.tsx';

const PRICE_FILTERS = [
  { label: 'Any Price', max: Infinity },
  { label: 'Up to Rp 25 Jt', max: 25_000_000 },
  { label: 'Up to Rp 50 Jt', max: 50_000_000 },
  { label: 'Up to Rp 85 Jt', max: 85_000_000 },
  { label: 'Up to Rp 120 Jt', max: 120_000_000 },
];

export function VendorMarketplaceView() {
  const {
    vendors,
    preferences,
    selectedVendorIds,
    toggleVendorSelection,
    setScreen,
  } = useWedding();

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | VendorCategory>('All');
  const [cityFilter, setCityFilter] = useState<'All' | IndonesianCity>('All');
  const [maxPrice, setMaxPrice] = useState<number>(Infinity);
  const [dateFilter, setDateFilter] = useState<string>('');
  const [onlyEligible, setOnlyEligible] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<'match' | 'price_asc' | 'rating'>('match');

  const evaluated = useMemo(() => {
    const activePrefs = dateFilter
      ? { ...preferences, weddingDate: dateFilter }
      : preferences;
    return vendors.map((vendor) => evaluateVendorMatch(vendor, activePrefs));
  }, [vendors, preferences, dateFilter]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return evaluated
      .filter(({ vendor, eligible }) => {
        if (onlyEligible && !eligible) return false;
        if (categoryFilter !== 'All' && vendor.category !== categoryFilter) return false;
        if (cityFilter !== 'All' && vendor.city !== cityFilter) return false;
        if (vendor.price > maxPrice) return false;
        if (dateFilter && !vendor.availableDates.includes(dateFilter)) return false;
        if (q) {
          const haystack = `${vendor.name} ${vendor.category} ${vendor.city} ${vendor.description} ${vendor.address}`.toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price_asc') return a.vendor.price - b.vendor.price;
        if (sortBy === 'rating') return b.vendor.rating - a.vendor.rating;
        if (a.eligible !== b.eligible) return a.eligible ? -1 : 1;
        return b.breakdown.totalScore - a.breakdown.totalScore;
      });
  }, [
    evaluated,
    onlyEligible,
    categoryFilter,
    cityFilter,
    maxPrice,
    dateFilter,
    searchQuery,
    sortBy,
  ]);

  const resetFilters = () => {
    setSearchQuery('');
    setCategoryFilter('All');
    setCityFilter('All');
    setMaxPrice(Infinity);
    setDateFilter('');
    setOnlyEligible(false);
    setSortBy('match');
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <section className="rounded-2xl bg-white border border-[#E3D8C8] p-5 md:p-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#7B7063]">
              Step 03 · Simulated Indonesian Catalog · DEMO DATA
            </p>
            <h1 className="font-serif-display text-3xl font-semibold text-[#231F1B] mt-1">
              Vendor Marketplace
            </h1>
            <p className="text-xs sm:text-sm text-[#5C5247] mt-1">
              All listings, pricing, and availability dates are{' '}
              <strong className="font-semibold text-[#231F1B]">DEMO DATA</strong> for
              planning simulation. Scored against your brief ({preferences.city} ·{' '}
              {preferences.weddingDate} · {preferences.guestCount} guests).
            </p>
          </div>
          <div className="text-xs text-[#5C5247] shrink-0">
            <span className="font-mono-num font-semibold text-[#231F1B]">
              {selectedVendorIds.length}
            </span>{' '}
            vendors selected
          </div>
        </div>

        {/* Search + Filter Controls */}
        <div className="mt-5 space-y-3">
          <div className="relative">
            <Search
              className="w-4 h-4 text-[#7B7063] absolute left-3.5 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search makeup artist, pelaminan, catering, city..."
              aria-label="Search vendors"
              className="w-full min-h-[46px] pl-10 pr-4 py-2 rounded-xl bg-[#FAF7F2] border border-[#E3D8C8] text-sm text-[#231F1B] focus:outline-none focus:border-[#9E7835]"
            />
          </div>

          {/* Interactive Category Tabs */}
          <div
            className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1"
            role="tablist"
            aria-label="Filter by vendor category"
          >
            <button
              type="button"
              onClick={() => setCategoryFilter('All')}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                categoryFilter === 'All'
                  ? 'bg-[#231F1B] text-white'
                  : 'bg-[#F2EBE0] text-[#5C5247] hover:text-[#231F1B]'
              }`}
            >
              All ({vendors.length})
            </button>
            {VENDOR_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  categoryFilter === cat
                    ? 'bg-[#231F1B] text-white'
                    : 'bg-[#F2EBE0] text-[#5C5247] hover:text-[#231F1B]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* City, Price, Date & Sort Controls */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
            <select
              aria-label="Filter by city"
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value as 'All' | IndonesianCity)}
              className="min-h-[44px] px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#E3D8C8] text-xs font-medium text-[#231F1B] focus:outline-none focus:border-[#9E7835]"
            >
              <option value="All">All Cities</option>
              {INDONESIAN_CITIES.map((city) => (
                <option key={city} value={city}>
                  {city}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by maximum price"
              value={maxPrice === Infinity ? 'all' : String(maxPrice)}
              onChange={(e) =>
                setMaxPrice(e.target.value === 'all' ? Infinity : Number(e.target.value))
              }
              className="min-h-[44px] px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#E3D8C8] text-xs font-medium text-[#231F1B] focus:outline-none focus:border-[#9E7835]"
            >
              {PRICE_FILTERS.map((pf) => (
                <option
                  key={pf.label}
                  value={pf.max === Infinity ? 'all' : String(pf.max)}
                >
                  {pf.label}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by wedding date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="min-h-[44px] px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#E3D8C8] text-xs font-medium text-[#231F1B] focus:outline-none focus:border-[#9E7835]"
            >
              <option value="">All Available Dates</option>
              <option value={preferences.weddingDate}>
                My Date ({preferences.weddingDate})
              </option>
              {SUGGESTED_DATES.filter((d) => d.date !== preferences.weddingDate).map(
                (d) => (
                  <option key={d.date} value={d.date}>
                    {d.label}
                  </option>
                )
              )}
            </select>

            <select
              aria-label="Sort vendors"
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as 'match' | 'price_asc' | 'rating')
              }
              className="min-h-[44px] px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#E3D8C8] text-xs font-medium text-[#231F1B] focus:outline-none focus:border-[#9E7835]"
            >
              <option value="match">Sort: Smart Match Score</option>
              <option value="price_asc">Sort: Lowest Price</option>
              <option value="rating">Sort: Highest Rating</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <label className="inline-flex items-center gap-2 text-xs text-[#5C5247] cursor-pointer min-h-[40px]">
              <input
                type="checkbox"
                checked={onlyEligible}
                onChange={(e) => setOnlyEligible(e.target.checked)}
                className="w-4 h-4 accent-[#9E7835] rounded"
              />
              <span>
                Only show eligible vendors (available on {preferences.weddingDate} & fits{' '}
                {preferences.guestCount} guests)
              </span>
            </label>

            {(searchQuery ||
              categoryFilter !== 'All' ||
              cityFilter !== 'All' ||
              maxPrice !== Infinity ||
              dateFilter ||
              onlyEligible) && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-semibold text-[#836228] hover:underline cursor-pointer min-h-[36px]"
              >
                Reset Filters
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Results Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-[#F2EBE0] border border-[#E3D8C8] p-8 text-center">
          <SlidersHorizontal
            className="w-7 h-7 text-[#9E7835] mx-auto"
            aria-hidden="true"
          />
          <p className="font-serif-display text-2xl font-semibold text-[#231F1B] mt-2">
            No matching vendors found
          </p>
          <p className="text-xs sm:text-sm text-[#5C5247] mt-1">
            Try widening your city, price ceiling, or wedding date filter.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 min-h-[44px] px-5 py-2 rounded-xl bg-[#231F1B] text-white text-xs font-semibold cursor-pointer"
          >
            Show All Demo Vendors
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(({ vendor, eligible, exclusionReason, breakdown }) => {
            const isSelected = selectedVendorIds.includes(vendor.id);
            const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${vendor.coordinates.lat},${vendor.coordinates.lng}`;

            return (
              <article
                key={vendor.id}
                className={`rounded-2xl bg-white border overflow-hidden flex flex-col transition-colors ${
                  isSelected ? 'border-[#9E7835]' : 'border-[#E3D8C8]'
                }`}
              >
                <div className="aspect-[4/3] relative">
                  <ResilientImage
                    src={vendor.image}
                    alt={`${vendor.name} — ${vendor.category}`}
                    fallbackTitle={vendor.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    {/* Zero-pill quiet metadata line */}
                    <p className="text-xs text-[#7B7063]">
                      {vendor.category} · {vendor.city} · ★ {vendor.rating.toFixed(1)} (
                      {vendor.reviewCount}) · Demo Data
                    </p>

                    <h2 className="font-serif-display text-xl font-semibold text-[#231F1B] mt-1 leading-snug">
                      {vendor.name}
                    </h2>

                    <div className="mt-1 flex items-baseline justify-between gap-2">
                      <p className="font-mono-num text-base font-semibold text-[#231F1B]">
                        {formatIDR(vendor.price)}
                      </p>
                      {eligible ? (
                        <span className="font-mono-num text-xs font-semibold text-[#836228]">
                          Match {breakdown.totalScore}/100
                        </span>
                      ) : (
                        <span className="text-xs font-medium text-[#A63A3A]">
                          Ineligible
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#7B7063] mt-0.5">{vendor.priceNote}</p>

                    <p className="text-xs text-[#5C5247] mt-2.5 leading-relaxed line-clamp-2">
                      {vendor.description}
                    </p>

                    {/* Capacity & Dates line */}
                    <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5C5247]">
                      {typeof vendor.capacity === 'number' && (
                        <span className="inline-flex items-center gap-1">
                          <Users className="w-3.5 h-3.5 text-[#9E7835]" aria-hidden="true" />
                          <span className="font-mono-num">Cap {vendor.capacity}</span>
                        </span>
                      )}
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5 text-[#9E7835]" aria-hidden="true" />
                        <span>{vendor.availableDates.length} dates open</span>
                      </span>
                      <a
                        href={mapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#836228] hover:underline"
                      >
                        <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Map</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    </div>

                    {!eligible && exclusionReason && (
                      <p className="mt-2 text-xs text-[#A63A3A] bg-[#FDF2F2] border border-[#E6B8B8] rounded-lg px-2.5 py-1.5">
                        Excluded: {exclusionReason}
                      </p>
                    )}

                    {eligible && (
                      <p className="mt-2 font-mono-num text-[11px] text-[#7B7063]">
                        Score breakdown — Budget {breakdown.budgetScore} · Location{' '}
                        {breakdown.locationScore} · Dates {breakdown.availabilityScore} ·
                        Rating {breakdown.ratingScore}
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-[#E3D8C8] flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => toggleVendorSelection(vendor.id)}
                      className={`w-full min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#3D6B4B] text-white hover:bg-[#32593E]'
                          : 'bg-[#231F1B] text-white hover:bg-[#3B342D]'
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                          <span>Selected for Wedding</span>
                        </>
                      ) : (
                        <span>Select Vendor</span>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Guided Journey Footer */}
      <div className="rounded-2xl bg-[#F2EBE0] border border-[#E3D8C8] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-[#231F1B]">
            Ready to compare wedding venues & locations?
          </p>
          <p className="text-xs text-[#5C5247]">
            Explore capacity-checked venues on our Indonesia map with Google Maps
            directions.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setScreen('venues')}
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#9E7835] hover:bg-[#836228] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <span>Next: Venue Finder</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
