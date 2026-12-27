import { useMemo, useState } from 'react';
import {
  BadgeCheck,
  CalendarPlus,
  CheckCircle2,
  Clock,
  LogIn,
  MapPin,
  Megaphone,
  MessageCircle,
  Phone,
  RotateCcw,
  Search,
} from 'lucide-react';
import {
  AppRoute,
  KERALA_DISTRICTS,
  SERVICE_CATEGORIES,
  ServiceCategoryKey,
  Technician,
} from '../types/akdtu';
import { useAkdtu } from '../context/AkdtuContext';
import {
  HERO_BANNER_IMAGE,
  buildTelUrl,
  buildWhatsAppUrl,
  formatDateShort,
} from '../lib/storage';
import { TechnicianAvatar } from '../components/TechnicianAvatar';
import { BookingModal } from '../components/BookingModal';

interface DirectoryPageProps {
  onNavigate: (route: AppRoute) => void;
}

const CATEGORY_LABEL_MAP = SERVICE_CATEGORIES.reduce<Record<string, string>>(
  (acc, item) => {
    acc[item.key] = item.shortLabel;
    return acc;
  },
  {}
);

export function DirectoryPage({ onNavigate }: DirectoryPageProps) {
  const {
    publicTechnicians,
    notices,
    loadingDirectory,
    directoryRequiresSignIn,
    directoryError,
    signInWithGoogle,
  } = useAkdtu();

  const [selectedCategory, setSelectedCategory] = useState<ServiceCategoryKey>('ALL');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [availableOnly, setAvailableOnly] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);

  const availableCount = useMemo(
    () => publicTechnicians.filter((t) => t.available).length,
    [publicTechnicians]
  );

  const filteredTechnicians = useMemo(() => {
    const term = searchQuery.trim().toLowerCase();
    return publicTechnicians.filter((tech) => {
      if (selectedCategory !== 'ALL') {
        const cats = Array.isArray(tech.categories) ? tech.categories : [];
        if (!cats.includes(selectedCategory)) return false;
      }
      if (selectedDistrict !== 'ALL' && tech.district !== selectedDistrict) {
        return false;
      }
      if (availableOnly && !tech.available) {
        return false;
      }
      if (term) {
        const haystack = [
          tech.name,
          tech.unionId,
          tech.district,
          tech.town,
          tech.pincode,
          tech.serviceArea,
          tech.primarySkill,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(term)) return false;
      }
      return true;
    });
  }, [publicTechnicians, selectedCategory, selectedDistrict, availableOnly, searchQuery]);

  const districtsRepresented = useMemo(() => {
    return new Set(publicTechnicians.map((t) => t.district)).size;
  }, [publicTechnicians]);

  const latestNotice = notices[0] || null;
  const hasActiveFilters =
    selectedCategory !== 'ALL' ||
    selectedDistrict !== 'ALL' ||
    availableOnly ||
    searchQuery.trim().length > 0;

  const resetFilters = () => {
    setSelectedCategory('ALL');
    setSelectedDistrict('ALL');
    setSearchQuery('');
    setAvailableOnly(false);
  };

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Hero Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-5 sm:pt-7">
        <div className="relative overflow-hidden rounded-2xl bg-[#093238] border border-[#0B4F4A]/20 min-h-[260px] sm:min-h-[300px] flex items-end">
          <img
            src={HERO_BANNER_IMAGE}
            alt="Kerala satellite DTH technician aligning a dish overlooking backwaters"
            className="absolute inset-0 w-full h-full object-cover object-center"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-[#093238]/95 via-[#093238]/75 to-[#093238]/30 sm:bg-gradient-to-r sm:from-[#093238]/95 sm:via-[#093238]/78 sm:to-[#093238]/25"
          />

          <div className="relative z-10 w-full p-6 sm:p-10 lg:p-12 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <p className="text-xs sm:text-sm font-medium text-[#F59E0B] mb-2 tracking-wide">
                All Kerala Dish Trackers Trade Union
              </p>
              <h1
                className="font-display font-bold text-white text-2xl sm:text-4xl lg:text-[42px] leading-[1.12] tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                Verified Kerala technicians, ready to call directly
              </h1>
              <p className="mt-3 text-sm sm:text-base text-[#D7E6E4] leading-relaxed max-w-xl">
                Connect with union-verified specialists for DTH alignment, AirFiber
                setup, CCTV, TV electronics, and electrical works across all 14 districts.
              </p>

              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm text-white/90 tabular-nums">
                <span>
                  <strong className="font-semibold text-white">{availableCount}</strong>{' '}
                  available now
                </span>
                <span aria-hidden="true" className="text-white/40">
                  ·
                </span>
                <span>
                  <strong className="font-semibold text-white">
                    {publicTechnicians.length}
                  </strong>{' '}
                  verified members
                </span>
                <span aria-hidden="true" className="text-white/40">
                  ·
                </span>
                <span>
                  <strong className="font-semibold text-white">
                    {districtsRepresented}
                  </strong>{' '}
                  active districts
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <button
                type="button"
                onClick={() => setBookingOpen(true)}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#F59E0B] text-[#093238] text-sm font-bold hover:bg-[#fbbf24] transition-colors min-h-[46px] whitespace-nowrap"
              >
                <CalendarPlus className="w-4 h-4" />
                Book a Technician
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/member')}
                className="inline-flex items-center justify-center px-5 py-3 rounded-xl bg-white/10 text-white border border-white/25 text-sm font-medium hover:bg-white/20 transition-colors min-h-[46px] whitespace-nowrap backdrop-blur-sm"
              >
                Member Portal
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Category Chips & Search Filters */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
        {/* Scrollable Category Filter Buttons */}
        <div
          role="tablist"
          aria-label="Service categories"
          className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
        >
          {SERVICE_CATEGORIES.map((category) => {
            const active = selectedCategory === category.key;
            return (
              <button
                key={category.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(category.key)}
                className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap shrink-0 transition-colors min-h-[40px] border ${
                  active
                    ? 'bg-[#0B4F4A] text-white border-[#0B4F4A]'
                    : 'bg-white text-[#27403D] border-[#D5E0DD] hover:border-[#0B4F4A]/50 hover:text-[#0B4F4A]'
                }`}
              >
                {category.shortLabel}
              </button>
            );
          })}
        </div>

        {/* Search & District Bar */}
        <div className="bg-white border border-[#D5E0DD] rounded-2xl p-3 sm:p-4 flex flex-col lg:flex-row lg:items-center gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#5C716E] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search name, town, pincode, or Union ID..."
              aria-label="Search technicians"
              className="w-full h-11 pl-10 pr-4 rounded-xl border border-[#D5E0DD] bg-[#F4F7F6]/60 text-sm text-[#102424] placeholder:text-[#6A7F7C] focus:outline-none focus:bg-white focus:border-[#0B4F4A] focus:ring-2 focus:ring-[#0B4F4A]/15"
            />
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <select
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              aria-label="Filter by Kerala district"
              className="h-11 px-3.5 rounded-xl border border-[#D5E0DD] bg-white text-sm text-[#102424] sm:min-w-[200px] focus:outline-none focus:border-[#0B4F4A] focus:ring-2 focus:ring-[#0B4F4A]/15"
            >
              <option value="ALL">All 14 Districts</option>
              {KERALA_DISTRICTS.map((district) => (
                <option key={district} value={district}>
                  {district}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setAvailableOnly((prev) => !prev)}
              aria-pressed={availableOnly}
              className={`h-11 px-4 rounded-xl border text-sm font-medium inline-flex items-center justify-center gap-2 whitespace-nowrap transition-colors ${
                availableOnly
                  ? 'bg-[#ECFDF5] border-[#059669] text-[#065F46]'
                  : 'bg-white border-[#D5E0DD] text-[#27403D] hover:border-[#0B4F4A]/50'
              }`}
            >
              <CheckCircle2
                className={`w-4 h-4 ${
                  availableOnly ? 'text-[#059669]' : 'text-[#6A7F7C]'
                }`}
              />
              <span>Available</span>
            </button>
          </div>
        </div>

        {/* Result Header */}
        <div className="flex items-center justify-between gap-4 pt-1">
          <p className="text-sm text-[#4A615E] tabular-nums">
            Showing{' '}
            <span className="font-semibold text-[#093238]">
              {filteredTechnicians.length}
            </span>{' '}
            verified technician{filteredTechnicians.length === 1 ? '' : 's'}
            {selectedDistrict !== 'ALL' ? ` in ${selectedDistrict}` : ''}
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B4F4A] hover:text-[#093238]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset filters
            </button>
          )}
        </div>
      </section>

      {/* Technician Cards Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {loadingDirectory && publicTechnicians.length === 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white border border-[#D5E0DD] rounded-2xl p-5 space-y-4 animate-pulse"
              >
                <div className="flex gap-4">
                  <div className="w-16 h-16 rounded-xl bg-[#E2ECEA]" />
                  <div className="flex-1 space-y-2 py-1">
                    <div className="h-4 w-3/4 bg-[#E2ECEA] rounded" />
                    <div className="h-3 w-1/2 bg-[#E2ECEA] rounded" />
                  </div>
                </div>
                <div className="h-3 w-full bg-[#E2ECEA] rounded" />
                <div className="h-11 w-full bg-[#E2ECEA] rounded-xl" />
              </div>
            ))}
          </div>
        ) : directoryRequiresSignIn ? (
          <div className="bg-white border border-[#D5E0DD] rounded-2xl px-6 py-14 text-center">
            <h2 className="font-display text-lg font-semibold text-[#093238] mb-2">
              Sign in to view the live directory
            </h2>
            <p className="text-sm text-[#4A615E] max-w-md mx-auto mb-6">
              AKDTU&rsquo;s Firestore security rules protect member contact details.
              Sign in with Google to browse verified technicians and union notices
              across all 14 Kerala districts.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={signInWithGoogle}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#0B4F4A] text-white text-sm font-semibold hover:bg-[#093238] transition-colors min-h-[44px]"
              >
                <LogIn className="w-4 h-4" />
                Sign in with Google
              </button>
              <button
                type="button"
                onClick={() => setBookingOpen(true)}
                className="px-5 py-2.5 rounded-xl border border-[#D5E0DD] text-sm font-medium text-[#093238] hover:bg-[#F0F5F4] transition-colors min-h-[44px]"
              >
                Book a Technician
              </button>
            </div>
          </div>
        ) : directoryError ? (
          <div className="bg-[#FFFBEB] border border-[#F59E0B]/40 rounded-2xl px-6 py-12 text-center">
            <h2 className="font-display text-lg font-semibold text-[#093238] mb-2">
              Unable to load live directory
            </h2>
            <p className="text-sm text-[#78350F] max-w-md mx-auto mb-6">
              {directoryError}
            </p>
            <button
              type="button"
              onClick={() => setBookingOpen(true)}
              className="px-5 py-2.5 rounded-xl bg-[#0B4F4A] text-white text-sm font-semibold hover:bg-[#093238] transition-colors min-h-[44px]"
            >
              Book a Technician
            </button>
          </div>
        ) : filteredTechnicians.length === 0 ? (
          <div className="bg-white border border-[#D5E0DD] rounded-2xl px-6 py-14 text-center">
            {publicTechnicians.length === 0 ? (
              <>
                <h2 className="font-display text-lg font-semibold text-[#093238] mb-2">
                  No verified technicians registered yet
                </h2>
                <p className="text-sm text-[#4A615E] max-w-md mx-auto mb-6">
                  AKDTU member registrations have not opened yet. Once technicians are
                  registered and verified by the union admin, they will appear live
                  here for all 14 Kerala districts.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate('/member')}
                    className="px-5 py-2.5 rounded-xl border border-[#D5E0DD] text-sm font-medium text-[#093238] hover:bg-[#F0F5F4] transition-colors min-h-[44px]"
                  >
                    Member Portal
                  </button>
                  <button
                    type="button"
                    onClick={() => setBookingOpen(true)}
                    className="px-5 py-2.5 rounded-xl bg-[#0B4F4A] text-white text-sm font-semibold hover:bg-[#093238] transition-colors min-h-[44px]"
                  >
                    Book a Technician
                  </button>
                </div>
              </>
            ) : (
              <>
                <h2 className="font-display text-lg font-semibold text-[#093238] mb-2">
                  No technicians match your filters
                </h2>
                <p className="text-sm text-[#4A615E] max-w-md mx-auto mb-6">
                  Try clearing your search or selecting a nearby Kerala district. You
                  can also submit a booking request and AKDTU will assign a member.
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="px-5 py-2.5 rounded-xl border border-[#D5E0DD] text-sm font-medium text-[#093238] hover:bg-[#F0F5F4] transition-colors min-h-[44px]"
                  >
                    Show all technicians
                  </button>
                  <button
                    type="button"
                    onClick={() => setBookingOpen(true)}
                    className="px-5 py-2.5 rounded-xl bg-[#0B4F4A] text-white text-sm font-semibold hover:bg-[#093238] transition-colors min-h-[44px]"
                  >
                    Book a Technician
                  </button>
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredTechnicians.map((tech) => (
              <TechnicianCard key={tech.id} tech={tech} />
            ))}
          </div>
        )}
      </section>

      {/* Latest Official Notice Strip */}
      {latestNotice && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-2">
          <div
            className={`rounded-2xl border p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
              latestNotice.priority === 'IMPORTANT'
                ? 'bg-[#FFFBEB] border-[#F59E0B]/40'
                : 'bg-white border-[#D5E0DD]'
            }`}
          >
            <div className="flex items-start gap-3.5 max-w-3xl">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  latestNotice.priority === 'IMPORTANT'
                    ? 'bg-[#F59E0B]/20 text-[#B45309]'
                    : 'bg-[#E2ECEA] text-[#0B4F4A]'
                }`}
              >
                <Megaphone className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#4A615E] mb-1">
                  <span
                    className={`font-semibold ${
                      latestNotice.priority === 'IMPORTANT'
                        ? 'text-[#B45309]'
                        : 'text-[#0B4F4A]'
                    }`}
                  >
                    {latestNotice.priority === 'IMPORTANT'
                      ? 'Important Union Notice'
                      : 'Union Notice'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{latestNotice.scope}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {formatDateShort(latestNotice.createdAt)}
                  </span>
                </div>
                <h2 className="font-display text-base font-semibold text-[#093238]">
                  {latestNotice.title}
                </h2>
                <p className="text-sm text-[#3F5653] mt-1 line-clamp-2 leading-relaxed">
                  {latestNotice.body}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('/member')}
              className="px-4 py-2.5 rounded-xl border border-[#D5E0DD] bg-white text-xs sm:text-sm font-semibold text-[#093238] hover:border-[#0B4F4A] hover:text-[#0B4F4A] transition-colors whitespace-nowrap shrink-0 self-start sm:self-center min-h-[42px]"
            >
              View Notices
            </button>
          </div>
        </section>
      )}

      {/* Floating Book a Technician CTA */}
      <button
        type="button"
        onClick={() => setBookingOpen(true)}
        className="fixed bottom-20 right-4 md:bottom-6 md:right-6 z-30 inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#0B4F4A] text-white text-sm font-semibold shadow-lg shadow-[#093238]/25 hover:bg-[#093238] active:scale-[0.98] transition-all min-h-[48px]"
      >
        <CalendarPlus className="w-4 h-4 text-[#F59E0B]" />
        <span>Book a Technician</span>
      </button>

      <BookingModal
        open={bookingOpen}
        onClose={() => setBookingOpen(false)}
        defaultDistrict={selectedDistrict}
        defaultCategory={selectedCategory}
      />
    </div>
  );
}

function TechnicianCard({ tech }: { tech: Technician }) {
  const waMessage = `Hello ${tech.name}, I found your contact on the AKDTU Directory (${tech.unionId}). I need assistance with ${tech.primarySkill} in ${tech.town}, ${tech.district}.`;
  const skillLabels = (tech.categories || [])
    .map((key) => CATEGORY_LABEL_MAP[key] || key)
    .join(' · ');

  return (
    <article className="bg-white border border-[#D5E0DD] rounded-2xl p-5 flex flex-col h-full transition-colors hover:border-[#0B4F4A]/45">
      {/* Top Row: Photo + Identity + Live Availability */}
      <div className="flex items-start gap-3.5">
        <TechnicianAvatar name={tech.name} photoKey={tech.photoKey} size="lg" />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-display font-semibold text-base text-[#093238] leading-snug truncate">
              {tech.name}
            </h3>
            <span
              className={`inline-flex items-center gap-1 text-xs font-semibold whitespace-nowrap shrink-0 px-2 py-0.5 rounded-md ${
                tech.available
                  ? 'text-[#16A34A] bg-[#F0FDF4]'
                  : 'text-[#DC2626] bg-[#FEF2F2]'
              }`}
            >
              {tech.available ? (
                <CheckCircle2 className="w-3.5 h-3.5" />
              ) : (
                <Clock className="w-3.5 h-3.5" />
              )}
              {tech.available ? 'Available' : 'Busy'}
            </span>
          </div>

          <div className="mt-1 flex items-center gap-2 text-xs text-[#4A615E] flex-wrap">
            <span className="font-mono font-medium tabular-nums text-[#0B4F4A]">
              {tech.unionId}
            </span>
            {tech.verified && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-[#059669] font-medium">
                  <BadgeCheck className="w-3.5 h-3.5" />
                  Verified
                </span>
              </>
            )}
          </div>

          <p className="mt-1.5 text-xs font-medium text-[#27403D] truncate">
            {tech.primarySkill}
          </p>
        </div>
      </div>

      {/* Location & Service Meta */}
      <div className="mt-4 pt-3.5 border-t border-[#E8EFED] space-y-2 flex-1">
        <div className="flex items-start gap-2 text-xs text-[#314A47]">
          <MapPin className="w-3.5 h-3.5 text-[#5C716E] mt-0.5 shrink-0" />
          <div className="leading-relaxed">
            <span className="font-medium text-[#093238]">
              {tech.town}, {tech.district}
            </span>
            <span aria-hidden="true" className="mx-1.5 text-[#9AB0AC]">
              ·
            </span>
            <span className="font-mono tabular-nums text-[#4A615E]">
              {tech.pincode}
            </span>
            {tech.serviceArea && (
              <p className="text-[#5C716E] mt-0.5 line-clamp-1">
                Covers {tech.serviceArea}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 text-xs text-[#5C716E]">
          <span className="truncate font-medium text-[#3F5653]">
            {skillLabels || 'Technical Services'}
          </span>
          {tech.experienceYears > 0 && (
            <span className="whitespace-nowrap shrink-0 tabular-nums">
              {tech.experienceYears} yrs exp
            </span>
          )}
        </div>
      </div>

      {/* Direct Call & WhatsApp Actions */}
      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <a
          href={buildTelUrl(tech.phone)}
          className="inline-flex items-center justify-center gap-2 h-11 rounded-xl bg-[#0B4F4A] text-white text-sm font-semibold hover:bg-[#093238] transition-colors"
        >
          <Phone className="w-4 h-4" />
          <span>Call</span>
        </a>
        <a
          href={buildWhatsAppUrl(tech.whatsapp || tech.phone, waMessage)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 h-11 rounded-xl bg-[#ECFDF5] border border-[#059669]/30 text-[#047857] text-sm font-semibold hover:bg-[#D1FAE5] transition-colors"
        >
          <MessageCircle className="w-4 h-4" />
          <span>WhatsApp</span>
        </a>
      </div>
    </article>
  );
}
