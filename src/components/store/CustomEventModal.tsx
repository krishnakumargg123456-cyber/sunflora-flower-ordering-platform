import { useEffect, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CalendarHeart,
  CheckCircle2,
  Flower2,
  Loader2,
  Sparkles,
  X,
} from 'lucide-react';
import { APPROVED_LOGO_SRC, type CityConfig } from '../../data/storeData';
import { adminApi, type CustomOrderDto } from '../../lib/adminApi';

const MODAL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const EVENT_TYPES = [
  'Wedding & Mandap Florals',
  'Engagement & Roka',
  'Birthday Table Styling',
  'Anniversary Surprise',
  'Temple & Festive Decor',
  'Corporate Gifting',
  'Custom Bouquet',
];

const PALETTES = [
  { id: 'Blush & Ivory', swatch: 'from-[#F6D6DC] to-[#FAF5F0]' },
  { id: 'Velvet Ruby & Gold', swatch: 'from-[#7A1837] to-[#D8B294]' },
  { id: 'Golden Sunflower & Sage', swatch: 'from-[#E9B44C] to-[#7D9B76]' },
  { id: 'Lavender & Pearl', swatch: 'from-[#9E88C9] to-[#F3EFF9]' },
  { id: 'Sacred Lotus & Marigold', swatch: 'from-[#E58A9B] to-[#F4A236]' },
];

interface CustomEventModalProps {
  open: boolean;
  activeCity: CityConfig;
  defaultEventType?: string;
  onClose: () => void;
}

export function CustomEventModal({
  open,
  activeCity,
  defaultEventType = 'Wedding & Mandap Florals',
  onClose,
}: CustomEventModalProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [eventType, setEventType] = useState(defaultEventType);
  const [eventDate, setEventDate] = useState('');
  const [budget, setBudget] = useState('15000');
  const [palette, setPalette] = useState('Blush & Ivory');
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState<CustomOrderDto | null>(null);

  useEffect(() => {
    if (!open) return;
    setEventType(defaultEventType);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, defaultEventType, onClose]);

  const resetAndClose = () => {
    setError('');
    setSubmitted(null);
    onClose();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    if (name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 10) {
      setError('Please enter a valid 10-digit phone number.');
      return;
    }
    if (notes.trim().length < 4) {
      setError('Please share a few lines about your bouquet or event vision.');
      return;
    }

    setBusy(true);
    const res = await adminApi.submitCustomOrder({
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      eventType,
      eventDate: eventDate || 'Flexible',
      budget: Math.max(0, Number(budget) || 2500),
      palette,
      notes: notes.trim(),
    });
    setBusy(false);

    if (!res.ok || !res.data?.enquiry) {
      setError(res.error ?? 'Could not submit your enquiry right now. Please try again.');
      return;
    }
    setSubmitted(res.data.enquiry);
    setName('');
    setPhone('');
    setEmail('');
    setEventDate('');
    setNotes('');
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          role="dialog"
          aria-modal="true"
          aria-label="Custom Event & Wedding Floral Enquiry"
          className="fixed inset-0 z-[60] flex items-center justify-center bg-[#1A040B]/65 p-3 backdrop-blur-xs sm:p-5"
          onClick={resetAndClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.3, ease: MODAL_EASE }}
            onClick={(e) => e.stopPropagation()}
            className="grid max-h-[92vh] w-full max-w-4xl grid-cols-1 overflow-hidden rounded-3xl border border-[#C89D7C]/45 bg-[#FBF6F3] shadow-[0_38px_90px_-24px_rgba(18,3,8,0.72)] lg:grid-cols-12"
          >
            {/* Left Editorial Showcase Column */}
            <div className="relative hidden flex-col justify-between overflow-hidden bg-[#2A0612] p-8 text-white lg:col-span-5 lg:flex">
              <img
                src="/src/assets/images/velvet_rose_korean_1798126023498.jpg"
                alt="SUNFLORA bespoke floral arrangement"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-38"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#24050F]/82 via-[#3C0B1B]/72 to-[#1E040C]/94" />

              <div className="relative z-10">
                <img
                  src={APPROVED_LOGO_SRC}
                  alt="SUNFLORA"
                  className="h-7 w-auto rounded-md bg-white/95 px-2 py-1 object-contain"
                />
                <p className="mt-7 text-[10px] font-semibold tracking-[0.24em] text-[#E9CEB7] uppercase">
                  Bespoke Atelier · {activeCity.name}
                </p>
                <h2 className="font-editorial mt-2 text-[34px] leading-[1.08] text-white">
                  Flowers sculpted for your{' '}
                  <span className="italic text-[#F6D68B]">celebration.</span>
                </h2>
                <p className="mt-4 text-[13px] leading-[1.68] text-[#FBF6F3]/82">
                  From intimate roka domes and temple marigold garlands to grand wedding mandaps and corporate hampers — our florists share a custom quote within 4 studio hours.
                </p>
              </div>

              <div className="relative z-10 space-y-2.5 border-t border-white/15 pt-5 text-[11.5px] text-[#E9CEB7]">
                <div className="flex items-center gap-2.5">
                  <Flower2 className="h-4 w-4 shrink-0 text-[#F6D68B]" />
                  <span>Direct Braj growers &amp; morning-cut blooms</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CalendarHeart className="h-4 w-4 shrink-0 text-[#F6D68B]" />
                  <span>Custom palette mockups &amp; venue setup</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <Sparkles className="h-4 w-4 shrink-0 text-[#F6D68B]" />
                  <span>Live quote tracking inside Studio Admin</span>
                </div>
              </div>
            </div>

            {/* Right Enquiry Form */}
            <div className="flex max-h-[92vh] flex-col lg:col-span-7">
              <div className="flex items-start justify-between border-b border-[#E9DFD7] bg-white px-6 py-4 sm:px-7">
                <div>
                  <p className="text-[10px] font-semibold tracking-[0.2em] text-[#9E6B4F] uppercase">
                    Weddings, Events &amp; Custom Bouquets
                  </p>
                  <h3 className="font-editorial mt-0.5 text-[24px] text-[#2A1019]">
                    Request a bespoke quote
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={resetAndClose}
                  aria-label="Close Custom Event Enquiry"
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E9DFD7] bg-[#FBF6F3] text-[#450D20] transition-colors hover:bg-[#F6E9ED]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="atelier-scroll flex-1 overflow-y-auto px-6 py-5 sm:px-7">
                {submitted ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="space-y-4 py-8 text-center"
                  >
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#E6F4EC] text-[#22543D]">
                      <CheckCircle2 className="h-8 w-8 stroke-[1.6]" />
                    </div>
                    <h4 className="font-editorial text-[30px] text-[#2A1019]">
                      Enquiry received, <span className="italic text-[#8C1D40]">thank you.</span>
                    </h4>
                    <p className="mx-auto max-w-md text-[13.5px] leading-relaxed text-[#6B4350]">
                      Our {activeCity.name} studio has logged your <strong className="text-[#2A1019]">{submitted.eventType}</strong> brief under reference{' '}
                      <span className="rounded-md bg-[#F6E9ED] px-2 py-0.5 font-semibold tabular-nums text-[#6E1734]">
                        {submitted.id}
                      </span>
                      . We&apos;ll reach out shortly with seasonal stem options and your custom quotation.
                    </p>
                    <div className="mx-auto max-w-sm rounded-2xl border border-[#C89D7C]/35 bg-white p-4 text-left text-[12px] text-[#6B4350]">
                      <p>
                        <strong className="text-[#2A1019]">Palette:</strong> {submitted.palette}
                      </p>
                      <p className="mt-1">
                        <strong className="text-[#2A1019]">Est. Budget:</strong> ₹{submitted.budget.toLocaleString('en-IN')}
                      </p>
                      <p className="mt-1">
                        <strong className="text-[#2A1019]">Date:</strong> {submitted.eventDate}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={resetAndClose}
                      className="mt-2 inline-flex h-11 items-center gap-2 rounded-full bg-gradient-to-r from-[#2D0613] to-[#6E1734] px-8 text-[11px] font-semibold tracking-[0.14em] text-white uppercase shadow-md hover:brightness-110"
                    >
                      Back to Storefront
                    </button>
                  </motion.div>
                ) : (
                  <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4 text-[12.5px]">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label className="font-medium text-[#2A1019]">Full Name *</label>
                        <input
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="e.g. Ananya Sharma"
                          className="mt-1 h-10 w-full rounded-xl border border-[#E2D6CE] bg-white px-3.5 text-[#2A1019] focus:border-[#450D20] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="font-medium text-[#2A1019]">Phone / WhatsApp *</label>
                        <input
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="10-digit mobile number"
                          className="mt-1 h-10 w-full rounded-xl border border-[#E2D6CE] bg-white px-3.5 tabular-nums text-[#2A1019] focus:border-[#450D20] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="font-medium text-[#2A1019]">Email (for quote)</label>
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="mt-1 h-10 w-full rounded-xl border border-[#E2D6CE] bg-white px-3.5 text-[#2A1019] focus:border-[#450D20] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="font-medium text-[#2A1019]">Event / Occasion</label>
                        <select
                          value={eventType}
                          onChange={(e) => setEventType(e.target.value)}
                          className="mt-1 h-10 w-full rounded-xl border border-[#E2D6CE] bg-white px-3 text-[#2A1019] focus:border-[#450D20] focus:outline-none"
                        >
                          {EVENT_TYPES.map((ev) => (
                            <option key={ev} value={ev}>
                              {ev}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="font-medium text-[#2A1019]">Preferred Date</label>
                        <input
                          type="date"
                          value={eventDate}
                          onChange={(e) => setEventDate(e.target.value)}
                          className="mt-1 h-10 w-full rounded-xl border border-[#E2D6CE] bg-white px-3 text-[#2A1019] focus:border-[#450D20] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label className="font-medium text-[#2A1019]">Estimated Budget (₹)</label>
                        <input
                          type="number"
                          min={500}
                          step={500}
                          value={budget}
                          onChange={(e) => setBudget(e.target.value)}
                          placeholder="15000"
                          className="mt-1 h-10 w-full rounded-xl border border-[#E2D6CE] bg-white px-3.5 tabular-nums text-[#2A1019] focus:border-[#450D20] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="font-medium text-[#2A1019]">Preferred Colour Palette</label>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {PALETTES.map((p) => {
                          const active = palette === p.id;
                          return (
                            <button
                              key={p.id}
                              type="button"
                              onClick={() => setPalette(p.id)}
                              className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] font-medium transition-all ${
                                active
                                  ? 'border-[#450D20] bg-[#450D20] text-white shadow-xs'
                                  : 'border-[#E2D6CE] bg-white text-[#6B4350] hover:border-[#C89D7C]'
                              }`}
                            >
                              <span
                                className={`h-3 w-3 rounded-full bg-gradient-to-br ${p.swatch} ring-1 ring-black/10`}
                              />
                              <span>{p.id}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label className="font-medium text-[#2A1019]">Tell us about your floral vision *</label>
                      <textarea
                        rows={3}
                        required
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Number of guests/bouquets, venue in Mathura/Vrindavan, favourite stems (roses, lotus, peonies, marigold), or gift note..."
                        className="mt-1 w-full rounded-xl border border-[#E2D6CE] bg-white p-3 text-[#2A1019] focus:border-[#450D20] focus:outline-none"
                      />
                    </div>

                    {error && (
                      <p className="rounded-xl border border-[#8C1D40]/30 bg-[#FCE4EA] px-3.5 py-2 text-[12px] font-medium text-[#6E1734]">
                        {error}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E9DFD7] pt-3">
                      <span className="text-[11px] text-[#6B4350]">
                        Studio responds within 4 hours ({activeCity.supportHours}).
                      </span>
                      <button
                        type="submit"
                        disabled={busy}
                        className="inline-flex h-11 items-center gap-2 rounded-full bg-gradient-to-r from-[#2D0613] to-[#6E1734] px-7 text-[11.5px] font-semibold tracking-[0.14em] text-white uppercase shadow-md transition-all hover:-translate-y-0.5 hover:brightness-110 disabled:opacity-60"
                      >
                        {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5" />}
                        <span>{busy ? 'Sending Brief…' : 'Send Enquiry'}</span>
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
