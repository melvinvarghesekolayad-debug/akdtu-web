import React, { useMemo, useState } from 'react';
import {
  BadgeCheck,
  CheckCircle2,
  Eye,
  LogIn,
  Megaphone,
  MessageCircle,
  Pencil,
  Phone,
  Plus,
  RotateCcw,
  Shield,
  Trash2,
  X,
} from 'lucide-react';
import { useAkdtu } from '../context/AkdtuContext';
import {
  KERALA_DISTRICTS,
  NoticePriority,
  SKILL_CATEGORIES,
  Technician,
} from '../types/akdtu';
import { BOOTSTRAPPED_ADMIN_EMAIL } from '../lib/firebase';
import { buildTelUrl, buildWhatsAppUrl, formatDateShort } from '../lib/storage';
import { AkdtuLogo } from '../components/AkdtuLogo';
import { TechnicianAvatar } from '../components/TechnicianAvatar';

type AdminTab = 'members' | 'requests' | 'notices';

const EMPTY_TECH_FORM = {
  id: '',
  userId: '',
  unionId: '',
  name: '',
  district: 'Kannur',
  town: '',
  pincode: '',
  serviceArea: '',
  phone: '',
  whatsapp: '',
  primarySkill: 'DTH Installation & Service',
  categories: ['DTH'] as string[],
  available: true,
  verified: true,
  photoKey: '',
  experienceYears: 5,
};

export function AdminDashboardPage() {
  const {
    firebaseReady,
    user,
    isAdmin,
    demoAdminActive,
    setDemoAdminActive,
    allTechnicians,
    serviceRequests,
    notices,
    signInWithGoogle,
    adminSaveTechnician,
    adminToggleVerify,
    adminDeleteTechnician,
    adminUpdateRequestStatus,
    adminPublishNotice,
    adminDeleteNotice,
    resetDemoData,
    notify,
  } = useAkdtu();

  const [tab, setTab] = useState<AdminTab>('members');
  const [techModalOpen, setTechModalOpen] = useState(false);
  const [techForm, setTechForm] = useState(EMPTY_TECH_FORM);
  const [savingTech, setSavingTech] = useState(false);

  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeScope, setNoticeScope] = useState('Statewide');
  const [noticePriority, setNoticePriority] = useState<NoticePriority>('NORMAL');
  const [noticeBody, setNoticeBody] = useState('');
  const [publishingNotice, setPublishingNotice] = useState(false);

  const hasAccess = (Boolean(user) && isAdmin) || demoAdminActive;

  const pendingRequestsCount = useMemo(
    () => serviceRequests.filter((r) => r.status === 'PENDING').length,
    [serviceRequests]
  );

  const verifiedCount = useMemo(
    () => allTechnicians.filter((t) => t.verified).length,
    [allTechnicians]
  );

  if (!hasAccess) {
    return (
      <div className="max-w-lg mx-auto px-4 sm:px-6 pt-12 sm:pt-16 pb-10">
        <div className="bg-white border border-[#D5E0DD] rounded-2xl p-6 sm:p-8 text-center">
          <div className="flex justify-center mb-5">
            <AkdtuLogo size={48} />
          </div>
          <h1 className="font-display text-2xl font-bold text-[#093238]">
            Admin Dashboard
          </h1>
          <p className="text-sm text-[#4A615E] mt-2 leading-relaxed max-w-sm mx-auto">
            Restricted to verified AKDTU administrators (bootstrapped email:{' '}
            <span className="font-mono text-xs text-[#093238]">
              {BOOTSTRAPPED_ADMIN_EMAIL}
            </span>
            ).
          </p>

          {user && !isAdmin && (
            <div className="mt-5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] p-3.5 text-left text-xs text-[#B91C1C] leading-relaxed">
              Signed in as <span className="font-mono">{user.email}</span>, which does
              not have admin access. Switch to the authorized Google account or open
              Preview Demo below.
            </div>
          )}

          {!firebaseReady && (
            <div className="mt-5 rounded-xl bg-[#FFFBEB] border border-[#F59E0B]/40 p-3.5 text-left text-xs text-[#78350F] leading-relaxed">
              Firebase Web App keys are not configured yet in{' '}
              <span className="font-mono font-semibold">firebaseConfig.js</span>. Use
              Preview Demo to test member approvals, bookings, and notices.
            </div>
          )}

          <div className="mt-6 space-y-3">
            <button
              type="button"
              onClick={signInWithGoogle}
              className="w-full h-12 rounded-xl bg-[#0B4F4A] text-white text-sm font-semibold hover:bg-[#093238] transition-colors inline-flex items-center justify-center gap-2.5"
            >
              <LogIn className="w-4 h-4" />
              Sign in as Admin with Google
            </button>
            <button
              type="button"
              onClick={() => setDemoAdminActive(true)}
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

  const openAddTechModal = () => {
    setTechForm({
      ...EMPTY_TECH_FORM,
      unionId: `AKDTU-KNR-${Math.floor(2000 + Math.random() * 7999)}`,
    });
    setTechModalOpen(true);
  };

  const openEditTechModal = (tech: Technician) => {
    setTechForm({
      id: tech.id,
      userId: tech.userId,
      unionId: tech.unionId,
      name: tech.name,
      district: tech.district,
      town: tech.town,
      pincode: tech.pincode,
      serviceArea: tech.serviceArea || '',
      phone: tech.phone,
      whatsapp: tech.whatsapp || tech.phone,
      primarySkill: tech.primarySkill,
      categories: Array.isArray(tech.categories) ? tech.categories : ['DTH'],
      available: Boolean(tech.available),
      verified: Boolean(tech.verified),
      photoKey: tech.photoKey || '',
      experienceYears: tech.experienceYears || 0,
    });
    setTechModalOpen(true);
  };

  const toggleFormCategory = (key: string) => {
    setTechForm((prev) => {
      const exists = prev.categories.includes(key);
      if (exists) {
        return {
          ...prev,
          categories: prev.categories.length > 1 ? prev.categories.filter((c) => c !== key) : prev.categories,
        };
      }
      return { ...prev, categories: [...prev.categories, key] };
    });
  };

  const handleSaveTech = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!techForm.name.trim() || !techForm.unionId.trim() || !techForm.phone.trim()) {
      notify('Union ID, Name, and Phone are required.', 'error');
      return;
    }
    setSavingTech(true);
    try {
      await adminSaveTechnician({
        ...techForm,
        id: techForm.id || undefined,
      });
      setTechModalOpen(false);
    } catch {
      notify('Could not save member record.', 'error');
    } finally {
      setSavingTech(false);
    }
  };

  const handlePublishNotice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noticeTitle.trim() || !noticeBody.trim()) {
      notify('Please enter both a notice title and body.', 'error');
      return;
    }
    setPublishingNotice(true);
    try {
      await adminPublishNotice({
        title: noticeTitle,
        body: noticeBody,
        scope: noticeScope || 'Statewide',
        priority: noticePriority,
        published: true,
      });
      setNoticeTitle('');
      setNoticeBody('');
      setNoticeScope('Statewide');
      setNoticePriority('NORMAL');
    } catch {
      notify('Unable to publish notice.', 'error');
    } finally {
      setPublishingNotice(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0B4F4A] mb-1">
            <Shield className="w-3.5 h-3.5" />
            {demoAdminActive ? 'Admin Preview Demo' : 'AKDTU Administration'}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#093238]">
            Admin Dashboard
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          {demoAdminActive && (
            <>
              <button
                type="button"
                onClick={resetDemoData}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#D5E0DD] bg-white text-xs font-semibold text-[#093238] hover:bg-[#F0F5F4] transition-colors min-h-[40px]"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Clear Local Data
              </button>
              <button
                type="button"
                onClick={() => setDemoAdminActive(false)}
                className="px-3.5 py-2 rounded-lg border border-[#D5E0DD] bg-white text-xs font-semibold text-[#093238] hover:bg-[#F0F5F4] transition-colors min-h-[40px]"
              >
                Exit Demo
              </button>
            </>
          )}
          <button
            type="button"
            onClick={openAddTechModal}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B4F4A] text-white text-xs sm:text-sm font-semibold hover:bg-[#093238] transition-colors min-h-[40px]"
          >
            <Plus className="w-4 h-4" />
            Add Member
          </button>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-3 gap-3 sm:gap-5">
        <div className="bg-white border border-[#D5E0DD] rounded-2xl p-4 sm:p-5">
          <div className="text-xs font-medium text-[#4A615E]">Members</div>
          <div className="font-display font-bold text-2xl sm:text-3xl text-[#093238] mt-1 tabular-nums">
            {allTechnicians.length}
          </div>
          <div className="text-[11px] sm:text-xs text-[#059669] mt-1 tabular-nums">
            {verifiedCount} verified
          </div>
        </div>
        <div className="bg-white border border-[#D5E0DD] rounded-2xl p-4 sm:p-5">
          <div className="text-xs font-medium text-[#4A615E]">Pending Bookings</div>
          <div className="font-display font-bold text-2xl sm:text-3xl text-[#093238] mt-1 tabular-nums">
            {pendingRequestsCount}
          </div>
          <div className="text-[11px] sm:text-xs text-[#4A615E] mt-1 tabular-nums">
            {serviceRequests.length} total
          </div>
        </div>
        <div className="bg-white border border-[#D5E0DD] rounded-2xl p-4 sm:p-5">
          <div className="text-xs font-medium text-[#4A615E]">Notices</div>
          <div className="font-display font-bold text-2xl sm:text-3xl text-[#093238] mt-1 tabular-nums">
            {notices.length}
          </div>
          <div className="text-[11px] sm:text-xs text-[#4A615E] mt-1">
            Published
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 bg-[#E6EEEC] p-1 rounded-xl w-full sm:w-fit overflow-x-auto no-scrollbar">
        {[
          { key: 'members' as AdminTab, label: 'Manage Members' },
          {
            key: 'requests' as AdminTab,
            label: `Service Requests (${pendingRequestsCount})`,
          },
          { key: 'notices' as AdminTab, label: 'Manage Notices' },
        ].map((item) => {
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors min-h-[38px] ${
                active
                  ? 'bg-white text-[#093238] shadow-xs'
                  : 'text-[#4A615E] hover:text-[#093238]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Tab 1: Manage Members */}
      {tab === 'members' && (
        <section className="bg-white border border-[#D5E0DD] rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E8EFED] flex items-center justify-between gap-4">
            <h2 className="font-display text-base font-semibold text-[#093238]">
              Registered Technicians
            </h2>
            <span className="text-xs text-[#4A615E] tabular-nums">
              {allTechnicians.length} records
            </span>
          </div>

          {allTechnicians.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#4A615E]">
              No members added yet. Click &ldquo;Add Member&rdquo; to register the first technician.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[740px]">
                <thead>
                  <tr className="border-b border-[#E8EFED] bg-[#F8FBFA] text-xs font-semibold text-[#4A615E]">
                    <th className="px-5 py-3">Member</th>
                    <th className="px-4 py-3">Union ID</th>
                    <th className="px-4 py-3">Location</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Verification</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E8EFED] text-sm">
                  {allTechnicians.map((tech) => (
                    <tr key={tech.id} className="hover:bg-[#F8FBFA] transition-colors">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <TechnicianAvatar
                            name={tech.name}
                            photoKey={tech.photoKey}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <div className="font-semibold text-[#093238] truncate">
                              {tech.name}
                            </div>
                            <div className="text-xs text-[#5C716E] font-mono tabular-nums">
                              {tech.phone}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-xs font-medium text-[#0B4F4A] tabular-nums whitespace-nowrap">
                        {tech.unionId}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[#314A47] whitespace-nowrap">
                        {tech.town}, {tech.district}
                      </td>
                      <td className="px-4 py-3.5 text-xs font-semibold whitespace-nowrap">
                        <span
                          className={
                            tech.available ? 'text-[#16A34A]' : 'text-[#DC2626]'
                          }
                        >
                          {tech.available ? 'Available' : 'Busy'}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => adminToggleVerify(tech)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                            tech.verified
                              ? 'bg-[#ECFDF5] border-[#059669]/30 text-[#047857] hover:bg-[#D1FAE5]'
                              : 'bg-[#FFFBEB] border-[#F59E0B]/40 text-[#B45309] hover:bg-[#FEF3C7]'
                          }`}
                        >
                          <BadgeCheck className="w-3.5 h-3.5" />
                          {tech.verified ? 'Verified' : 'Approve'}
                        </button>
                      </td>
                      <td className="px-5 py-3.5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditTechModal(tech)}
                            aria-label={`Edit ${tech.name}`}
                            className="p-2 rounded-lg text-[#4A615E] hover:bg-[#E2ECEA] hover:text-[#093238] transition-colors"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => adminDeleteTechnician(tech.id)}
                            aria-label={`Remove ${tech.name}`}
                            className="p-2 rounded-lg text-[#4A615E] hover:bg-[#FEF2F2] hover:text-[#DC2626] transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Tab 2: Service Requests */}
      {tab === 'requests' && (
        <section className="space-y-4">
          {serviceRequests.length === 0 ? (
            <div className="bg-white border border-[#D5E0DD] rounded-2xl p-10 text-center text-sm text-[#4A615E]">
              No customer service requests yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {serviceRequests.map((req) => {
                const pending = req.status === 'PENDING';
                return (
                  <article
                    key={req.id}
                    className="bg-white border border-[#D5E0DD] rounded-2xl p-5 flex flex-col gap-3.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-display font-semibold text-base text-[#093238]">
                          {req.customerName}
                        </h3>
                        <p className="text-xs text-[#4A615E] mt-0.5 tabular-nums">
                          {req.serviceCategory} · {req.district} ·{' '}
                          {formatDateShort(req.createdAt)}
                        </p>
                      </div>
                      <span
                        className={`text-xs font-semibold px-2.5 py-1 rounded-md whitespace-nowrap ${
                          req.status === 'COMPLETED'
                            ? 'bg-[#F0FDF4] text-[#16A34A]'
                            : req.status === 'CANCELLED'
                            ? 'bg-[#FEF2F2] text-[#DC2626]'
                            : 'bg-[#FFFBEB] text-[#B45309]'
                        }`}
                      >
                        {req.status}
                      </span>
                    </div>

                    <div className="text-xs text-[#314A47] leading-relaxed space-y-1">
                      <p className="font-medium text-[#093238]">{req.townLandmark}</p>
                      <p>{req.issueDetails}</p>
                      <p className="font-mono text-[#0B4F4A] tabular-nums pt-0.5">
                        Phone: {req.phone}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1 mt-auto">
                      <a
                        href={buildTelUrl(req.phone)}
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 h-10 rounded-xl bg-[#0B4F4A] text-white text-xs font-semibold hover:bg-[#093238] transition-colors"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        Call
                      </a>
                      <a
                        href={buildWhatsAppUrl(
                          req.phone,
                          `Hello ${req.customerName}, this is AKDTU regarding your ${req.serviceCategory} service request in ${req.district}.`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 h-10 rounded-xl bg-[#ECFDF5] border border-[#059669]/30 text-[#047857] text-xs font-semibold hover:bg-[#D1FAE5] transition-colors"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        WhatsApp
                      </a>
                      {pending ? (
                        <button
                          type="button"
                          onClick={() => adminUpdateRequestStatus(req.id, 'COMPLETED')}
                          className="ml-auto inline-flex items-center justify-center gap-1.5 px-3.5 h-10 rounded-xl border border-[#16A34A]/40 bg-white text-[#16A34A] text-xs font-semibold hover:bg-[#F0FDF4] transition-colors"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Mark Completed
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => adminUpdateRequestStatus(req.id, 'PENDING')}
                          className="ml-auto inline-flex items-center justify-center px-3.5 h-10 rounded-xl border border-[#D5E0DD] bg-white text-[#4A615E] text-xs font-semibold hover:bg-[#F0F5F4] transition-colors"
                        >
                          Reopen
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Tab 3: Manage Notices */}
      {tab === 'notices' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handlePublishNotice}
            className="lg:col-span-5 bg-white border border-[#D5E0DD] rounded-2xl p-5 space-y-4"
          >
            <h2 className="font-display text-base font-semibold text-[#093238]">
              Publish Union Notice
            </h2>
            <div>
              <label
                htmlFor="nt-title"
                className="block text-xs font-semibold text-[#093238] mb-1.5"
              >
                Title
              </label>
              <input
                id="nt-title"
                type="text"
                required
                value={noticeTitle}
                onChange={(e) => setNoticeTitle(e.target.value)}
                placeholder="e.g. District Committee Meeting"
                className="w-full h-11 px-3.5 rounded-xl border border-[#D5E0DD] text-sm focus:outline-none focus:border-[#0B4F4A] focus:ring-2 focus:ring-[#0B4F4A]/15"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="nt-scope"
                  className="block text-xs font-semibold text-[#093238] mb-1.5"
                >
                  Scope
                </label>
                <input
                  id="nt-scope"
                  type="text"
                  value={noticeScope}
                  onChange={(e) => setNoticeScope(e.target.value)}
                  placeholder="Statewide"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#D5E0DD] text-sm focus:outline-none focus:border-[#0B4F4A] focus:ring-2 focus:ring-[#0B4F4A]/15"
                />
              </div>
              <div>
                <label
                  htmlFor="nt-priority"
                  className="block text-xs font-semibold text-[#093238] mb-1.5"
                >
                  Priority
                </label>
                <select
                  id="nt-priority"
                  value={noticePriority}
                  onChange={(e) =>
                    setNoticePriority(e.target.value as NoticePriority)
                  }
                  className="w-full h-11 px-3.5 rounded-xl border border-[#D5E0DD] bg-white text-sm focus:outline-none focus:border-[#0B4F4A] focus:ring-2 focus:ring-[#0B4F4A]/15"
                >
                  <option value="NORMAL">Normal</option>
                  <option value="IMPORTANT">Important</option>
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="nt-body"
                className="block text-xs font-semibold text-[#093238] mb-1.5"
              >
                Message Body
              </label>
              <textarea
                id="nt-body"
                rows={4}
                required
                value={noticeBody}
                onChange={(e) => setNoticeBody(e.target.value)}
                placeholder="Write the official announcement for members..."
                className="w-full p-3.5 rounded-xl border border-[#D5E0DD] text-sm resize-none focus:outline-none focus:border-[#0B4F4A] focus:ring-2 focus:ring-[#0B4F4A]/15"
              />
            </div>

            <button
              type="submit"
              disabled={publishingNotice}
              className="w-full h-11 rounded-xl bg-[#0B4F4A] text-white text-sm font-semibold hover:bg-[#093238] transition-colors inline-flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <Megaphone className="w-4 h-4" />
              {publishingNotice ? 'Publishing...' : 'Publish Notice'}
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {notices.length === 0 ? (
              <div className="bg-white border border-[#D5E0DD] rounded-2xl p-10 text-center text-sm text-[#4A615E]">
                No published notices yet.
              </div>
            ) : (
              notices.map((notice) => (
                <article
                  key={notice.id}
                  className={`rounded-2xl border p-5 flex items-start justify-between gap-4 ${
                    notice.priority === 'IMPORTANT'
                      ? 'bg-[#FFFBEB] border-[#F59E0B]/45'
                      : 'bg-white border-[#D5E0DD]'
                  }`}
                >
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#4A615E]">
                      <span
                        className={`font-semibold ${
                          notice.priority === 'IMPORTANT'
                            ? 'text-[#B45309]'
                            : 'text-[#0B4F4A]'
                        }`}
                      >
                        {notice.priority === 'IMPORTANT' ? 'Important' : 'Normal'}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{notice.scope}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {formatDateShort(notice.createdAt)}
                      </span>
                    </div>
                    <h3 className="font-display font-semibold text-base text-[#093238]">
                      {notice.title}
                    </h3>
                    <p className="text-sm text-[#314A47] leading-relaxed">
                      {notice.body}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => adminDeleteNotice(notice.id)}
                    aria-label={`Delete notice ${notice.title}`}
                    className="p-2 rounded-lg text-[#4A615E] hover:bg-[#FEF2F2] hover:text-[#DC2626] transition-colors shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </article>
              ))
            )}
          </div>
        </div>
      )}

      {/* Add / Edit Technician Modal */}
      {techModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#093238]/55 backdrop-blur-[2px] p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full sm:max-w-xl bg-white rounded-t-3xl sm:rounded-2xl border border-[#D5E0DD] max-h-[92vh] overflow-y-auto shadow-xl">
            <div className="px-6 py-4 border-b border-[#D5E0DD] flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-[#093238]">
                {techForm.id ? 'Edit Member' : 'Add New Member'}
              </h2>
              <button
                type="button"
                onClick={() => setTechModalOpen(false)}
                aria-label="Close modal"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-[#4A615E] hover:bg-[#F0F5F4]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveTech} className="p-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#093238] mb-1.5">
                    Union ID
                  </label>
                  <input
                    type="text"
                    required
                    value={techForm.unionId}
                    onChange={(e) =>
                      setTechForm((p) => ({ ...p, unionId: e.target.value }))
                    }
                    className="w-full h-11 px-3.5 rounded-xl border border-[#D5E0DD] font-mono text-sm focus:outline-none focus:border-[#0B4F4A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#093238] mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={techForm.name}
                    onChange={(e) =>
                      setTechForm((p) => ({ ...p, name: e.target.value }))
                    }
                    className="w-full h-11 px-3.5 rounded-xl border border-[#D5E0DD] text-sm focus:outline-none focus:border-[#0B4F4A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#093238] mb-1.5">
                    Phone
                  </label>
                  <input
                    type="tel"
                    required
                    value={techForm.phone}
                    onChange={(e) =>
                      setTechForm((p) => ({ ...p, phone: e.target.value }))
                    }
                    className="w-full h-11 px-3.5 rounded-xl border border-[#D5E0DD] font-mono text-sm focus:outline-none focus:border-[#0B4F4A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#093238] mb-1.5">
                    WhatsApp
                  </label>
                  <input
                    type="tel"
                    value={techForm.whatsapp}
                    onChange={(e) =>
                      setTechForm((p) => ({ ...p, whatsapp: e.target.value }))
                    }
                    placeholder="91XXXXXXXXXX"
                    className="w-full h-11 px-3.5 rounded-xl border border-[#D5E0DD] font-mono text-sm focus:outline-none focus:border-[#0B4F4A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#093238] mb-1.5">
                    District
                  </label>
                  <select
                    value={techForm.district}
                    onChange={(e) =>
                      setTechForm((p) => ({ ...p, district: e.target.value }))
                    }
                    className="w-full h-11 px-3.5 rounded-xl border border-[#D5E0DD] bg-white text-sm focus:outline-none focus:border-[#0B4F4A]"
                  >
                    {KERALA_DISTRICTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#093238] mb-1.5">
                    Town
                  </label>
                  <input
                    type="text"
                    required
                    value={techForm.town}
                    onChange={(e) =>
                      setTechForm((p) => ({ ...p, town: e.target.value }))
                    }
                    className="w-full h-11 px-3.5 rounded-xl border border-[#D5E0DD] text-sm focus:outline-none focus:border-[#0B4F4A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#093238] mb-1.5">
                    Pincode
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    value={techForm.pincode}
                    onChange={(e) =>
                      setTechForm((p) => ({ ...p, pincode: e.target.value }))
                    }
                    className="w-full h-11 px-3.5 rounded-xl border border-[#D5E0DD] font-mono text-sm focus:outline-none focus:border-[#0B4F4A]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#093238] mb-1.5">
                    Experience (Years)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={60}
                    value={techForm.experienceYears}
                    onChange={(e) =>
                      setTechForm((p) => ({
                        ...p,
                        experienceYears: Number(e.target.value),
                      }))
                    }
                    className="w-full h-11 px-3.5 rounded-xl border border-[#D5E0DD] font-mono text-sm focus:outline-none focus:border-[#0B4F4A]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#093238] mb-1.5">
                  Primary Skill
                </label>
                <input
                  type="text"
                  value={techForm.primarySkill}
                  onChange={(e) =>
                    setTechForm((p) => ({ ...p, primarySkill: e.target.value }))
                  }
                  className="w-full h-11 px-3.5 rounded-xl border border-[#D5E0DD] text-sm focus:outline-none focus:border-[#0B4F4A]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#093238] mb-1.5">
                  Service Areas
                </label>
                <input
                  type="text"
                  value={techForm.serviceArea}
                  onChange={(e) =>
                    setTechForm((p) => ({ ...p, serviceArea: e.target.value }))
                  }
                  className="w-full h-11 px-3.5 rounded-xl border border-[#D5E0DD] text-sm focus:outline-none focus:border-[#0B4F4A]"
                />
              </div>

              <div>
                <span className="block text-xs font-semibold text-[#093238] mb-2">
                  Categories
                </span>
                <div className="flex flex-wrap gap-2">
                  {SKILL_CATEGORIES.map((cat) => {
                    const selected = techForm.categories.includes(cat.key);
                    return (
                      <button
                        key={cat.key}
                        type="button"
                        onClick={() => toggleFormCategory(cat.key)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                          selected
                            ? 'bg-[#0B4F4A] text-white border-[#0B4F4A]'
                            : 'bg-white text-[#314A47] border-[#D5E0DD]'
                        }`}
                      >
                        {cat.shortLabel}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center gap-6 pt-1">
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#093238] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={techForm.verified}
                    onChange={(e) =>
                      setTechForm((p) => ({ ...p, verified: e.target.checked }))
                    }
                    className="w-4 h-4 accent-[#059669]"
                  />
                  Verified in directory
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#093238] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={techForm.available}
                    onChange={(e) =>
                      setTechForm((p) => ({ ...p, available: e.target.checked }))
                    }
                    className="w-4 h-4 accent-[#0B4F4A]"
                  />
                  Available now
                </label>
              </div>

              <div className="pt-2 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setTechModalOpen(false)}
                  className="px-5 py-2.5 rounded-xl border border-[#D5E0DD] text-sm font-medium text-[#093238] min-h-[44px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingTech}
                  className="px-6 py-2.5 rounded-xl bg-[#0B4F4A] text-white text-sm font-semibold hover:bg-[#093238] min-h-[44px] disabled:opacity-60"
                >
                  {savingTech ? 'Saving...' : 'Save Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
