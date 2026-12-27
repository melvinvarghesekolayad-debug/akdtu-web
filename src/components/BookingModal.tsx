import React, { useState, useEffect } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { KERALA_DISTRICTS, SKILL_CATEGORIES } from '../types/akdtu';
import { useAkdtu } from '../context/AkdtuContext';

interface BookingModalProps {
  open: boolean;
  onClose: () => void;
  defaultDistrict?: string;
  defaultCategory?: string;
}

export function BookingModal({
  open,
  onClose,
  defaultDistrict = 'Kannur',
  defaultCategory = 'DTH',
}: BookingModalProps) {
  const { createServiceRequest, user, firebaseReady } = useAkdtu();
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [district, setDistrict] = useState(defaultDistrict);
  const [townLandmark, setTownLandmark] = useState('');
  const [serviceCategory, setServiceCategory] = useState(defaultCategory);
  const [issueDetails, setIssueDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedState, setSubmittedState] = useState<{
    done: boolean;
    savedLive: boolean;
  }>({ done: false, savedLive: false });

  useEffect(() => {
    if (open) {
      setError(null);
      setSubmittedState({ done: false, savedLive: false });
      if (defaultDistrict && defaultDistrict !== 'ALL') {
        setDistrict(defaultDistrict);
      }
      if (defaultCategory && defaultCategory !== 'ALL') {
        setServiceCategory(defaultCategory);
      }
      if (user?.displayName && !customerName) {
        setCustomerName(user.displayName);
      }
    }
  }, [open, defaultDistrict, defaultCategory, user, customerName]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (customerName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    const digits = phone.replace(/[^\d]/g, '');
    if (digits.length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (townLandmark.trim().length < 3) {
      setError('Please enter your town or nearest landmark.');
      return;
    }
    if (issueDetails.trim().length < 6) {
      setError('Please briefly describe the service or issue needed.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await createServiceRequest({
        customerName,
        phone,
        district,
        townLandmark,
        serviceCategory,
        issueDetails,
      });
      setSubmittedState({ done: true, savedLive: result.savedLive });
      setCustomerName('');
      setPhone('');
      setTownLandmark('');
      setIssueDetails('');
    } catch {
      setError('Unable to submit your request right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#093238]/55 backdrop-blur-[2px] p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-2xl border border-[#D5E0DD] max-h-[92vh] overflow-y-auto shadow-xl">
        {/* Mobile grab handle */}
        <div className="sm:hidden pt-3 pb-1 flex justify-center">
          <div className="w-10 h-1 rounded-full bg-[#D5E0DD]" />
        </div>

        <div className="px-6 py-4 sm:py-5 border-b border-[#D5E0DD] flex items-center justify-between gap-4">
          <div>
            <h2
              id="booking-modal-title"
              className="font-display text-lg font-semibold text-[#093238]"
            >
              Book a Technician
            </h2>
            <p className="text-xs text-[#4A615E] mt-0.5">
              Submit your request for direct AKDTU dispatch across Kerala
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close booking form"
            className="w-10 h-10 rounded-lg flex items-center justify-center text-[#4A615E] hover:bg-[#F0F5F4] hover:text-[#093238] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {submittedState.done ? (
          <div className="p-8 text-center">
            <div className="w-14 h-14 rounded-2xl bg-[#ECFDF5] text-[#059669] flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <h3 className="font-display text-xl font-semibold text-[#093238] mb-2">
              Service request received
            </h3>
            <p className="text-sm text-[#4A615E] leading-relaxed max-w-sm mx-auto mb-6">
              {submittedState.savedLive
                ? 'Your booking has been sent to the AKDTU service queue. A verified technician from your district will contact you shortly.'
                : 'Your booking has been saved in local preview mode. Once connected to Firebase and signed in, bookings sync live to the Admin Dashboard.'}
            </p>
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#0B4F4A] text-white text-sm font-semibold hover:bg-[#093238] transition-colors min-h-[44px]"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {(!firebaseReady || !user) && (
              <div className="rounded-xl bg-[#F0F5F4] border border-[#D5E0DD] px-4 py-3 text-xs text-[#314A47] leading-relaxed">
                {!firebaseReady
                  ? 'Preview mode: your booking will be saved locally in this browser until Firebase Web App keys are configured.'
                  : 'You are browsing as a guest. Your request will be saved locally here, or sign in via Google for live cloud tracking.'}
              </div>
            )}

            {error && (
              <div className="rounded-xl bg-[#FEF2F2] border border-[#FECACA] px-4 py-3 text-xs font-medium text-[#DC2626]">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="bk-name"
                  className="block text-xs font-semibold text-[#093238] mb-1.5"
                >
                  Customer Name
                </label>
                <input
                  id="bk-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="e.g. Meera Pillai"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#D5E0DD] bg-white text-sm text-[#102424] placeholder:text-[#7F9491] focus:outline-none focus:border-[#0B4F4A] focus:ring-2 focus:ring-[#0B4F4A]/15"
                />
              </div>

              <div>
                <label
                  htmlFor="bk-phone"
                  className="block text-xs font-semibold text-[#093238] mb-1.5"
                >
                  Mobile Number
                </label>
                <input
                  id="bk-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 9847000000"
                  className="w-full h-11 px-3.5 rounded-xl border border-[#D5E0DD] bg-white text-sm text-[#102424] font-mono tabular-nums placeholder:font-sans placeholder:text-[#7F9491] focus:outline-none focus:border-[#0B4F4A] focus:ring-2 focus:ring-[#0B4F4A]/15"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="bk-district"
                  className="block text-xs font-semibold text-[#093238] mb-1.5"
                >
                  District
                </label>
                <select
                  id="bk-district"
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
                  htmlFor="bk-category"
                  className="block text-xs font-semibold text-[#093238] mb-1.5"
                >
                  Service Needed
                </label>
                <select
                  id="bk-category"
                  value={serviceCategory}
                  onChange={(e) => setServiceCategory(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl border border-[#D5E0DD] bg-white text-sm text-[#102424] focus:outline-none focus:border-[#0B4F4A] focus:ring-2 focus:ring-[#0B4F4A]/15"
                >
                  {SKILL_CATEGORIES.map((cat) => (
                    <option key={cat.key} value={cat.key}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label
                htmlFor="bk-town"
                className="block text-xs font-semibold text-[#093238] mb-1.5"
              >
                Town / Landmark
              </label>
              <input
                id="bk-town"
                type="text"
                required
                value={townLandmark}
                onChange={(e) => setTownLandmark(e.target.value)}
                placeholder="e.g. Thalassery, Near Town Bus Stand"
                className="w-full h-11 px-3.5 rounded-xl border border-[#D5E0DD] bg-white text-sm text-[#102424] placeholder:text-[#7F9491] focus:outline-none focus:border-[#0B4F4A] focus:ring-2 focus:ring-[#0B4F4A]/15"
              />
            </div>

            <div>
              <label
                htmlFor="bk-issue"
                className="block text-xs font-semibold text-[#093238] mb-1.5"
              >
                Issue Details
              </label>
              <textarea
                id="bk-issue"
                rows={3}
                required
                value={issueDetails}
                onChange={(e) => setIssueDetails(e.target.value)}
                placeholder="Describe operator/device, signal issue, or installation need..."
                className="w-full p-3.5 rounded-xl border border-[#D5E0DD] bg-white text-sm text-[#102424] placeholder:text-[#7F9491] focus:outline-none focus:border-[#0B4F4A] focus:ring-2 focus:ring-[#0B4F4A]/15 resize-none"
              />
            </div>

            <div className="pt-2 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl border border-[#D5E0DD] text-sm font-medium text-[#093238] hover:bg-[#F0F5F4] transition-colors min-h-[44px]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2.5 rounded-xl bg-[#0B4F4A] text-white text-sm font-semibold hover:bg-[#093238] transition-colors min-h-[44px] disabled:opacity-60"
              >
                {submitting ? 'Submitting...' : 'Submit Booking'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
