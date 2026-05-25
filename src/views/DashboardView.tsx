import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GlassPanel } from '@/src/components/GlassPanel';
import { api, CycleData } from '@/src/api/client';
import { format, differenceInDays, addDays, parseISO, subDays } from 'date-fns';
import { 
  CalendarDays, Sparkles, Lightbulb, Bell, User, 
  Droplets, Heart, Activity, CheckCircle, Coffee, 
  Flame, Battery, MessageSquare, ChevronRight
} from 'lucide-react';

export function DashboardView() {
  const [cycles, setCycles] = useState<CycleData[]>([]);
  const [loading, setLoading] = useState(true);

  // Daily Self-Care States (stored locally for absolute static capability)
  const [waterGlasses, setWaterGlasses] = useState(() => {
    return parseInt(localStorage.getItem('_cycleflow_water') || '0', 10);
  });
  const [heatWrap, setHeatWrap] = useState(() => {
    return localStorage.getItem('_cycleflow_heat_wrap') === 'true';
  });
  const [magnesium, setMagnesium] = useState(() => {
    return localStorage.getItem('_cycleflow_magnesium') === 'true';
  });
  const [herbalTea, setHerbalTea] = useState(() => {
    return localStorage.getItem('_cycleflow_herbal_tea') === 'true';
  });

  useEffect(() => {
    api.getCycles()
      .then(data => { 
        setCycles(data); 
        setLoading(false); 
      })
      .catch(() => setLoading(false));
  }, []);

  // Save self-care items persistently
  useEffect(() => {
    localStorage.setItem('_cycleflow_water', String(waterGlasses));
  }, [waterGlasses]);

  useEffect(() => {
    localStorage.setItem('_cycleflow_heat_wrap', String(heatWrap));
  }, [heatWrap]);

  useEffect(() => {
    localStorage.setItem('_cycleflow_magnesium', String(magnesium));
  }, [magnesium]);

  useEffect(() => {
    localStorage.setItem('_cycleflow_herbal_tea', String(herbalTea));
  }, [herbalTea]);

  const sorted = [...cycles].sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());
  const last = sorted[0];
  const prev = sorted[1];

  let cycleLength = 28;
  let nextPeriod: Date | null = null;
  let daysUntil = 0;
  let phase = 'Tracking';
  let phaseMsg = 'Log your first period to get insights.';
  let cycleDay = 1;

  if (last && prev) {
    const diff = differenceInDays(parseISO(last.startDate), parseISO(prev.startDate));
    if (diff > 0 && diff < 60) cycleLength = diff;
  }
  
  if (last) {
    nextPeriod = addDays(parseISO(last.startDate), cycleLength);
    daysUntil = differenceInDays(nextPeriod, new Date());
    if (daysUntil < 0) daysUntil = 0;
    
    cycleDay = differenceInDays(new Date(), parseISO(last.startDate)) + 1;
    if (cycleDay < 1) cycleDay = 1;
    
    if (cycleDay <= cycleLength) {
      const phaseDay = cycleDay % cycleLength;
      if (phaseDay <= 5) { 
        phase = 'Menstrual'; 
        phaseMsg = 'Take it easy. Your body is in structural winter. Warmth and rest are key.'; 
      } else if (phaseDay <= 13) { 
        phase = 'Follicular'; 
        phaseMsg = 'Spring energy is rising. Estrogen levels are boosting mood, mental acuity, and focus.'; 
      } else if (phaseDay <= 16) { 
        phase = 'Ovulation'; 
        phaseMsg = 'Summer energy peak! Estrogen and testosterone are at their maximum. You are glowing.'; 
      } else { 
        phase = 'Luteal'; 
        phaseMsg = 'Autumn transition. Progesterone is rising, calling for nurturing, comfort, and cozy spaces.'; 
      }
    } else {
      phase = 'Late / Delayed';
      phaseMsg = 'Your cycle is slightly longer this month. This is typical under stress or environmental changes.';
    }
  }

  // Self-Care Prescription from Dr. Elena
  const getPrescription = () => {
    switch (phase) {
      case 'Menstrual':
        return {
          title: "Dr. Elena's Winter Prescription",
          tip: "Drink warm ginger water, wear a cozy heat wrap, and replace high-intensity workouts with gentle walks. Estrogen is low, so rest is highly productive today.",
          nutrient: "Iron & Vitamin C (lentils, spinach, citric fruits) to support blood replenishment."
        };
      case 'Follicular':
        return {
          title: "Dr. Elena's Spring Prescription",
          tip: "Estrogen is surging! Great time to tackle complex creative projects, schedule intense workouts, and say yes to social meetings. Your cellular energy is rising.",
          nutrient: "Cruciferous vegetables (broccoli, sprouts) to help your liver clear estrogen pathways."
        };
      case 'Ovulation':
        return {
          title: "Dr. Elena's Summer Prescription",
          tip: "You are at your peak strength, verbal fluency, and skin glow today. Ideal for presentations, public speaking, or heavy strength sessions.",
          nutrient: "Anti-inflammatory antioxidants (berries, green tea) to protect developing egg follicles."
        };
      case 'Luteal':
        return {
          title: "Dr. Elena's Autumn Prescription",
          tip: "Your metabolic rate is rising. Progesterone demands slow-burning fuel. Avoid excessive caffeine to keep premenstrual anxiety low. Choose pilates or cozy stretching.",
          nutrient: "Complex carbohydrates & Magnesium (sweet potatoes, oats, dark chocolate) to prevent serotonin crashes."
        };
      default:
        return {
          title: "Dr. Elena's Baseline Wellness",
          tip: "Log your cycle start dates to generate phase-specific self-care prescriptions. Keep drinking water and keeping stress levels low.",
          nutrient: "Stay hydrated and supplement smooth muscle health with dietary magnesium."
        };
    }
  };

  const prescription = getPrescription();

  // Progress calculations for circular progress bar
  const currentProgressPercent = last ? Math.min(100, (cycleDay / cycleLength) * 100) : 0;
  // Calculate SVG stroke offset. Circumference of r=42% (approx 132px radius) is ~829px
  const strokeDashoffsetValue = last ? 829 - (829 * currentProgressPercent) / 100 : 829;

  let username = 'there';
  try {
    const userData = localStorage.getItem('user');
    if (userData) username = JSON.parse(userData).username || 'there';
  } catch {}

  const reminderDays = (() => {
    try {
      return JSON.parse(localStorage.getItem('reminderDays') || '[]');
    } catch { return []; }
  })();

  // Render a lovely 7-day calendar forecast
  const renderForecast = () => {
    const days = [];
    const today = new Date();
    
    for (let i = 0; i < 7; i++) {
      const current = addDays(today, i);
      const isPeriodForecast = last 
        ? differenceInDays(current, parseISO(last.startDate)) % cycleLength < 5
        : false;
      const isOvulationForecast = last
        ? differenceInDays(current, parseISO(last.startDate)) % cycleLength === 14
        : false;

      days.push({
        date: current,
        isToday: i === 0,
        isPeriod: isPeriodForecast,
        isOvulation: isOvulationForecast
      });
    }

    return (
      <div className="grid grid-cols-7 gap-2">
        {days.map((d, index) => (
          <div 
            key={index} 
            className={`p-3 rounded-2xl flex flex-col items-center justify-center text-center border transition-all ${
              d.isToday 
                ? 'bg-primary text-white border-primary shadow-lg shadow-primary/20' 
                : d.isPeriod
                ? 'bg-primary-container/20 border-primary-container text-primary font-bold'
                : d.isOvulation
                ? 'bg-secondary-container/20 border-secondary-container text-secondary font-bold'
                : 'bg-white/60 border-white/40 text-on-surface-variant'
            }`}
          >
            <span className="text-[10px] uppercase opacity-75 font-semibold">{format(d.date, 'eee')}</span>
            <span className="font-display text-lg mt-1 font-bold">{format(d.date, 'd')}</span>
            {d.isPeriod && <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5" />}
            {d.isOvulation && <div className="w-1.5 h-1.5 rounded-full bg-secondary mt-1.5" />}
          </div>
        ))}
      </div>
    );
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64 text-on-surface-variant">Loading...</div>;
  }

  // Calculate self-care completion percentage
  const selfCareScore = 
    (waterGlasses >= 8 ? 25 : (waterGlasses / 8) * 25) + 
    (heatWrap ? 25 : 0) + 
    (magnesium ? 25 : 0) + 
    (herbalTea ? 25 : 0);

  return (
    <div className="flex-1 w-full max-w-7xl mx-auto space-y-12 pb-20">
      {/* Header */}
      <header className="flex justify-between items-center h-20">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <h2 className="font-display text-3xl text-primary font-black">
            Good morning, {username}
          </h2>
          <p className="text-xs text-on-surface-variant mt-1 font-semibold opacity-70">Empathetic feminine tracking dashboard</p>
        </motion.div>
        <div className="flex items-center gap-4">
          {reminderDays.length > 0 && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-tertiary-container/30 rounded-full border border-tertiary-container/40">
              <Bell size={16} className="text-tertiary" />
              <span className="text-xs font-bold text-tertiary">{reminderDays.join(', ')} day{reminderDays.length > 1 ? 's' : ''} reminder</span>
            </div>
          )}
        </div>
      </header>

      {/* Hero Period Dial Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Cycle Ring */}
        <div className="lg:col-span-6 flex flex-col items-center justify-center py-4 relative">
          <div className="relative w-80 h-80 md:w-[420px] md:h-[420px] flex items-center justify-center">
            {/* Phase segments ring */}
            <svg className="absolute inset-0 transform -rotate-90 w-full h-full">
              {/* Outer dial track */}
              <circle cx="50%" cy="50%" r="42%" fill="transparent" stroke="currentColor" strokeWidth="20" className="text-surface-container-high" />
              {/* Dynamic needle progress line */}
              <motion.circle
                initial={{ strokeDashoffset: 829 }}
                animate={{ strokeDashoffset: strokeDashoffsetValue }}
                transition={{ duration: 1.5, ease: "easeOut" }}
                className="text-primary"
                cx="50%" cy="50%" r="42%" fill="transparent" stroke="currentColor" strokeDasharray="829" strokeLinecap="round" strokeWidth="20"
              />
            </svg>
            
            {/* Center Ring Panel */}
            <GlassPanel className="w-64 h-64 md:w-80 md:h-80 rounded-full flex flex-col items-center justify-center text-center p-8 z-10 shadow-2xl bg-white/50 border-white/60">
              <span className="text-primary font-bold tracking-widest text-xs uppercase mb-2 flex items-center gap-1">
                <Heart size={12} className="fill-primary" /> Current Phase
              </span>
              <h3 className="font-display text-4xl md:text-5xl text-on-surface mb-2 font-black">
                {last ? `Day ${cycleDay}` : '--'}
              </h3>
              <div className="bg-primary-container/20 border border-primary-container px-5 py-1.5 rounded-full text-primary font-bold text-xs mb-3">
                {phase} Phase
              </div>
              <p className="text-on-surface-variant text-xs max-w-[210px] leading-relaxed italic font-medium">
                "{phaseMsg}"
              </p>
            </GlassPanel>

            {/* Glowing Average Cycle Badge */}
            {last && (
              <GlassPanel initial={{ scale: 0, x: 50 }} animate={{ scale: 1, x: 0 }} transition={{ delay: 0.8 }} className="absolute top-4 right-8 p-4 py-3 rounded-2xl flex items-center gap-3 z-20 border-white/60 bg-white/70 shadow-lg">
                <div className="w-9 h-9 rounded-xl bg-secondary/15 flex items-center justify-center text-secondary">
                  <Sparkles size={18} className="fill-secondary/35" />
                </div>
                <div>
                  <p className="text-[9px] uppercase tracking-wider font-black text-on-surface-variant opacity-60">Avg Cycle</p>
                  <p className="text-xs font-black text-secondary">{cycleLength} days</p>
                </div>
              </GlassPanel>
            )}
          </div>
        </div>

        {/* Prescription & Forecast strip */}
        <div className="lg:col-span-6 space-y-6">
          {/* Dr. Elena Phase Wellness prescription */}
          <div className="bg-gradient-to-br from-white/90 to-primary-container/10 border border-primary-container/40 p-6 md:p-8 rounded-3xl shadow-lg relative overflow-hidden">
            <div className="absolute top-[-10%] right-[-10%] w-[150px] h-[150px] rounded-full bg-primary/5 blur-[50px] pointer-events-none" />
            <div className="flex gap-4">
              <div className="w-12 h-12 rounded-2xl bg-primary flex items-center justify-center text-white shrink-0 shadow-md shadow-primary/10">
                <Heart size={22} className="fill-white" />
              </div>
              <div className="space-y-3">
                <div>
                  <h4 className="font-display text-lg text-on-surface font-bold leading-tight">{prescription.title}</h4>
                  <p className="text-[10px] text-primary font-black uppercase tracking-wider mt-0.5">Empathetic Hormonal Syncing</p>
                </div>
                <p className="text-xs text-on-surface-variant leading-relaxed font-semibold opacity-90">
                  {prescription.tip}
                </p>
                <div className="p-3 bg-white/60 rounded-xl border border-white flex flex-col gap-1">
                  <span className="text-[9px] font-black text-primary uppercase tracking-wider">Optimal Food Therapy</span>
                  <span className="text-xs font-semibold text-on-surface-variant leading-tight">{prescription.nutrient}</span>
                </div>
              </div>
            </div>
          </div>

          {/* 7-Day Cycle Forecast calendar */}
          <div className="space-y-3">
            <h4 className="font-display text-base text-on-surface font-bold flex items-center gap-2">
              <CalendarDays size={18} className="text-primary" /> Cycle Forecast Calendar
            </h4>
            {renderForecast()}
          </div>
        </div>
      </section>

      {/* Feminine Wellness Toolkit Section */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Interactive Water Intake panel */}
        <GlassPanel className="p-6 border-white/60 bg-white/70 shadow-lg flex flex-col justify-between h-[300px]">
          <div>
            <div className="flex justify-between items-start mb-2">
              <div>
                <h4 className="font-display text-xl text-on-surface font-bold">Hydration Tracker</h4>
                <p className="text-xs text-on-surface-variant">Click droplets to drink water. Proper hydration directly decreases cramp severity.</p>
              </div>
              <div className="text-primary bg-primary/10 p-2.5 rounded-2xl"><Droplets size={24} className="fill-primary/20" /></div>
            </div>

            <div className="flex items-baseline gap-1 mt-4">
              <span className="font-display text-5xl font-black text-primary">{waterGlasses}</span>
              <span className="text-sm font-bold text-on-surface-variant">/ 8 Glasses (2.0L)</span>
            </div>

            {/* Droplet progress strip */}
            <div className="flex gap-2.5 mt-6 justify-center">
              {[1, 2, 3, 4, 5, 6, 7, 8].map(index => {
                const filled = waterGlasses >= index;
                return (
                  <button
                    key={index}
                    onClick={() => setWaterGlasses(prev => prev === index && waterGlasses === index ? index - 1 : index)}
                    className={`w-9 h-11 flex items-center justify-center rounded-xl transition-all hover:scale-105 active:scale-95 cursor-pointer border ${
                      filled 
                        ? 'bg-primary text-white border-primary shadow-md shadow-primary/20' 
                        : 'bg-surface-container-low border-outline-variant/15 text-on-surface-variant/40 hover:border-primary/20'
                    }`}
                  >
                    <Droplets size={18} className={filled ? "fill-white" : "opacity-40"} />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex justify-between items-center text-xs text-on-surface-variant font-bold border-t border-outline-variant/15 pt-3">
            <span>Hydration Progress: {Math.round((waterGlasses / 8) * 100)}%</span>
            {waterGlasses >= 8 && <span className="text-primary flex items-center gap-1">✓ Goal met! Beautifully hydrated</span>}
          </div>
        </GlassPanel>

        {/* Daily Self-Care Toolkit Checklists */}
        <GlassPanel className="p-6 border-white/60 bg-white/70 shadow-lg flex flex-col justify-between h-[300px]">
          <div>
            <div className="flex justify-between items-start mb-3">
              <div>
                <h4 className="font-display text-xl text-on-surface font-bold">Feminine Self-Care Toolkit</h4>
                <p className="text-xs text-on-surface-variant">Small physical actions that balance hormones and comfort your nervous system.</p>
              </div>
              <div className="text-secondary bg-secondary/10 p-2.5 rounded-2xl"><Heart size={24} className="fill-secondary/20" /></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-4">
              {/* Heat wrap checker */}
              <button
                onClick={() => setHeatWrap(!heatWrap)}
                className={`p-3.5 rounded-2xl border text-left cursor-pointer transition-all flex flex-col gap-2 ${
                  heatWrap 
                    ? 'bg-primary-container/20 border-primary text-on-surface-variant' 
                    : 'bg-white border-outline-variant/10 hover:border-primary/20 text-on-surface-variant opacity-75'
                }`}
              >
                <div className="flex justify-between w-full items-center">
                  <Flame size={18} className={heatWrap ? "text-primary" : "text-on-surface-variant"} />
                  <div className={`w-3.5 h-3.5 rounded-full border ${heatWrap ? 'border-primary bg-primary' : 'border-outline-variant/30'}`} />
                </div>
                <span className="text-xs font-bold leading-tight">Heat Therapy applied</span>
              </button>

              {/* Magnesium checker */}
              <button
                onClick={() => setMagnesium(!magnesium)}
                className={`p-3.5 rounded-2xl border text-left cursor-pointer transition-all flex flex-col gap-2 ${
                  magnesium 
                    ? 'bg-secondary-container/20 border-secondary text-on-surface-variant' 
                    : 'bg-white border-outline-variant/10 hover:border-secondary/20 text-on-surface-variant opacity-75'
                }`}
              >
                <div className="flex justify-between w-full items-center">
                  <Battery size={18} className={magnesium ? "text-secondary" : "text-on-surface-variant"} />
                  <div className={`w-3.5 h-3.5 rounded-full border ${magnesium ? 'border-secondary bg-secondary' : 'border-outline-variant/30'}`} />
                </div>
                <span className="text-xs font-bold leading-tight">Magnesium taken</span>
              </button>

              {/* Herbal Tea checker */}
              <button
                onClick={() => setHerbalTea(!herbalTea)}
                className={`p-3.5 rounded-2xl border text-left cursor-pointer transition-all flex flex-col gap-2 ${
                  herbalTea 
                    ? 'bg-tertiary-container/20 border-tertiary text-on-surface-variant' 
                    : 'bg-white border-outline-variant/10 hover:border-tertiary/20 text-on-surface-variant opacity-75'
                }`}
              >
                <div className="flex justify-between w-full items-center">
                  <Coffee size={18} className={herbalTea ? "text-tertiary" : "text-on-surface-variant"} />
                  <div className={`w-3.5 h-3.5 rounded-full border ${herbalTea ? 'border-tertiary bg-tertiary' : 'border-outline-variant/30'}`} />
                </div>
                <span className="text-xs font-bold leading-tight">Herbal Tea (Ginger/Chamo)</span>
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs font-bold border-t border-outline-variant/15 pt-3 text-on-surface-variant">
            <span>Overall Care Score: {Math.round(selfCareScore)}%</span>
            <div className="w-32 bg-surface-container rounded-full h-2.5 overflow-hidden">
              <div 
                className="bg-primary h-full rounded-full transition-all duration-500" 
                style={{ width: `${selfCareScore}%` }} 
              />
            </div>
          </div>
        </GlassPanel>
      </section>

      {/* Recent Cycles listing strip */}
      <section>
        <div className="flex justify-between items-center mb-6">
          <h3 className="font-display text-2xl text-on-surface font-bold">Recent Cycle History</h3>
        </div>
        {sorted.length === 0 ? (
          <GlassPanel className="p-12 text-center border-white/60 bg-white/60">
            <Droplets className="mx-auto text-primary/30 mb-4" size={48} />
            <p className="text-on-surface-variant text-lg">No cycles logged yet.</p>
            <p className="text-on-surface-variant/60 mt-1 text-xs">Click "Log Period" to start tracking.</p>
          </GlassPanel>
        ) : (
          <div className="space-y-4">
            {sorted.slice(0, 3).map(cycle => (
              <GlassPanel key={cycle.id} className="flex items-center justify-between p-5 border-white/60 bg-white/60 hover:bg-white transition-all">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-primary-fixed flex items-center justify-center text-primary">
                    <Droplets size={20} fill="currentColor" />
                  </div>
                  <div>
                    <p className="font-bold text-on-surface text-sm">{format(parseISO(cycle.startDate), 'MMMM d, yyyy')}</p>
                    <p className="text-xs text-on-surface-variant mt-0.5">
                      Flow: <span className="font-bold capitalize">{cycle.flow}</span>
                      {cycle.endDate ? ` — Ended ${format(parseISO(cycle.endDate), 'MMM d')}` : ' — Ongoing'}
                    </p>
                    {cycle.symptoms && (
                      <div className="flex gap-1.5 mt-2 flex-wrap">
                        {cycle.symptoms.mood && <span className="px-2 py-0.5 bg-tertiary-container/50 text-tertiary text-[10px] font-bold rounded-full">{cycle.symptoms.mood}</span>}
                        {cycle.symptoms.cramps ? <span className="px-2 py-0.5 bg-secondary-container/50 text-secondary text-[10px] font-bold rounded-full">Cramps: {cycle.symptoms.cramps}/5</span> : null}
                        {cycle.symptoms.energy ? <span className="px-2 py-0.5 bg-primary-container/50 text-primary text-[10px] font-bold rounded-full">Energy: {cycle.symptoms.energy}/5</span> : null}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="px-3 py-1 rounded-full text-[10px] font-black bg-surface-container-highest text-on-surface-variant capitalize tracking-wider">{cycle.flow}</span>
                </div>
              </GlassPanel>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
