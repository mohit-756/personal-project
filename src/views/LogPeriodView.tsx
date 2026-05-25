import { useState } from 'react';
import { motion } from 'motion/react';
import { GlassPanel } from '@/src/components/GlassPanel';
import { api, CycleSymptoms } from '@/src/api/client';
import { 
  CalendarDays, Droplets, X, Heart, Brain, Moon, 
  Smile, Sparkles, Coffee, ShieldAlert 
} from 'lucide-react';

interface LogPeriodViewProps {
  onDone: () => void;
}

const moodOptions = [
  'Calm', 'Happy', 'Focused', 'Energetic', 
  'Sensitive', 'Sad', 'Tired', 'Irritable', 
  'Anxious', 'Emotional Rollercoaster'
];

const dischargeOptions = [
  { value: 'dry', label: 'Dry (Non-fertile)' },
  { value: 'sticky', label: 'Sticky (Post-period)' },
  { value: 'creamy', label: 'Creamy (Approaching fertile)' },
  { value: 'watery', label: 'Watery (Highly fertile)' },
  { value: 'egg-white', label: 'Egg-white (Peak Ovulation fertile)' }
];

export function LogPeriodView({ onDone }: LogPeriodViewProps) {
  // Use correct local date timezone formatting out of the box
  const getLocalDateString = () => {
    const d = new Date();
    const offset = d.getTimezoneOffset();
    const localDate = new Date(d.getTime() - (offset * 60 * 1000));
    return localDate.toISOString().slice(0, 10);
  };

  const [startDate, setStartDate] = useState(getLocalDateString());
  const [endDate, setEndDate] = useState('');
  const [flow, setFlow] = useState<'light' | 'medium' | 'heavy'>('medium');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [showSymptoms, setShowSymptoms] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  // Extended symptoms specifically designed for female cycle wellness
  const [symptoms, setSymptoms] = useState<CycleSymptoms & {
    discharge?: string;
    tookMagnesium?: boolean;
    usedHeatWrap?: boolean;
    drankHerbalTea?: boolean;
  }>({
    cramps: 0,
    mood: '',
    energy: 0,
    headache: 0,
    bloating: false,
    breastTenderness: false,
    acne: false,
    cravings: false,
    sleepQuality: 0,
    discharge: '',
    tookMagnesium: false,
    usedHeatWrap: false,
    drankHerbalTea: false,
  });

  const handleSave = async () => {
    setErrorMsg('');
    setSaving(true);

    if (!startDate) {
      setErrorMsg('Please select a cycle start date.');
      setSaving(false);
      return;
    }

    try {
      // Validate that end date isn't before start date
      if (endDate && new Date(endDate) < new Date(startDate)) {
        setErrorMsg('End date cannot be earlier than start date.');
        setSaving(false);
        return;
      }

      const symptomData = {
        ...symptoms,
        // Save daily water/heat wrap/magnesium logs locally for self-care tracker
      };

      // Save self-care actions immediately to local storage for the dashboard tracker
      if (symptoms.usedHeatWrap) localStorage.setItem('_cycleflow_heat_wrap', 'true');
      if (symptoms.tookMagnesium) localStorage.setItem('_cycleflow_magnesium', 'true');
      if (symptoms.drankHerbalTea) localStorage.setItem('_cycleflow_herbal_tea', 'true');

      await api.addCycle({ 
        startDate, 
        flow, 
        endDate: endDate || undefined, 
        notes: notes || undefined, 
        symptoms: symptomData as CycleSymptoms 
      });
      
      onDone();
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to save cycle log. Please try again.');
      setSaving(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full max-w-xl mx-auto"
    >
      <div className="relative">
        <button 
          onClick={onDone} 
          className="absolute -top-2 -right-2 w-10 h-10 flex items-center justify-center rounded-full bg-surface-container hover:bg-surface-container-high transition-colors cursor-pointer z-10"
        >
          <X size={20} className="text-on-surface-variant" />
        </button>

        <GlassPanel className="p-6 md:p-8 border-t-4 border-t-primary/70 bg-white/95">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-12 h-12 rounded-2xl bg-primary-fixed flex items-center justify-center text-primary">
              <Droplets size={24} fill="currentColor" />
            </div>
            <div>
              <h2 className="font-display text-2xl text-on-surface font-bold">Log Your Flow & Symptoms</h2>
              <p className="text-sm text-on-surface-variant">Empathetic parameters for high-fidelity cycle insights.</p>
            </div>
          </div>

          {errorMsg && (
            <div className="mb-5 p-4 bg-error/10 border border-error/20 text-error text-xs rounded-xl flex items-center gap-2.5">
              <ShieldAlert size={16} className="shrink-0" />
              <span className="font-bold">{errorMsg}</span>
            </div>
          )}

          <div className="space-y-5 max-h-[60vh] overflow-y-auto pr-1 scrollbar-thin">
            {/* Dates Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="flex items-center gap-2 font-semibold text-on-surface text-sm mb-2">
                  <CalendarDays size={16} className="text-primary" /> Start Date
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={e => setStartDate(e.target.value)}
                  className="w-full bg-surface-container-low border-none rounded-xl py-3 px-4 soft-inset text-on-surface outline-hidden cursor-pointer text-sm"
                  required
                />
              </div>

              <div>
                <label className="flex items-center gap-2 font-semibold text-on-surface text-sm mb-2">
                  <CalendarDays size={16} className="text-primary" /> End Date <span className="text-on-surface-variant font-normal text-xs">(optional)</span>
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={e => setEndDate(e.target.value)}
                  className="w-full bg-surface-container-low border-none rounded-xl py-3 px-4 soft-inset text-on-surface outline-hidden cursor-pointer text-sm"
                />
              </div>
            </div>

            {/* Flow selector */}
            <div>
              <label className="flex items-center gap-2 font-semibold text-on-surface text-sm mb-2">
                <Droplets size={16} className="text-primary" /> Menstrual Flow Intensity
              </label>
              <div className="flex gap-2">
                {(['light', 'medium', 'heavy'] as const).map(f => (
                  <button
                    key={f}
                    onClick={() => setFlow(f)}
                    className={`flex-1 py-2.5 rounded-xl font-bold text-sm transition-all cursor-pointer capitalize ${
                      flow === f
                        ? 'bg-primary text-white shadow-md shadow-primary/20'
                        : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container'
                    }`}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            {/* Symptoms Accordion */}
            {showSymptoms && (
              <div className="space-y-4 p-4 bg-primary-container/10 border border-primary-container/20 rounded-2xl">
                {/* Cramps Slider */}
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-xs font-bold text-on-surface flex items-center gap-1.5"><Heart size={14} className="text-primary fill-primary" /> Cramp Severity</label>
                    <span className="text-xs font-black text-primary">{symptoms.cramps ? `${symptoms.cramps}/5` : 'None'}</span>
                  </div>
                  <div className="flex gap-1">
                    {[0, 1, 2, 3, 4, 5].map(n => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setSymptoms({ ...symptoms, cramps: n })}
                        className={`flex-1 py-1.5 rounded-lg text-xs font-black transition-all cursor-pointer ${
                          symptoms.cramps === n ? 'bg-primary text-white' : 'bg-surface-container-low text-on-surface-variant'
                        }`}
                      >
                        {n === 0 ? 'Off' : n}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Energy Slider */}
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-xs font-bold text-on-surface flex items-center gap-1.5"><Sparkles size={14} className="text-secondary" /> Energy Levels</label>
                    <span className="text-xs font-black text-secondary">{symptoms.energy ? `${symptoms.energy}/5` : 'Unrated'}</span>
                  </div>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map(n => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setSymptoms({ ...symptoms, energy: n })}
                        className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                          symptoms.energy === n ? 'bg-secondary text-white' : 'bg-surface-container-low text-on-surface-variant'
                        }`}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Vaginal Discharge consistency tracker */}
                <div>
                  <label className="text-xs font-bold text-on-surface mb-2 block flex items-center gap-1.5">
                    <Droplets size={14} className="text-tertiary" /> Cervical Mucus / Discharge
                  </label>
                  <select
                    value={symptoms.discharge}
                    onChange={e => setSymptoms({ ...symptoms, discharge: e.target.value })}
                    className="w-full bg-white border border-outline-variant/30 rounded-xl py-2 px-3 text-xs text-on-surface outline-hidden cursor-pointer"
                  >
                    <option value="">Choose consistency...</option>
                    {dischargeOptions.map(opt => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>

                {/* Mood chips */}
                <div>
                  <label className="text-xs font-bold text-on-surface mb-2 block flex items-center gap-1.5"><Smile size={14} className="text-tertiary" /> Predominant Mood State</label>
                  <div className="flex flex-wrap gap-1.5">
                    {moodOptions.map(m => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setSymptoms({ ...symptoms, mood: symptoms.mood === m ? '' : m })}
                        className={`px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                          symptoms.mood === m ? 'bg-tertiary text-white font-bold' : 'bg-white border border-outline-variant/20 text-on-surface-variant hover:bg-surface-container'
                        }`}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Standard physical symptoms checkboxes */}
                <div>
                  <label className="text-xs font-bold text-on-surface mb-2 block">Physical Indicators</label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { key: 'bloating', label: 'Bloating' },
                      { key: 'breastTenderness', label: 'Breast Tenderness' },
                      { key: 'acne', label: 'Acne Breakout' },
                      { key: 'cravings', label: 'Food Cravings' },
                    ].map(({ key, label }) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setSymptoms({ ...symptoms, [key]: !symptoms[key as keyof CycleSymptoms] })}
                        className={`p-2 rounded-xl text-xs font-semibold transition-all cursor-pointer border flex items-center justify-center gap-1.5 ${
                          symptoms[key as keyof CycleSymptoms]
                            ? 'bg-primary-fixed text-primary border-primary font-bold'
                            : 'bg-white text-on-surface-variant border-outline-variant/10 hover:border-primary/20'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Female Active Self-Care remedies logging */}
                <div>
                  <label className="text-xs font-bold text-on-surface mb-2 block flex items-center gap-1.5">
                    <Coffee size={14} className="text-primary" /> Active Self-Care Remedies Taken
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { key: 'tookMagnesium', label: 'Magnesium' },
                      { key: 'usedHeatWrap', label: 'Heat Wrap' },
                      { key: 'drankHerbalTea', label: 'Herbal Tea' },
                    ].map(({ key, label }) => (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setSymptoms({ ...symptoms, [key]: !symptoms[key as keyof typeof symptoms] })}
                        className={`py-2 px-1 rounded-xl text-[10px] font-bold tracking-tight transition-all cursor-pointer border ${
                          symptoms[key as keyof typeof symptoms]
                            ? 'bg-secondary-fixed text-secondary border-secondary font-black'
                            : 'bg-white text-on-surface-variant border-outline-variant/10 hover:border-secondary/20'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div>
              <label className="font-semibold text-on-surface text-sm mb-2 block">Personal Reflections / Notes</label>
              <textarea
                value={notes}
                onChange={e => setNotes(e.target.value)}
                placeholder="How are you taking care of yourself today?"
                rows={2}
                className="w-full bg-surface-container-low border-none rounded-xl py-3 px-4 soft-inset text-on-surface outline-hidden resize-none text-sm"
              />
            </div>

            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={onDone}
                className="flex-1 py-3.5 rounded-xl border border-outline-variant text-on-surface-variant font-bold text-sm hover:bg-surface-container transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={saving}
                className="flex-1 py-3.5 bg-primary text-white rounded-xl font-bold text-sm shadow-md shadow-primary/20 hover:brightness-110 transition-all cursor-pointer disabled:opacity-50"
              >
                {saving ? 'Saving...' : 'Save Log'}
              </button>
            </div>
          </div>
        </GlassPanel>
      </div>
    </motion.div>
  );
}