import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Clock,
  Video,
  Phone,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  Search,
  Check,
  Send,
  User,
  Mail,
  Building,
  Globe,
  DollarSign,
  Briefcase,
  HelpCircle,
  FileText,
  ShieldCheck,
  Sparkles,
  ChevronRight
} from 'lucide-react';
import { Service, Project, FAQ, SiteSettings } from '../types';

// ============================================================
// 1. BOOK CONSULTATION PAGE
// ============================================================
interface BookConsultationProps {
  services: Service[];
  onNavigatePage: (route: string) => void;
  onOpenQuote?: (serviceName?: string) => void;
}

export const BookConsultationPage: React.FC<BookConsultationProps> = ({
  services,
  onNavigatePage
}) => {
  // Pre-generate the next 14 working days
  const generateDates = () => {
    const list: { dateStr: string; label: string; weekday: string }[] = [];
    let cur = new Date();
    while (list.length < 12) {
      cur.setDate(cur.getDate() + 1);
      const day = cur.getDay();
      if (day !== 0 && day !== 6) { // Monday-Friday
        const dateStr = cur.toISOString().slice(0, 10);
        const weekday = cur.toLocaleDateString('en-US', { weekday: 'short' });
        const label = cur.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        list.push({ dateStr, label, weekday });
      }
    }
    return list;
  };

  const [dateList] = useState(generateDates);
  const [selectedDate, setSelectedDate] = useState(dateList[0]?.dateStr || '');
  const [slots, setSlots] = useState<{ time: string; available: boolean; label: string }[]>([]);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [meetingFormat, setMeetingFormat] = useState<'meet' | 'zoom' | 'phone'>('meet');

  // Form fields
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/New_York',
    serviceInterest: 'Administrative Assistance',
    notes: ''
  });

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [bookingResult, setBookingResult] = useState<any | null>(null);

  // Fetch slots whenever selectedDate changes
  useEffect(() => {
    if (!selectedDate) return;
    setLoadingSlots(true);
    setSelectedSlot('');
    setErrorMessage(null);

    fetch(`/api/bookings/slots?date=${encodeURIComponent(selectedDate)}`)
      .then((res) => {
        if (!res.ok) throw new Error('Could not fetch available slots');
        return res.json();
      })
      .then((data) => {
        setSlots(data.slots || []);
        // Auto-select first available slot if present
        const firstAvail = (data.slots || []).find((s: any) => s.available);
        if (firstAvail) setSelectedSlot(firstAvail.time);
      })
      .catch((err) => {
        console.error(err);
        setErrorMessage('Failed to load slots for this date. Please try another day.');
      })
      .finally(() => setLoadingSlots(false));
  }, [selectedDate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !selectedSlot) {
      setErrorMessage('Please fill in your name, email, and choose a time slot.');
      return;
    }

    setSubmitting(true);
    setErrorMessage(null);

    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          company: formData.company,
          serviceInterest: formData.serviceInterest,
          preferredDate: selectedDate,
          timeSlot: selectedSlot,
          timezone: formData.timezone,
          meetingFormat,
          notes: formData.notes
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to complete booking.');
      }

      setBookingResult(data.booking || { id: 'BK-' + Date.now().toString(36) });
    } catch (err: any) {
      setErrorMessage(err.message || 'Booking submission failed. Please choose another slot.');
    } finally {
      setSubmitting(false);
    }
  };

  if (bookingResult) {
    return (
      <div className="min-h-[80vh] bg-slate-50 py-16 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
        <div className="max-w-xl w-full bg-white rounded-2xl border border-slate-200 shadow-xl p-8 sm:p-10 text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div className="space-y-2">
            <div className="text-xs font-bold uppercase tracking-wider text-emerald-600">Booking Confirmed</div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-950">Your Discovery Call is Scheduled!</h1>
            <p className="text-sm text-slate-600">
              We've sent a calendar invitation and confirmation to <strong className="text-slate-900">{formData.email}</strong>.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-left text-xs space-y-2 font-mono-tabular">
            <div className="flex justify-between">
              <span className="text-slate-500 font-sans">Date:</span>
              <span className="font-bold text-slate-900">{selectedDate}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 font-sans">Time Slot:</span>
              <span className="font-bold text-slate-900">{selectedSlot} ({formData.timezone})</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 font-sans">Channel:</span>
              <span className="font-bold text-slate-900 capitalize">{meetingFormat === 'meet' ? 'Google Meet (Video)' : meetingFormat === 'zoom' ? 'Zoom (Video)' : 'Direct Phone Call'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 font-sans">Consultation Topic:</span>
              <span className="font-bold text-slate-900">{formData.serviceInterest}</span>
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center">
            <button
              type="button"
              onClick={() => onNavigatePage('/')}
              className="px-6 py-3 rounded-lg bg-[#0066FF] hover:bg-blue-600 text-white font-semibold text-sm cursor-pointer transition-colors"
            >
              Return to Homepage
            </button>
            <button
              type="button"
              onClick={() => onNavigatePage('/services')}
              className="px-5 py-3 rounded-lg border border-slate-300 bg-white text-slate-700 font-semibold text-sm hover:bg-slate-50 cursor-pointer"
            >
              Explore Our Services
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-12 lg:py-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        {/* Back Link */}
        <button
          type="button"
          onClick={() => onNavigatePage('/')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 cursor-pointer transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>

        {/* Header */}
        <div className="space-y-3 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[#0066FF] text-xs font-semibold">
            <Calendar className="w-3.5 h-3.5" />
            <span>Zero-Commitment 30-Minute Discovery Call</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-950 tracking-tight">
            Book a Free 1-on-1 Consultation
          </h1>
          <p className="text-base text-slate-600 leading-relaxed">
            Speak directly with a VRDesk solutions director. We'll assess your operational bottlenecks, identify routine tasks to delegate, and match you with the right virtual talent tier.
          </p>
        </div>

        {errorMessage && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Date & Slot Selector */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 space-y-6 shadow-sm">
            <div className="space-y-2">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-[#0066FF]" /> 1. Select a Date
              </h2>
              <p className="text-xs text-slate-500">All available business days over the next two weeks.</p>
            </div>

            {/* Date Pills */}
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {dateList.map((d) => (
                <button
                  key={d.dateStr}
                  type="button"
                  onClick={() => setSelectedDate(d.dateStr)}
                  className={`p-3 rounded-xl border text-center transition-all cursor-pointer ${
                    selectedDate === d.dateStr
                      ? 'bg-[#0066FF] text-white border-[#0066FF] shadow-sm font-bold'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                  }`}
                >
                  <div className="text-[11px] uppercase tracking-wider opacity-80">{d.weekday}</div>
                  <div className="text-xs font-bold mt-0.5">{d.label}</div>
                </button>
              ))}
            </div>

            {/* Time Slot Grid */}
            <div className="space-y-3 pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between text-xs">
                <h3 className="font-bold text-slate-900 flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-[#0066FF]" /> 2. Choose Time Slot
                </h3>
                <span className="text-slate-500 font-mono-tabular">{formData.timezone}</span>
              </div>

              {loadingSlots ? (
                <div className="py-8 text-center text-xs text-slate-500 space-y-2">
                  <div className="w-6 h-6 border-2 border-[#0066FF] border-t-transparent rounded-full animate-spin mx-auto" />
                  <div>Loading live availability...</div>
                </div>
              ) : slots.length === 0 ? (
                <div className="py-6 text-center text-xs text-slate-500 bg-slate-50 rounded-xl">
                  No slots available on this date. Please pick another business day.
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {slots.map((s) => (
                    <button
                      key={s.time}
                      type="button"
                      disabled={!s.available}
                      onClick={() => setSelectedSlot(s.time)}
                      className={`py-2.5 px-3 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                        !s.available
                          ? 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed line-through'
                          : selectedSlot === s.time
                          ? 'bg-slate-900 text-white border-slate-900 shadow-sm'
                          : 'bg-white hover:bg-blue-50 hover:border-blue-300 text-slate-800 border-slate-200'
                      }`}
                    >
                      {s.label || s.time}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Meeting Format */}
            <div className="space-y-3 pt-4 border-t border-slate-100">
              <h3 className="text-xs font-bold text-slate-900">3. Preferred Video / Audio Channel</h3>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'meet', label: 'Google Meet', icon: Video },
                  { id: 'zoom', label: 'Zoom Video', icon: Video },
                  { id: 'phone', label: 'Phone Call', icon: Phone }
                ].map((ch) => {
                  const Icon = ch.icon;
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => setMeetingFormat(ch.id as any)}
                      className={`p-3 rounded-xl border text-center transition-all cursor-pointer flex flex-col items-center gap-1.5 ${
                        meetingFormat === ch.id
                          ? 'bg-blue-50 border-[#0066FF] text-[#0066FF] font-bold'
                          : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span className="text-xs">{ch.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Contact Details Form */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-8 space-y-5 shadow-sm">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-slate-900">4. Your Information</h2>
              <p className="text-xs text-slate-500">We'll send the calendar invite to this email.</p>
            </div>

            <div className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Full Name *</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sarah Johnson"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-[#0066FF]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Work Email *</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="email"
                    required
                    placeholder="sarah@yourcompany.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-[#0066FF]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Company</label>
                  <input
                    type="text"
                    placeholder="Company name"
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-[#0066FF]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">Phone</label>
                  <input
                    type="tel"
                    placeholder="+1 (555) 000-0000"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-[#0066FF]"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Primary Area of Interest</label>
                <select
                  value={formData.serviceInterest}
                  onChange={(e) => setFormData({ ...formData, serviceInterest: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-[#0066FF] bg-white text-slate-800"
                >
                  <option value="Administrative Assistance">Administrative Assistance</option>
                  <option value="Customer Support">Customer Support</option>
                  <option value="Digital Marketing">Digital Marketing</option>
                  <option value="Content & Creative">Content & Creative</option>
                  <option value="E-commerce Support">E-commerce Support</option>
                  <option value="CRM & Sales Support">CRM & Sales Support</option>
                  <option value="Bookkeeping Admin">Bookkeeping Admin</option>
                  <option value="AI-Assisted VA">AI-Assisted VA</option>
                  <option value="General Consultation">General Remote Team Strategy</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">What would you like to achieve? (Optional)</label>
                <textarea
                  rows={3}
                  placeholder="Tell us briefly about tasks you want offloaded or team challenges..."
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-[#0066FF]"
                />
              </div>

              <div className="p-3 rounded-lg bg-blue-50/60 border border-blue-100 flex items-start gap-2 text-[11px] text-slate-600">
                <ShieldCheck className="w-4 h-4 text-[#0066FF] shrink-0 mt-0.5" />
                <span>NDA protected · We respect your privacy and will never share your email with third parties.</span>
              </div>

              <button
                type="submit"
                disabled={submitting || !selectedSlot}
                className="w-full py-3 rounded-lg bg-[#0066FF] hover:bg-blue-600 text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-sm disabled:opacity-50"
              >
                {submitting ? (
                  <span>Reserving Slot...</span>
                ) : (
                  <>
                    <span>Confirm 30-Min Consultation</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

// ============================================================
// 2. REQUEST QUOTE PAGE
// ============================================================
interface RequestQuoteProps {
  services: Service[];
  onNavigatePage: (route: string) => void;
}

export const RequestQuotePage: React.FC<RequestQuoteProps> = ({
  services,
  onNavigatePage
}) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    timezone: 'EST (UTC-5)',
    hoursPerWeek: '10-20 hrs/week',
    engagementModel: 'Dedicated Virtual Assistant',
    targetStartDate: 'Within 2 weeks',
    budget: '$499 - $899 / month',
    message: ''
  });

  const [selectedServices, setSelectedServices] = useState<string[]>([
    'Administrative Assistance'
  ]);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const toggleService = (title: string) => {
    setSelectedServices((prev) =>
      prev.includes(title) ? prev.filter((s) => s !== title) : [...prev, title]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email) {
      setErrorMsg('Please enter your name and valid email address.');
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/quotes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          company: formData.company,
          service: selectedServices.join(', ') || 'Virtual Assistant Services',
          budget: formData.budget,
          hoursPerWeek: formData.hoursPerWeek,
          engagementModel: formData.engagementModel,
          targetStartDate: formData.targetStartDate,
          message: formData.message || `Request for ${selectedServices.join(', ')} (${formData.hoursPerWeek})`
        })
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to submit quote request.');
      }

      setSubmitted(true);
    } catch (err: any) {
      setErrorMsg(err.message || 'Submission error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-[80vh] bg-slate-50 py-16 px-4 flex items-center justify-center">
        <div className="max-w-xl w-full bg-white rounded-2xl border border-slate-200 p-8 sm:p-10 text-center space-y-6 shadow-xl">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-950">Quote Request Received!</h1>
            <p className="text-sm text-slate-600">
              Thank you, <strong>{formData.name}</strong>. Our staffing specialists will prepare a custom proposal and reach out to <strong>{formData.email}</strong> within 1 business day.
            </p>
          </div>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => onNavigatePage('/')}
              className="px-6 py-3 rounded-lg bg-[#0066FF] hover:bg-blue-600 text-white font-semibold text-sm cursor-pointer transition-colors"
            >
              Return to Homepage
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-12 lg:py-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <button
          type="button"
          onClick={() => onNavigatePage('/')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 cursor-pointer transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>

        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[#0066FF] text-xs font-semibold">
            <FileText className="w-3.5 h-3.5" />
            <span>Custom Virtual Assistant Proposal</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-950 tracking-tight">
            Request a Tailored Pricing & Staffing Quote
          </h1>
          <p className="text-base text-slate-600 leading-relaxed max-w-2xl">
            Whether you need a part-time administrative assistant, an e-commerce catalog manager, or a full dedicated team, tell us your needs and we'll craft an accurate plan.
          </p>
        </div>

        {errorMsg && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
            <span>{errorMsg}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-10 space-y-8 shadow-sm">
          {/* Services Checklist */}
          <div className="space-y-3">
            <label className="block text-sm font-bold text-slate-900">1. Which services do you need support with?</label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs">
              {[
                'Administrative Assistance',
                'Customer Support',
                'Digital Marketing',
                'Content & Creative',
                'E-commerce Support',
                'CRM & Sales Support',
                'Website & CMS',
                'Bookkeeping Admin',
                'Research & Data',
                'AI-Assisted VA'
              ].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => toggleService(s)}
                  className={`p-3 rounded-xl border text-left flex items-center justify-between cursor-pointer transition-all ${
                    selectedServices.includes(s)
                      ? 'bg-blue-50/80 border-[#0066FF] text-[#0066FF] font-semibold'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <span>{s}</span>
                  {selectedServices.includes(s) && <Check className="w-4 h-4 shrink-0" />}
                </button>
              ))}
            </div>
          </div>

          {/* Operational Hours & Engagement Model */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
            <div className="space-y-2">
              <label className="block font-bold text-slate-900">2. Expected Weekly Hours</label>
              <select
                value={formData.hoursPerWeek}
                onChange={(e) => setFormData({ ...formData, hoursPerWeek: e.target.value })}
                className="w-full px-3 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:border-[#0066FF] bg-white"
              >
                <option value="Up to 10 hrs/month (Starter Desk)">Up to 10 hrs/month (Starter Desk - $199)</option>
                <option value="Up to 30 hrs/month (Growth Desk)">Up to 30 hrs/month (Growth Desk - $499)</option>
                <option value="Up to 60 hrs/month (Business Desk)">Up to 60 hrs/month (Business Desk - $899)</option>
                <option value="20-30 hrs/week (Part-time Dedicated)">20-30 hrs/week (Part-time Dedicated)</option>
                <option value="40 hrs/week (Full-Time Dedicated Assistant)">40 hrs/week (Full-Time Dedicated Assistant)</option>
                <option value="Multiple Dedicated Assistants">Multiple Dedicated Assistants (Pod)</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="block font-bold text-slate-900">3. Target Start Date</label>
              <select
                value={formData.targetStartDate}
                onChange={(e) => setFormData({ ...formData, targetStartDate: e.target.value })}
                className="w-full px-3 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:border-[#0066FF] bg-white"
              >
                <option value="Immediately (Within 3 days)">Immediately (Within 3 business days)</option>
                <option value="Within 2 weeks">Within 2 weeks</option>
                <option value="Next month">Next month</option>
                <option value="Just exploring options">Just exploring options</option>
              </select>
            </div>
          </div>

          {/* Contact Details */}
          <div className="space-y-4 pt-4 border-t border-slate-100 text-xs">
            <label className="block text-sm font-bold text-slate-900">4. Contact & Business Details</label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Your Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Alex Rivera"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-[#0066FF]"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Work Email *</label>
                <input
                  type="email"
                  required
                  placeholder="alex@company.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-[#0066FF]"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Company / Organization</label>
                <input
                  type="text"
                  placeholder="Company name"
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-[#0066FF]"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Phone Number</label>
                <input
                  type="tel"
                  placeholder="+1 (555) 123-4567"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-[#0066FF]"
                />
              </div>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Scope Details & Requirements</label>
              <textarea
                rows={4}
                placeholder="Describe the routine tasks, software tools used (e.g. Shopify, HubSpot, Notion, Slack), and expected outcomes..."
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-[#0066FF]"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full sm:w-auto px-8 py-3.5 rounded-lg bg-[#0066FF] hover:bg-blue-600 text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-sm disabled:opacity-50"
          >
            {submitting ? (
              <span>Preparing Proposal...</span>
            ) : (
              <>
                <span>Submit Quote Request</span>
                <Send className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

// ============================================================
// 3. BECOME A VIRTUAL ASSISTANT PAGE
// ============================================================
interface BecomeVAPageProps {
  onNavigatePage: (route: string) => void;
}

export const BecomeVAPage: React.FC<BecomeVAPageProps> = ({ onNavigatePage }) => {
  const [formData, setFormData] = useState({
    applicantName: '',
    applicantEmail: '',
    phone: '',
    roleTitle: 'Executive Administrative Assistant',
    experience: '3-5 years',
    skills: 'Executive Calendar, Email Management, Travel Booking',
    languages: 'English (Fluent / Professional)',
    availability: 'Full-Time (40 hrs/week)',
    timezone: 'UTC+0 (GMT / London)',
    portfolioUrl: '',
    note: '',
    privacyConsent: true
  });

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.applicantName || !formData.applicantEmail) {
      setErrorMsg('Please enter your full name and valid email.');
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);

    try {
      const res = await fetch('/api/careers/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roleTitle: formData.roleTitle,
          department: 'Virtual Operations',
          applicantName: formData.applicantName,
          applicantEmail: formData.applicantEmail,
          phone: formData.phone,
          skills: formData.skills,
          experience: formData.experience,
          languages: formData.languages,
          availability: formData.availability,
          timezone: formData.timezone,
          portfolioUrl: formData.portfolioUrl,
          privacyConsent: formData.privacyConsent,
          note: formData.note
        })
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to submit application.');
      }

      setSubmitted(true);
    } catch (err: any) {
      setErrorMsg(err.message || 'Application submission error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-[80vh] bg-slate-50 py-16 px-4 flex items-center justify-center">
        <div className="max-w-xl w-full bg-white rounded-2xl border border-slate-200 p-8 sm:p-10 text-center space-y-6 shadow-xl">
          <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-950">Application Received!</h1>
            <p className="text-sm text-slate-600">
              Welcome to the talent pool, <strong>{formData.applicantName}</strong>. Our recruiting team reviews profiles within 48 business hours. Check your inbox at <strong>{formData.applicantEmail}</strong> for next steps.
            </p>
          </div>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => onNavigatePage('/')}
              className="px-6 py-3 rounded-lg bg-[#0066FF] hover:bg-blue-600 text-white font-semibold text-sm cursor-pointer transition-colors"
            >
              Return to Homepage
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-12 lg:py-20">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <button
          type="button"
          onClick={() => onNavigatePage('/')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 cursor-pointer transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>

        {/* Hero */}
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-200 text-[#0066FF] text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Join Our Global Virtual Assistant Network</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-950 tracking-tight">
            Work Remotely With High-Growth Global Clients
          </h1>
          <p className="text-base text-slate-600 leading-relaxed max-w-2xl">
            VRDesk matches skilled remote professionals with verified international founders, executives, and agencies. Enjoy reliable bi-weekly compensation, flexible scheduling, and ongoing career advancement.
          </p>
        </div>

        {/* 4-Step Recruitment Process */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { step: '01', title: 'Apply Online', desc: 'Share your background, skills, and portfolio.' },
            { step: '02', title: 'Skills Screening', desc: 'Short practical test in English and core tools.' },
            { step: '03', title: 'Live Interview', desc: '30-minute culture & technical competency video call.' },
            { step: '04', title: 'Client Match', desc: 'Get onboarded with consistent hours and verified pay.' }
          ].map((st) => (
            <div key={st.step} className="p-4 rounded-xl bg-white border border-slate-200/90 space-y-1 shadow-xs">
              <div className="text-xs font-mono-tabular font-bold text-[#0066FF]">Step {st.step}</div>
              <div className="text-xs font-bold text-slate-900">{st.title}</div>
              <p className="text-[11px] text-slate-500">{st.desc}</p>
            </div>
          ))}
        </div>

        {errorMsg && (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Application Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200/90 p-6 sm:p-10 space-y-6 shadow-sm text-xs">
          <h2 className="text-base font-bold text-slate-900">VA Candidate Application</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Full Legal Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Maria Santos"
                value={formData.applicantName}
                onChange={(e) => setFormData({ ...formData, applicantName: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-[#0066FF]"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Email Address *</label>
              <input
                type="email"
                required
                placeholder="maria.santos@email.com"
                value={formData.applicantEmail}
                onChange={(e) => setFormData({ ...formData, applicantEmail: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-[#0066FF]"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Phone / WhatsApp</label>
              <input
                type="tel"
                placeholder="+63 900 000 0000"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-[#0066FF]"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Your Timezone</label>
              <input
                type="text"
                placeholder="e.g. GMT+8 (Philippines) or UTC-5 (EST)"
                value={formData.timezone}
                onChange={(e) => setFormData({ ...formData, timezone: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-[#0066FF]"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Primary Specialization</label>
              <select
                value={formData.roleTitle}
                onChange={(e) => setFormData({ ...formData, roleTitle: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-[#0066FF] bg-white"
              >
                <option value="Executive Administrative Assistant">Executive Administrative Assistant</option>
                <option value="Customer Support Specialist">Customer Support Specialist (Zendesk / Gorgias)</option>
                <option value="E-Commerce & Amazon/Shopify VA">E-Commerce & Amazon/Shopify VA</option>
                <option value="Digital Marketing & Social Media VA">Digital Marketing & Social Media VA</option>
                <option value="Graphic Design & Video Editing VA">Graphic Design & Video Editing VA</option>
                <option value="Bookkeeper & Invoicing Admin">Bookkeeper & Invoicing Admin</option>
                <option value="Lead Generation & CRM Admin">Lead Generation & CRM Admin</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Years of Remote Experience</label>
              <select
                value={formData.experience}
                onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-[#0066FF] bg-white"
              >
                <option value="Under 1 year">Under 1 year</option>
                <option value="1-3 years">1–3 years</option>
                <option value="3-5 years">3–5 years</option>
                <option value="5+ years">5+ years</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">Availability</label>
              <select
                value={formData.availability}
                onChange={(e) => setFormData({ ...formData, availability: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-[#0066FF] bg-white"
              >
                <option value="Full-Time (40 hrs/week)">Full-Time (40 hrs/week)</option>
                <option value="Part-Time (20-30 hrs/week)">Part-Time (20–30 hrs/week)</option>
                <option value="Flexible (10-20 hrs/week)">Flexible (10–20 hrs/week)</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">Portfolio / LinkedIn / Upwork URL</label>
              <input
                type="url"
                placeholder="https://linkedin.com/in/username"
                value={formData.portfolioUrl}
                onChange={(e) => setFormData({ ...formData, portfolioUrl: e.target.value })}
                className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-[#0066FF]"
              />
            </div>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Key Software & Tools Mastered</label>
            <input
              type="text"
              placeholder="e.g. Google Workspace, Slack, Asana, Notion, Canva, Shopify, QuickBooks"
              value={formData.skills}
              onChange={(e) => setFormData({ ...formData, skills: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-[#0066FF]"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Brief Cover Letter / Introduction</label>
            <textarea
              rows={4}
              placeholder="Tell us about yourself, your communication style, and your experience working remotely..."
              value={formData.note}
              onChange={(e) => setFormData({ ...formData, note: e.target.value })}
              className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:border-[#0066FF]"
            />
          </div>

          <div className="flex items-center gap-2 pt-2">
            <input
              type="checkbox"
              id="privacy"
              checked={formData.privacyConsent}
              onChange={(e) => setFormData({ ...formData, privacyConsent: e.target.checked })}
              className="rounded text-[#0066FF] focus:ring-[#0066FF]"
            />
            <label htmlFor="privacy" className="text-slate-600">
              I agree to the privacy policy and consent to VRDesk processing my application for remote staffing opportunities.
            </label>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full sm:w-auto px-8 py-3.5 rounded-lg bg-[#0066FF] hover:bg-blue-600 text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer transition-colors shadow-sm disabled:opacity-50"
          >
            {submitting ? (
              <span>Submitting Application...</span>
            ) : (
              <>
                <span>Submit VA Application</span>
                <Send className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};

// ============================================================
// 4. SEARCH RESULTS PAGE
// ============================================================
interface SearchResultsPageProps {
  services: Service[];
  projects: Project[];
  faqs: FAQ[];
  onNavigatePage: (route: string) => void;
  onOpenQuote?: (serviceName?: string) => void;
}

export const SearchResultsPage: React.FC<SearchResultsPageProps> = ({
  services,
  projects,
  faqs,
  onNavigatePage,
  onOpenQuote
}) => {
  const [query, setQuery] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'services' | 'projects' | 'faqs'>('all');

  const cleanQuery = query.toLowerCase().trim();

  const matchedServices = services.filter(
    (s) =>
      !cleanQuery ||
      (s.title || s.name || '').toLowerCase().includes(cleanQuery) ||
      (s.shortDescription || s.description || '').toLowerCase().includes(cleanQuery)
  );

  const matchedProjects = projects.filter(
    (p) =>
      !cleanQuery ||
      p.title.toLowerCase().includes(cleanQuery) ||
      p.client.toLowerCase().includes(cleanQuery) ||
      p.description.toLowerCase().includes(cleanQuery) ||
      p.category.toLowerCase().includes(cleanQuery)
  );

  const matchedFaqs = faqs.filter(
    (f) =>
      !cleanQuery ||
      f.question.toLowerCase().includes(cleanQuery) ||
      f.answer.toLowerCase().includes(cleanQuery)
  );

  const totalResults =
    (filterType === 'all' || filterType === 'services' ? matchedServices.length : 0) +
    (filterType === 'all' || filterType === 'projects' ? matchedProjects.length : 0) +
    (filterType === 'all' || filterType === 'faqs' ? matchedFaqs.length : 0);

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-12 lg:py-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <button
          type="button"
          onClick={() => onNavigatePage('/')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-900 cursor-pointer transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>

        <div className="space-y-4">
          <h1 className="text-3xl font-bold text-slate-950 tracking-tight">Search Knowledge & Services</h1>
          
          {/* Search Input Bar */}
          <div className="relative">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-3.5" />
            <input
              type="text"
              autoFocus
              placeholder="Search services, case studies, administrative tasks, FAQs..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-12 pr-4 py-3.5 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-[#0066FF] shadow-xs"
            />
          </div>

          {/* Filter Pills */}
          <div className="flex gap-2 text-xs font-semibold">
            {[
              { id: 'all', label: `All Results (${totalResults})` },
              { id: 'services', label: `Services (${matchedServices.length})` },
              { id: 'projects', label: `Projects (${matchedProjects.length})` },
              { id: 'faqs', label: `FAQs (${matchedFaqs.length})` }
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterType(tab.id as any)}
                className={`px-3 py-1.5 rounded-lg border cursor-pointer transition-all ${
                  filterType === tab.id
                    ? 'bg-[#0066FF] text-white border-[#0066FF]'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Results Stream */}
        <div className="space-y-6">
          {/* Services Section */}
          {(filterType === 'all' || filterType === 'services') && matchedServices.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Services ({matchedServices.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {matchedServices.map((svc) => {
                  const sTitle = svc.title || svc.name || 'Service';
                  const sDesc = svc.shortDescription || svc.description || '';
                  return (
                    <div
                      key={svc.id}
                      className="p-5 rounded-xl bg-white border border-slate-200/90 space-y-2 hover:border-blue-300 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-slate-900">{sTitle}</span>
                        <span className="text-[11px] font-mono-tabular text-[#0066FF]">{svc.deliverables?.length || 4} Deliverables</span>
                      </div>
                      <p className="text-xs text-slate-600 line-clamp-2">{sDesc}</p>
                      <div className="pt-2 flex items-center justify-between text-xs">
                        <button
                          type="button"
                          onClick={() => onOpenQuote?.(sTitle)}
                          className="text-[#0066FF] font-semibold hover:underline inline-flex items-center gap-1 cursor-pointer"
                        >
                          Request Quote <ChevronRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Projects Section */}
          {(filterType === 'all' || filterType === 'projects') && matchedProjects.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Case Studies & Portfolio ({matchedProjects.length})
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {matchedProjects.map((p) => (
                  <div
                    key={p.id}
                    className="p-4 rounded-xl bg-white border border-slate-200/90 space-y-2 hover:border-blue-300 transition-colors"
                  >
                    <div className="text-[11px] text-slate-400 font-medium">{p.category}</div>
                    <div className="text-xs font-bold text-slate-900">{p.title}</div>
                    <p className="text-[11px] text-slate-600 line-clamp-2">{p.description}</p>
                    <div className="text-[11px] font-mono-tabular text-emerald-600 font-semibold">{p.outcomeMetrics}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* FAQs Section */}
          {(filterType === 'all' || filterType === 'faqs') && matchedFaqs.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Frequently Asked Questions ({matchedFaqs.length})
              </h2>
              <div className="space-y-2">
                {matchedFaqs.map((faq) => (
                  <div
                    key={faq.id}
                    className="p-4 rounded-xl bg-white border border-slate-200/90 space-y-1.5"
                  >
                    <div className="text-xs font-bold text-slate-900 flex items-center gap-2">
                      <HelpCircle className="w-3.5 h-3.5 text-[#0066FF] shrink-0" />
                      <span>{faq.question}</span>
                    </div>
                    <p className="text-xs text-slate-600 pl-5 leading-relaxed">{faq.answer}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {totalResults === 0 && (
            <div className="py-16 text-center bg-white rounded-2xl border border-slate-200 space-y-3">
              <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
                <Search className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-900">No matching results found</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Try searching for broader terms like "support", "calendar", "pricing", or "onboarding".
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// ============================================================
// 5. NOT FOUND (404) PAGE
// ============================================================
interface NotFoundPageProps {
  onNavigatePage: (route: string) => void;
}

export const NotFoundPage: React.FC<NotFoundPageProps> = ({ onNavigatePage }) => {
  return (
    <div className="min-h-[75vh] bg-[#F8FAFC] py-16 px-4 flex items-center justify-center">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="text-7xl font-extrabold text-[#0066FF] tracking-tight">404</div>
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-slate-950">Page Not Found</h1>
          <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
            The page you're looking for does not exist or may have been moved to another location.
          </p>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row gap-3 justify-center text-xs font-semibold">
          <button
            type="button"
            onClick={() => onNavigatePage('/')}
            className="px-5 py-3 rounded-lg bg-[#0066FF] hover:bg-blue-600 text-white cursor-pointer transition-colors"
          >
            Go to Homepage
          </button>
          <button
            type="button"
            onClick={() => onNavigatePage('/book-consultation')}
            className="px-5 py-3 rounded-lg border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 cursor-pointer"
          >
            Book Free Consultation
          </button>
        </div>
      </div>
    </div>
  );
};
