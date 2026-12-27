import React, { useEffect, useState } from 'react';
import {
  BadgeCheck,
  CheckCircle2,
  Clock,
  Download,
  Eye,
  LogIn,
  Megaphone,
  Phone,
  Printer,
  Save,
  ShieldCheck,
} from 'lucide-react';
import { useAkdtu } from '../context/AkdtuContext';
import { KERALA_DISTRICTS, SKILL_CATEGORIES, Technician } from '../types/akdtu';
import { formatDateShort, resolveTechnicianPhoto } from '../lib/storage';
import { AkdtuLogo } from '../components/AkdtuLogo';
import { TechnicianAvatar } from '../components/TechnicianAvatar';

function buildIdCardCanvas(tech: Technician): Promise<Blob | null> {
  return new Promise((resolve) => {
    const canvas = document.createElement('canvas');
    canvas.width = 880;
    canvas.height = 540;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      resolve(null);
      return;
    }

    // Background card
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Outer hairline border
    ctx.strokeStyle = '#D5E0DD';
    ctx.lineWidth = 4;
    ctx.strokeRect(2, 2, canvas.width - 4, canvas.height - 4);

    // Deep Malabar header
    ctx.fillStyle = '#093238';
    ctx.fillRect(0, 0, canvas.width, 138);

    // Signal amber horizontal accent line
    ctx.fillStyle = '#F59E0B';
    ctx.fillRect(0, 138, canvas.width, 6);

    // Header Text
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '700 34px Outfit, sans-serif';
    ctx.fillText('AKDTU', 44, 62);
    ctx.fillStyle = '#D7E6E4';
    ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('All Kerala Dish Trackers Trade Union', 44, 96);

    ctx.fillStyle = '#F59E0B';
    ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('OFFICIAL MEMBER ID', 836, 62);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = '600 20px "JetBrains Mono", monospace';
    ctx.fillText(tech.unionId, 836, 98);
    ctx.textAlign = 'left';

    const finishDraw = (img?: HTMLImageElement) => {
      // Photo frame
      const px = 44;
      const py = 186;
      const size = 196;
      ctx.save();
      ctx.beginPath();
      ctx.roundRect(px, py, size, size, 18);
      ctx.clip();
      if (img) {
        ctx.drawImage(img, px, py, size, size);
      } else {
        ctx.fillStyle = '#0B4F4A';
        ctx.fillRect(px, py, size, size);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '700 56px Outfit, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const initials = tech.name
          .split(/\s+/)
          .map((w) => w[0])
          .slice(0, 2)
          .join('')
          .toUpperCase();
        ctx.fillText(initials, px + size / 2, py + size / 2);
        ctx.textAlign = 'left';
        ctx.textBaseline = 'alphabetic';
      }
      ctx.restore();

      // Details
      const dx = 278;
      ctx.fillStyle = '#093238';
      ctx.font = '700 34px Outfit, sans-serif';
      ctx.fillText(tech.name, dx, 224);

      ctx.fillStyle = tech.verified ? '#059669' : '#B45309';
      ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(
        tech.verified ? '✓ Verified Member' : 'Verification Pending',
        dx,
        258
      );

      ctx.fillStyle = '#5C716E';
      ctx.font = '500 15px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('PRIMARY SKILL', dx, 304);
      ctx.fillStyle = '#102424';
      ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(tech.primarySkill.slice(0, 38), dx, 334);

      ctx.fillStyle = '#5C716E';
      ctx.font = '500 15px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('DISTRICT & TOWN', dx, 380);
      ctx.fillStyle = '#102424';
      ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`${tech.town}, ${tech.district} · ${tech.pincode}`, dx, 410);

      // Footer strip
      ctx.fillStyle = '#F0F5F4';
      ctx.fillRect(0, 464, canvas.width, 76);
      ctx.fillStyle = '#D5E0DD';
      ctx.fillRect(0, 464, canvas.width, 2);

      ctx.fillStyle = '#093238';
      ctx.font = '600 20px "JetBrains Mono", monospace';
      ctx.fillText(`Phone: ${tech.phone}`, 44, 510);

      ctx.fillStyle = '#4A615E';
      ctx.font = '500 17px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('akdtu.in · Verify via directory', 836, 510);

      canvas.toBlob((blob) => resolve(blob), 'image/png');
    };

    const photoUrl = resolveTechnicianPhoto(tech.photoKey);
    if (photoUrl) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => finishDraw(img);
      img.onerror = () => finishDraw();
      img.src = photoUrl;
    } else {
      finishDraw();
    }
  });
}

export function MemberPortalPage() {
  const {
    firebaseReady,
    user,
    demoMemberActive,
    setDemoMemberActive,
    memberProfile,
    notices,
    signInWithGoogle,
    toggleMemberAvailability,
    saveMemberProfile,
    notify,
  } = useAkdtu();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [district, setDistrict] = useState('Kannur');
  const [town, setTown] = useState('');
  const [pincode, setPincode] = useState('');
  const [serviceArea, setServiceArea] = useState('');
  const [primarySkill, setPrimarySkill] = useState('');
  const [experienceYears, setExperienceYears] = useState<number>(1);
  const [categories, setCategories] = useState<string[]>(['DTH']);
  const [unionId, setUnionId] = useState('AKDTU-PENDING');
  const [saving, setSaving] = useState(false);
  const [toggling, setToggling] = useState(false);

  const hasAccess = Boolean(user) || demoMemberActive;

  useEffect(() => {
    if (memberProfile) {
      setName(memberProfile.name || '');
      setPhone(memberProfile.phone || '');
      setWhatsapp(memberProfile.whatsapp || '');
      setDistrict(memberProfile.district || 'Kannur');
      setTown(memberProfile.town || '');
      setPincode(memberProfile.pincode || '');
      setServiceArea(memberProfile.serviceArea || '');
      setPrimarySkill(memberProfile.primarySkill || '');
      setExperienceYears(memberProfile.experienceYears || 0);
      setCategories(
        Array.isArray(memberProfile.categories) && memberProfile.categories.length > 0
          ? memberProfile.categories
          : ['DTH']
      );
      setUnionId(memberProfile.unionId || 'AKDTU-PENDING');
    } else if (user) {
      setName(user.displayName || '');
    }
  }, [memberProfile, user]);

  const toggleCategory = (key: string) => {
    setCategories((prev) => {
      if (prev.includes(key)) {
        return prev.length > 1 ? prev.filter((c) => c !== key) : prev;
      }
      return [...prev, key];
    });
  };

  const handleToggleAvailable = async () => {
    if (!memberProfile || toggling) return;
    setToggling(true);
    try {
      await toggleMemberAvailability(memberProfile, !memberProfile.available);
    } catch {
      notify('Could not update availability status. Check permissions.', 'error');
    } finally {
      setToggling(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim() || !town.trim() || !pincode.trim()) {
      notify('Please complete name, phone, town, and pincode.', 'error');
      return;
    }
    setSaving(true);
    try {
      await saveMemberProfile({
        id: memberProfile?.id,
        userId: memberProfile?.userId || user?.uid || 'demo-member-uid',
        unionId: unionId || 'AKDTU-PENDING',
        name,
        district,
        town,
        pincode,
        serviceArea,
        phone,
        whatsapp: whatsapp || phone,
        primarySkill: primarySkill || 'DTH Installation & Service',
        categories,
        available: memberProfile?.available ?? true,
        photoKey: memberProfile?.photoKey || '',
        experienceYears,
      });
    } catch {
      notify('Unable to save profile right now.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDownloadCard = async () => {
    if (!memberProfile) return;
    const blob = await buildIdCardCanvas(memberProfile);
    if (!blob) {
      notify('Could not render ID card image. Try Print / Save PDF.', 'error');
      return;
    }
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${memberProfile.unionId || 'AKDTU-ID'}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    notify('Digital Union ID downloaded.', 'success');
  };

  if (!hasAccess) {
    return (
      <div className="max-w-lg mx-auto px-4 sm:px-6 pt-12 sm:pt-16 pb-10">
        <div className="bg-white border border-[#D5E0DD] rounded-2xl p-6 sm:p-8 text-center">
          <div className="flex justify-center mb-5">
            <AkdtuLogo size={48} />
          </div>
          <h1 className="font-display text-2xl font-bold text-[#093238]">
            Member Portal
          </h1>
          <p className="text-sm text-[#4A615E] mt-2 leading-relaxed max-w-sm mx-auto">
            Sign in with your Google account to access your Digital Union ID Card,
            toggle live availability, update your service profile, and read official
            AKDTU notices.
          </p>

          {!firebaseReady && (
            <div className="mt-5 rounded-xl bg-[#FFFBEB] border border-[#F59E0B]/40 p-3.5 text-left text-xs text-[#78350F] leading-relaxed">
              Firebase Web App keys are not yet pasted in{' '}
              <span className="font-mono font-semibold">firebaseConfig.js</span>. You
              can explore the complete Member Portal immediately using Preview Demo.
            </div>
          )}

          <div className="mt-6 space-y-3">
            <button
              type="button"
              onClick={signInWithGoogle}
              className="w-full h-12 rounded-xl bg-[#0B4F4A] text-white text-sm font-semibold hover:bg-[#093238] transition-colors inline-flex items-center justify-center gap-2.5"
            >
              <LogIn className="w-4 h-4" />
              Sign in with Google
            </button>
            <button
              type="button"
              onClick={() => setDemoMemberActive(true)}
              className="w-full h-12 rounded-xl bg-[#F0F5F4] border border-[#D5E0DD] text-[#093238] text-sm font-semibold hover:bg-[#E2ECEA] transition-colors inline-flex items-center justify-center gap-2"
            >
              <Eye className="w-4 h-4" />
              Preview Demo
            </button>
          </div>
        </div>
      </div>
    );
  }

  const activeCardTech: Technician = memberProfile || {
    id: 'draft',
    userId: user?.uid || 'demo-member-uid',
    unionId: unionId || 'AKDTU-PENDING',
    name: name || user?.displayName || 'AKDTU Member',
    district,
    town: town || 'Town not set',
    pincode: pincode || '------',
    serviceArea,
    phone: phone || 'Not added',
    whatsapp: whatsapp || phone,
    primarySkill: primarySkill || 'Technical Services',
    categories,
    available: true,
    verified: false,
    photoKey: user?.photoURL || '',
    experienceYears,
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#0B4F4A] mb-1">
            {demoMemberActive ? 'Preview Demo Mode' : 'AKDTU Member Account'}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#093238]">
            Member Portal
          </h1>
        </div>
        {demoMemberActive && (
          <button
            type="button"
            onClick={() => setDemoMemberActive(false)}
            className="self-start sm:self-auto px-4 py-2 rounded-lg border border-[#D5E0DD] bg-white text-xs font-semibold text-[#093238] hover:bg-[#F0F5F4] transition-colors min-h-[40px]"
          >
            Exit Preview Demo
          </button>
        )}
      </div>

      {/* Top Row: Digital Union ID Card + Availability Control */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-5 space-y-4">
          {/* Printable / Downloadable Digital Union ID Card */}
          <div
            id="union-id-card-print"
            className="bg-white border border-[#D5E0DD] rounded-2xl overflow-hidden shadow-sm"
          >
            {/* Card Header */}
            <div className="bg-[#093238] text-white px-5 py-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <AkdtuLogo size={36} variant="light" />
                <div>
                  <div className="font-display font-bold text-base leading-tight">
                    AKDTU
                  </div>
                  <div className="text-[10px] text-[#C8DBD9] leading-tight mt-0.5">
                    All Kerala Dish Trackers Trade Union
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-[10px] font-semibold text-[#F59E0B] tracking-wider">
                  UNION ID
                </div>
                <div className="font-mono text-xs font-semibold tabular-nums mt-0.5">
                  {activeCardTech.unionId}
                </div>
              </div>
            </div>
            <div className="h-1 bg-[#F59E0B]" />

            {/* Card Body */}
            <div className="p-5 flex items-start gap-4">
              <TechnicianAvatar
                name={activeCardTech.name}
                photoKey={activeCardTech.photoKey}
                size="xl"
              />
              <div className="min-w-0 flex-1 space-y-1.5">
                <h2 className="font-display text-lg font-bold text-[#093238] leading-tight truncate">
                  {activeCardTech.name}
                </h2>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold">
                  {activeCardTech.verified ? (
                    <span className="inline-flex items-center gap-1 text-[#059669]">
                      <BadgeCheck className="w-4 h-4" />
                      Verified Member
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-[#B45309]">
                      <ShieldCheck className="w-4 h-4" />
                      Verification Pending
                    </span>
                  )}
                </div>
                <p className="text-xs font-medium text-[#27403D] pt-1 leading-snug">
                  {activeCardTech.primarySkill}
                </p>
                <p className="text-xs text-[#4A615E] tabular-nums">
                  {activeCardTech.district} · {activeCardTech.town}
                </p>
              </div>
            </div>

            {/* Card Footer */}
            <div className="bg-[#F0F5F4] border-t border-[#D5E0DD] px-5 py-3 flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-[#093238] tabular-nums">
                <Phone className="w-3.5 h-3.5 text-[#0B4F4A]" />
                {activeCardTech.phone}
              </span>
              <span className="text-[#4A615E] font-medium">akdtu.in</span>
            </div>
          </div>

          {/* ID Card Actions */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={handleDownloadCard}
              disabled={!memberProfile}
              className="h-11 rounded-xl bg-[#0B4F4A] text-white text-xs sm:text-sm font-semibold hover:bg-[#093238] transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              Download PNG
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="h-11 rounded-xl bg-white border border-[#D5E0DD] text-[#093238] text-xs sm:text-sm font-semibold hover:bg-[#F0F5F4] transition-colors inline-flex items-center justify-center gap-2"
            >
              <Printer className="w-4 h-4" />
              Print Card
            </button>
          </div>

          {/* Live Availability Switch */}
          <div className="bg-white border border-[#D5E0DD] rounded-2xl p-5 flex items-center justify-between gap-4">
            <div>
              <div className="text-xs font-medium text-[#4A615E]">
                Directory Duty Status
              </div>
              <div className="mt-1 flex items-center gap-2">
                {activeCardTech.available ? (
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#16A34A]">
                    <CheckCircle2 className="w-4 h-4" />
                    Available for calls
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#DC2626]">
                    <Clock className="w-4 h-4" />
                    Currently busy
                  </span>
                )}
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={activeCardTech.available}
              aria-label="Toggle availability status"
              disabled={!memberProfile || toggling}
              onClick={handleToggleAvailable}
              className={`relative inline-flex h-8 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B4F4A] focus-visible:ring-offset-2 disabled:opacity-50 ${
                activeCardTech.available ? 'bg-[#16A34A]' : 'bg-[#CBD5D3]'
              }`}
            >
              <span
                className={`pointer-events-none inline-block h-7 w-7 transform rounded-full bg-white shadow transition-transform ${
                  activeCardTech.available ? 'translate-x-6' : 'translate-x-0'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Profile Editor */}
        <div className="lg:col-span-7">
          <form
            onSubmit={handleSaveProfile}
            className="bg-white border border-[#D5E0DD] rounded-2xl p-5 sm:p-6 space-y-5"
          >
            <div className="border-b border-[#E8EFED] pb-4">
              <h2 className="font-display text-lg font-semibold text-[#093238]">
                Technician Profile Details
              </h2>
              <p className="text-xs text-[#4A615E] mt-1">
                Changes sync directly with your listing on the AKDTU directory
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="mp-name"
                  className="block text-xs font-semibold text-[#093238] mb-1.5"
                >
                  Full Name
                </label>
                <input
                  id="mp-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#D5E0DD] text-sm text-[#102424] focus:outline-none focus:border-[#0B4F4A] focus:ring-2 focus:ring-[#0B4F4A]/15"
                />
              </div>

              <div>
                <label
                  htmlFor="mp-union-id"
                  className="block text-xs font-semibold text-[#093238] mb-1.5"
                >
                  Union ID (Assigned by Admin)
                </label>
                <input
                  id="mp-union-id"
                  type="text"
                  readOnly
                  value={unionId}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#D5E0DD] bg-[#F4F7F6] text-sm font-mono tabular-nums text-[#4A615E]"
                />
              </div>

              <div>
                <label
                  htmlFor="mp-phone"
                  className="block text-xs font-semibold text-[#093238] mb-1.5"
                >
                  Phone Number
                </label>
                <input
                  id="mp-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#D5E0DD] text-sm font-mono tabular-nums text-[#102424] focus:outline-none focus:border-[#0B4F4A] focus:ring-2 focus:ring-[#0B4F4A]/15"
                />
              </div>

              <div>
                <label
                  htmlFor="mp-wa"
                  className="block text-xs font-semibold text-[#093238] mb-1.5"
                >
                  WhatsApp Number
                </label>
                <input
                  id="mp-wa"
                  type="tel"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="91XXXXXXXXXX"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#D5E0DD] text-sm font-mono tabular-nums text-[#102424] focus:outline-none focus:border-[#0B4F4A] focus:ring-2 focus:ring-[#0B4F4A]/15"
                />
              </div>

              <div>
                <label
                  htmlFor="mp-district"
                  className="block text-xs font-semibold text-[#093238] mb-1.5"
                >
                  District
                </label>
                <select
                  id="mp-district"
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#D5E0DD] bg-white text-sm text-[#102424] focus:outline-none focus:border-[#0B4F4A] focus:ring-2 focus:ring-[#0B4F4A]/15"
                >
                  {KERALA_DISTRICTS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="mp-town"
                  className="block text-xs font-semibold text-[#093238] mb-1.5"
                >
                  Town / Locality
                </label>
                <input
                  id="mp-town"
                  type="text"
                  required
                  value={town}
                  onChange={(e) => setTown(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#D5E0DD] text-sm text-[#102424] focus:outline-none focus:border-[#0B4F4A] focus:ring-2 focus:ring-[#0B4F4A]/15"
                />
              </div>

              <div>
                <label
                  htmlFor="mp-pin"
                  className="block text-xs font-semibold text-[#093238] mb-1.5"
                >
                  Pincode
                </label>
                <input
                  id="mp-pin"
                  type="text"
                  required
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#D5E0DD] text-sm font-mono tabular-nums text-[#102424] focus:outline-none focus:border-[#0B4F4A] focus:ring-2 focus:ring-[#0B4F4A]/15"
                />
              </div>

              <div>
                <label
                  htmlFor="mp-exp"
                  className="block text-xs font-semibold text-[#093238] mb-1.5"
                >
                  Experience (Years)
                </label>
                <input
                  id="mp-exp"
                  type="number"
                  min={0}
                  max={60}
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(Number(e.target.value))}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#D5E0DD] text-sm font-mono tabular-nums text-[#102424] focus:outline-none focus:border-[#0B4F4A] focus:ring-2 focus:ring-[#0B4F4A]/15"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="mp-skill"
                className="block text-xs font-semibold text-[#093238] mb-1.5"
              >
                Primary Skill
              </label>
              <input
                id="mp-skill"
                type="text"
                value={primarySkill}
                onChange={(e) => setPrimarySkill(e.target.value)}
                placeholder="e.g. DTH & Multi-Dish Signal Alignment"
                className="w-full h-11 px-3.5 rounded-xl border border-[#D5E0DD] text-sm text-[#102424] focus:outline-none focus:border-[#0B4F4A] focus:ring-2 focus:ring-[#0B4F4A]/15"
              />
            </div>

            <div>
              <label
                htmlFor="mp-areas"
                className="block text-xs font-semibold text-[#093238] mb-1.5"
              >
                Service Areas Covered
              </label>
              <input
                id="mp-areas"
                type="text"
                value={serviceArea}
                onChange={(e) => setServiceArea(e.target.value)}
                placeholder="Comma-separated nearby towns"
                className="w-full h-11 px-3.5 rounded-xl border border-[#D5E0DD] text-sm text-[#102424] focus:outline-none focus:border-[#0B4F4A] focus:ring-2 focus:ring-[#0B4F4A]/15"
              />
            </div>

            <div>
              <span className="block text-xs font-semibold text-[#093238] mb-2">
                Service Categories (Select all that apply)
              </span>
              <div className="flex flex-wrap gap-2">
                {SKILL_CATEGORIES.map((cat) => {
                  const selected = categories.includes(cat.key);
                  return (
                    <button
                      key={cat.key}
                      type="button"
                      onClick={() => toggleCategory(cat.key)}
                      aria-pressed={selected}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors min-h-[38px] ${
                        selected
                          ? 'bg-[#0B4F4A] text-white border-[#0B4F4A]'
                          : 'bg-white text-[#314A47] border-[#D5E0DD] hover:border-[#0B4F4A]/50'
                      }`}
                    >
                      {cat.shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-[#0B4F4A] text-white text-sm font-semibold hover:bg-[#093238] transition-colors min-h-[44px] disabled:opacity-60"
              >
                <Save className="w-4 h-4" />
                {saving ? 'Saving...' : 'Save Profile'}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Official Union Notices */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 className="font-display text-xl font-semibold text-[#093238]">
            Official Union Notices
          </h2>
          <span className="text-xs text-[#4A615E] tabular-nums">
            {notices.length} published
          </span>
        </div>

        {notices.length === 0 ? (
          <div className="bg-white border border-[#D5E0DD] rounded-2xl p-8 text-center text-sm text-[#4A615E]">
            No published union notices at this time.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {notices.map((notice) => {
              const important = notice.priority === 'IMPORTANT';
              return (
                <article
                  key={notice.id}
                  className={`rounded-2xl border p-5 flex flex-col gap-2.5 ${
                    important
                      ? 'bg-[#FFFBEB] border-[#F59E0B]/45'
                      : 'bg-white border-[#D5E0DD]'
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs">
                    <Megaphone
                      className={`w-3.5 h-3.5 shrink-0 ${
                        important ? 'text-[#B45309]' : 'text-[#0B4F4A]'
                      }`}
                    />
                    <span
                      className={`font-semibold ${
                        important ? 'text-[#B45309]' : 'text-[#0B4F4A]'
                      }`}
                    >
                      {important ? 'Important' : 'Notice'}
                    </span>
                    <span aria-hidden="true" className="text-[#9AB0AC]">
                      ·
                    </span>
                    <span className="text-[#4A615E] truncate">{notice.scope}</span>
                  </div>
                  <h3 className="font-display font-semibold text-base text-[#093238] leading-snug">
                    {notice.title}
                  </h3>
                  <p className="text-sm text-[#314A47] leading-relaxed flex-1">
                    {notice.body}
                  </p>
                  <div className="pt-2 text-xs text-[#5C716E] tabular-nums">
                    Published {formatDateShort(notice.createdAt)}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
