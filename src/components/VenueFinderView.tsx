import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  ExternalLink,
  MapPin,
  Navigation,
  Users,
} from 'lucide-react';
import { useWedding } from '../context/WeddingContext.tsx';
import { evaluateVendorMatch, formatIDR } from '../shared/matching.ts';
import { INDONESIAN_CITIES, VENUE_TYPES } from '../shared/vendors.ts';
import type { IndonesianCity, VenueType } from '../shared/types.ts';
import { ResilientImage } from './ResilientImage.tsx';

// Normalized projection bounds covering Java & Bali (lat: -9.1 to -5.8, lng: 105.5 to 115.8)
function projectCoords(lat: number, lng: number) {
  const minLng = 105.4;
  const maxLng = 115.8;
  const maxLat = -5.8;
  const minLat = -9.1;
  const x = ((lng - minLng) / (maxLng - minLng)) * 560 + 20;
  const y = ((maxLat - lat) / (maxLat - minLat)) * 200 + 20;
  return { x, y };
}

export function VenueFinderView() {
  const {
    vendors,
    preferences,
    selectedVendorIds,
    selectExclusiveVenue,
    setScreen,
  } = useWedding();

  const [cityFilter, setCityFilter] = useState<'All' | IndonesianCity>('All');
  const [typeFilter, setTypeFilter] = useState<'All' | VenueType>('All');
  const [respectCapacity, setRespectCapacity] = useState<boolean>(true);
  const [focusedVenueId, setFocusedVenueId] = useState<string>('ven-1');

  const venues = useMemo(() => {
    return vendors
      .filter((v) => v.category === 'Wedding Venue')
      .map((v) => evaluateVendorMatch(v, preferences))
      .filter(({ vendor }) => {
        if (cityFilter !== 'All' && vendor.city !== cityFilter) return false;
        if (typeFilter !== 'All' && vendor.venueType !== typeFilter) return false;
        if (
          respectCapacity &&
          typeof vendor.capacity === 'number' &&
          vendor.capacity < preferences.guestCount
        ) {
          return false;
        }
        return true;
      });
  }, [vendors, preferences, cityFilter, typeFilter, respectCapacity]);

  const focusedVenue =
    venues.find((m) => m.vendor.id === focusedVenueId)?.vendor ??
    venues[0]?.vendor ??
    null;

  return (
    <div className="space-y-5">
      {/* Header & Filters */}
      <section className="rounded-2xl bg-white border border-[#E3D8C8] p-5 md:p-6">
        <p className="text-xs font-medium text-[#7B7063]">
          Step 04 · Demo Venues · Simulated Availability Only
        </p>
        <h1 className="font-serif-display text-3xl font-semibold text-[#231F1B] mt-1">
          Wedding Venue Finder
        </h1>
        <p className="text-xs sm:text-sm text-[#5C5247] mt-1">
          Browse simulated Indonesian venues filtered by guest capacity (target:{' '}
          <span className="font-mono-num font-semibold text-[#231F1B]">
            {preferences.guestCount}
          </span>{' '}
          guests) and open verified Google Maps coordinates. Availability dates reflect{' '}
          <strong className="font-semibold text-[#231F1B]">DEMO DATA</strong> and do not
          represent live venue booking systems.
        </p>

        <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <select
            aria-label="Filter venues by city"
            value={cityFilter}
            onChange={(e) => setCityFilter(e.target.value as 'All' | IndonesianCity)}
            className="min-h-[44px] px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#E3D8C8] text-xs font-medium text-[#231F1B] focus:outline-none focus:border-[#9E7835]"
          >
            <option value="All">All Indonesian Cities</option>
            {INDONESIAN_CITIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter venues by venue type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as 'All' | VenueType)}
            className="min-h-[44px] px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#E3D8C8] text-xs font-medium text-[#231F1B] focus:outline-none focus:border-[#9E7835]"
          >
            <option value="All">All Venue Styles</option>
            {VENUE_TYPES.map((vt) => (
              <option key={vt} value={vt}>
                {vt}
              </option>
            ))}
          </select>

          <label className="min-h-[44px] px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#E3D8C8] flex items-center gap-2 text-xs font-medium text-[#231F1B] cursor-pointer">
            <input
              type="checkbox"
              checked={respectCapacity}
              onChange={(e) => setRespectCapacity(e.target.checked)}
              className="w-4 h-4 accent-[#9E7835] rounded"
            />
            <span>Fit ≥ {preferences.guestCount} guests</span>
          </label>
        </div>
      </section>

      {/* Interactive Java–Bali Archipelago Coordinate Map */}
      <section
        aria-label="Venue location map"
        className="rounded-2xl bg-white border border-[#E3D8C8] p-4 md:p-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
          <div>
            <h2 className="font-serif-display text-xl font-semibold text-[#231F1B]">
              Java & Bali Venue Map
            </h2>
            <p className="text-xs text-[#7B7063]">
              Tap any venue pin to preview coordinates and launch Google Maps navigation
            </p>
          </div>
          {focusedVenue && (
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${focusedVenue.coordinates.lat},${focusedVenue.coordinates.lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#F2EBE0] hover:bg-[#E7DEC9] text-[#231F1B] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap self-start sm:self-auto"
            >
              <Navigation className="w-3.5 h-3.5 text-[#9E7835]" aria-hidden="true" />
              <span>Directions to {focusedVenue.name}</span>
              <ExternalLink className="w-3 h-3" aria-hidden="true" />
            </a>
          )}
        </div>

        <div className="rounded-xl bg-[#FAF7F2] border border-[#E3D8C8] overflow-hidden">
          <svg
            viewBox="0 0 600 240"
            className="w-full h-48 sm:h-60"
            role="img"
            aria-label="Map of Indonesian wedding venue coordinates across Java and Bali"
          >
            {/* Subtle ocean & graticule grid */}
            <rect width="600" height="240" fill="#F6F0E6" />
            <g stroke="#E5DAC8" strokeWidth="1" strokeDasharray="3 3">
              <line x1="0" y1="60" x2="600" y2="60" />
              <line x1="0" y1="120" x2="600" y2="120" />
              <line x1="0" y1="180" x2="600" y2="180" />
              <line x1="150" y1="0" x2="150" y2="240" />
              <line x1="300" y1="0" x2="300" y2="240" />
              <line x1="450" y1="0" x2="450" y2="240" />
            </g>

            {/* Stylized Java & Bali landmass silhouette */}
            <path
              d="M 35 65 Q 95 45 160 65 T 310 90 Q 395 105 465 118 L 490 135 Q 445 155 370 150 Q 260 140 165 128 Q 90 120 42 98 Z"
              fill="#E7DEC9"
              stroke="#CDBE9F"
              strokeWidth="1.5"
            />
            <path
              d="M 505 148 Q 545 140 572 162 Q 560 198 525 192 Q 498 175 505 148 Z"
              fill="#E7DEC9"
              stroke="#CDBE9F"
              strokeWidth="1.5"
            />

            {/* Interactive Venue Pins */}
            {venues.map(({ vendor }) => {
              const { x, y } = projectCoords(
                vendor.coordinates.lat,
                vendor.coordinates.lng
              );
              const isFocused = focusedVenue?.id === vendor.id;
              const isSelected = selectedVendorIds.includes(vendor.id);

              return (
                <g
                  key={vendor.id}
                  className="cursor-pointer"
                  onClick={() => setFocusedVenueId(vendor.id)}
                >
                  {isFocused && (
                    <circle
                      cx={x}
                      cy={y}
                      r={16}
                      fill="#9E7835"
                      fillOpacity={0.18}
                    />
                  )}
                  <circle
                    cx={x}
                    cy={y}
                    r={isFocused ? 8 : 6}
                    fill={isSelected ? '#3D6B4B' : isFocused ? '#9E7835' : '#231F1B'}
                    stroke="#FFFFFF"
                    strokeWidth="2"
                  />
                  <text
                    x={x}
                    y={y - 12}
                    textAnchor="middle"
                    className="fill-[#231F1B] text-[10px] font-semibold"
                  >
                    {vendor.city}
                  </text>
                </g>
              );
            })}
          </svg>

          {focusedVenue && (
            <div className="px-4 py-3 bg-white border-t border-[#E3D8C8] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div>
                <p className="font-semibold text-[#231F1B]">
                  {focusedVenue.name} · {focusedVenue.city}
                </p>
                <p className="text-[#5C5247]">
                  {focusedVenue.address} ·{' '}
                  <span className="font-mono-num">
                    {focusedVenue.coordinates.lat.toFixed(4)},{' '}
                    {focusedVenue.coordinates.lng.toFixed(4)}
                  </span>
                </p>
              </div>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${focusedVenue.coordinates.lat},${focusedVenue.coordinates.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#836228] hover:underline inline-flex items-center gap-1 whitespace-nowrap"
              >
                <span>Open in Google Maps</span>
                <ExternalLink className="w-3 h-3" aria-hidden="true" />
              </a>
            </div>
          )}
        </div>
      </section>

      {/* Venue Cards */}
      {venues.length === 0 ? (
        <div className="rounded-2xl bg-[#F2EBE0] border border-[#E3D8C8] p-8 text-center">
          <p className="font-serif-display text-2xl font-semibold text-[#231F1B]">
            No venues fit those filters
          </p>
          <p className="text-xs sm:text-sm text-[#5C5247] mt-1">
            Try switching off the guest capacity filter or selecting All Cities.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {venues.map(({ vendor, eligible, exclusionReason, breakdown }) => {
            const isSelected = selectedVendorIds.includes(vendor.id);
            const mapsLink = `https://www.google.com/maps/search/?api=1&query=${vendor.coordinates.lat},${vendor.coordinates.lng}`;
            const directionsLink = `https://www.google.com/maps/dir/?api=1&destination=${vendor.coordinates.lat},${vendor.coordinates.lng}`;

            return (
              <article
                key={vendor.id}
                className={`rounded-2xl bg-white border overflow-hidden flex flex-col ${
                  isSelected ? 'border-[#9E7835]' : 'border-[#E3D8C8]'
                }`}
              >
                <div className="aspect-[16/9] relative">
                  <ResilientImage
                    src={vendor.image}
                    alt={vendor.name}
                    fallbackTitle={vendor.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <p className="text-xs text-[#7B7063]">
                      {vendor.venueType} · {vendor.city} · ★ {vendor.rating.toFixed(1)} ·
                      Demo Data
                    </p>
                    <div className="flex items-start justify-between gap-2 mt-1">
                      <h3 className="font-serif-display text-2xl font-semibold text-[#231F1B]">
                        {vendor.name}
                      </h3>
                      {eligible && (
                        <span className="font-mono-num text-xs font-semibold text-[#836228] shrink-0 mt-1">
                          {breakdown.totalScore}/100
                        </span>
                      )}
                    </div>

                    <p className="font-mono-num text-base font-semibold text-[#231F1B] mt-1">
                      {formatIDR(vendor.price)}
                    </p>
                    <p className="text-xs text-[#7B7063]">{vendor.priceNote}</p>

                    <p className="text-xs sm:text-sm text-[#5C5247] mt-2.5 leading-relaxed">
                      {vendor.description}
                    </p>

                    <div className="mt-3 space-y-1.5 text-xs text-[#5C5247]">
                      <div className="flex items-center gap-1.5">
                        <Users className="w-3.5 h-3.5 text-[#9E7835]" aria-hidden="true" />
                        <span>
                          Capacity:{' '}
                          <strong className="font-mono-num text-[#231F1B]">
                            {vendor.capacity} guests
                          </strong>
                        </span>
                      </div>
                      <div className="flex items-start gap-1.5">
                        <MapPin
                          className="w-3.5 h-3.5 text-[#9E7835] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{vendor.address}</span>
                      </div>
                      <div className="flex items-start gap-1.5">
                        <Calendar
                          className="w-3.5 h-3.5 text-[#9E7835] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>
                          Simulated open dates:{' '}
                          <span className="font-mono-num">
                            {vendor.availableDates.join(', ')}
                          </span>
                        </span>
                      </div>
                    </div>

                    {!eligible && exclusionReason && (
                      <p className="mt-3 text-xs text-[#A63A3A] bg-[#FDF2F2] border border-[#E6B8B8] rounded-lg px-3 py-2">
                        Not eligible for current brief: {exclusionReason}
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-[#E3D8C8] flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setFocusedVenueId(vendor.id);
                        selectExclusiveVenue(vendor.id);
                      }}
                      className={`flex-1 min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                        isSelected
                          ? 'bg-[#3D6B4B] text-white'
                          : 'bg-[#231F1B] hover:bg-[#3B342D] text-white'
                      }`}
                    >
                      {isSelected ? (
                        <>
                          <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                          <span>Selected Venue</span>
                        </>
                      ) : (
                        <span>Select Venue</span>
                      )}
                    </button>

                    <a
                      href={mapsLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F2EBE0] hover:bg-[#E7DEC9] text-[#231F1B] text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap"
                    >
                      <span>Maps</span>
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>

                    <a
                      href={directionsLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#F2EBE0] hover:bg-[#E7DEC9] text-[#231F1B] text-xs font-semibold inline-flex items-center gap-1 whitespace-nowrap"
                    >
                      <span>Route</span>
                      <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Guided Next Step */}
      <div className="rounded-2xl bg-[#F2EBE0] border border-[#E3D8C8] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-[#231F1B]">
            Review your IDR budget & vendor breakdown
          </p>
          <p className="text-xs text-[#5C5247]">
            Track total vendor costs, remaining IDR balance, and cost-saving alternatives.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setScreen('budget')}
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#9E7835] hover:bg-[#836228] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <span>Next: Budget Planner</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
