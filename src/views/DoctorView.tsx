import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { api } from '@/src/api/client';
import {
  Stethoscope, Send, BookOpen, ChevronRight, X,
  Brain, Coffee, ShieldAlert, Activity, Heart, Sparkles
} from 'lucide-react';

interface Message {
  id: string;
  sender: 'user' | 'doctor';
  text: string;
  timestamp: Date;
}

interface Article {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
  summary: string;
  content: string[];
  recommendations: string[];
}

const FAQ_CHIPS = [
  'Remedies for severe cramps',
  'Is an irregular cycle normal?',
  'Understanding PMDD vs PMS',
  'Best diet for luteal phase',
  'Period cups vs pads hygiene',
];

const ARTICLES: Article[] = [
  {
    id: 'cycle-phases', title: 'The Four Cycle Phases', subtitle: "Understanding your body's natural seasonality",
    category: 'cycles', icon: Brain,
    summary: 'Your cycle is more than just your period. It comprises four distinct phases, each bringing unique hormonal fluctuations that impact your energy, mood, and nutrition.',
    content: [
      '1. Menstrual Phase (Days 1-5 — "Winter"): Estrogen and progesterone are at their lowest. Energy is naturally lower, and your body is focusing inward.',
      '2. Follicular Phase (Days 6-13 — "Spring"): Estrogen rises as follicles develop. This boosts energy, social confidence, and planning capabilities.',
      '3. Ovulatory Phase (Days 14-16 — "Summer"): Estrogen peaks and LH triggers ovulation. Peak physical strength, high libido, and verbal fluency.',
      '4. Luteal Phase (Days 17-28 — "Autumn"): Progesterone rises. If no fertilisation, hormones drop — PMS, cravings, and a natural shift toward self-care.'
    ],
    recommendations: [
      'Menstrual: Eat warm, iron-rich foods. Do light walking or restorative yoga.',
      'Follicular: High-intensity workouts. Great time for new projects.',
      'Ovulatory: Peak strength training. Perfect for socialising and presentations.',
      'Luteal: Moderate exercise. Eat complex carbs to support blood sugar.'
    ]
  },
  {
    id: 'cramp-relief', title: 'Dysmenorrhea Relief Kit', subtitle: 'Doctor-approved natural pain management',
    category: 'remedies', icon: Coffee,
    summary: 'Dysmenorrhea (period pain) is caused by prostaglandins. Here is how to soothe it naturally and effectively.',
    content: [
      'Heat Therapy: A 40°C heat wrap relaxes uterine muscles and is as effective as OTC painkillers in clinical trials.',
      'Dietary Magnesium: Acts as a natural smooth-muscle relaxant. Found in dark chocolate (70%+), pumpkin seeds, spinach.',
      'Anti-inflammatory Herbs: Ginger and chamomile teas are natural COX inhibitors, reducing prostaglandins.',
      'Gentle Movement: Child\'s Pose and Cat-Cow release compression and encourage pelvic blood circulation.'
    ],
    recommendations: [
      'Apply heat continuously for 20-minute intervals.',
      'Sip warm ginger-turmeric tea twice a day starting 2 days before your period.',
      'Limit high-sodium foods and refined sugars.',
      'Engage in 10-15 minutes of slow mindful breathing.'
    ]
  },
  {
    id: 'irregular-cycles', title: 'Irregular Cycles & PCOS', subtitle: 'Navigating cycle variations and endocrine health',
    category: 'conditions', icon: ShieldAlert,
    summary: 'A healthy cycle ranges from 21 to 35 days. If yours consistently falls outside this or fluctuates wildly, here is what it might mean.',
    content: [
      'What causes variation? Stress, travel, caloric deficits, or overtraining — the hypothalamus is highly sensitive to cortisol.',
      'Understanding PCOS: A common endocrine disorder with irregular periods, androgen excess, and polycystic ovaries on ultrasound.',
      'When to see a doctor: If your period disappears for 90+ days, or cycles are consistently <21 or >45 days.'
    ],
    recommendations: [
      'Keep tracking cycle start dates — your calendar is your most valuable clinical tool.',
      'Prioritise blood sugar balance by pairing proteins with complex carbs.',
      'Aim for 7-9 hours of consistent sleep.',
      'Seek evaluation if cycles are persistently over 38 days.'
    ]
  },
  {
    id: 'product-hygiene', title: 'Menstrual Product Hygiene', subtitle: "A doctor's guide to safety and body comfort",
    category: 'hygiene', icon: Activity,
    summary: 'Cups, discs, organic pads, period underwear — here is the clinical safety guide for each.',
    content: [
      'Menstrual Cups: Medical-grade silicone that maintains vaginal pH. Reusable for up to 10 years.',
      'Period Underwear: Layered, breathable technology. Rinse in cold water and air-dry.',
      'Preventing TSS: Tampons must be changed every 4-8 hours; cups emptied and washed every 12 hours.'
    ],
    recommendations: [
      'Always wash hands thoroughly before inserting or removing any internal product.',
      'Boil reusable cups for 5-10 minutes between cycles.',
      'Choose organic, unscented cotton products.',
      'Change external pads every 4-6 hours.'
    ]
  }
];

function getOfflineResponse(query: string): string {
  const q = query.toLowerCase();
  const disclaimer = '\n\n*Note: I am your supportive digital consultant. If symptoms are severe, include fever, or prevent you from standing, please consult an in-person healthcare professional immediately.*';

  if (q.includes('cramp') || q.includes('pain') || q.includes('hurt') || q.includes('ache')) {
    return `I hear you, and I am so sorry you're experiencing cramps.\n\n• **Heat Therapy:** Apply a heating pad to your lower abdomen for 20-minute intervals.\n• **Magnesium:** Eat dark chocolate (70%+), pumpkin seeds, or almonds.\n• **Ginger Tea:** Natural anti-inflammatory that reduces painful prostaglandins.\n• **Child's Pose:** Gentle stretch for 5 minutes to release lower back tension.${disclaimer}`;
  }
  if (q.includes('irregular') || q.includes('late') || q.includes('missed') || q.includes('pcos')) {
    return `Occasional cycle variations of 2-3 days are perfectly normal.\n\nCommon triggers include:\n• **Stress & Cortisol:** Delays ovulation.\n• **Sleep changes:** Alter reproductive hormones.\n• **PCOS signs:** Cycles consistently over 38-45 days, combined with adult acne.\n\n**Action:** Keep logging your cycle dates! A 3-month history is your best clinical tool.${disclaimer}`;
  }
  if (q.includes('mood') || q.includes('sad') || q.includes('pms') || q.includes('anxious')) {
    return `Hormonal mood shifts are real and biologically driven. During the Luteal phase, progesterone drops, directly impacting serotonin.\n\n• **Stabilise blood sugar:** Eat complex carbs paired with protein.\n• **Give yourself permission to rest** — low energy is your body asking for a gentler schedule.\n• **Magnesium & B6:** Support progesterone balance and ease premenstrual anxiety.${disclaimer}`;
  }
  if (q.includes('diet') || q.includes('food') || q.includes('eat') || q.includes('luteal')) {
    return `Phase-specific nutrition works wonders!\n\n• **Menstrual:** Iron-rich foods — spinach, lentils, bone broth.\n• **Follicular:** Fermented foods to support estrogen clearance.\n• **Ovulatory:** Fresh berries, leafy greens, lean proteins.\n• **Luteal:** Complex carbs like sweet potatoes and oats to combat cravings.${disclaimer}`;
  }
  return `Thank you for asking! While I'm running offline, here are the foundational guidelines:\n\n1. **Track everything:** Cycle starts, flow, and symptoms are your health blueprint.\n2. **Nourish your body:** Magnesium-rich foods, warm water, and 8 hours of sleep.\n3. **De-stress:** 10 minutes of slow deep breathing helps premenstrual tension enormously.\n\n*Tip: Add a Gemini API key in Settings to unlock fully dynamic AI consultations!*${disclaimer}`;
}

export function DoctorView() {
  const [messages, setMessages] = useState<Message[]>([{
    id: 'welcome', sender: 'doctor',
    text: "Hello! I am Dr. Elena, MD. I specialize in empathetic gynecological health and cycle tracking. How are you feeling today? Ask me about cramps, irregular cycles, cycle phases, or general period health tips!",
    timestamp: new Date()
  }]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [apiKeySet, setApiKeySet] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setApiKeySet(!!localStorage.getItem('gemini_api_key'));
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = async (text: string) => {
    if (!text.trim()) return;
    const userMsg: Message = { id: Math.random().toString(), sender: 'user', text, timestamp: new Date() };
    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);

    const doctorPrompt = `You are Dr. Elena, MD, a warm, empathetic gynecologist and menstrual wellness consultant. Provide medically sound, gentle, supportive counseling. Use bullet points, warm language, and always include a brief disclaimer to consult an in-person provider for severe symptoms. Keep answers concise.`;

    try {
      const apiKey = localStorage.getItem('gemini_api_key');
      if (apiKey) {
        const historyData = messages.slice(1).map(m => ({
          role: m.sender === 'user' ? 'user' as const : 'model' as const,
          parts: [{ text: m.text }]
        }));
        const responseText = await api.chatWithDoctor(text, historyData, doctorPrompt);
        setMessages(prev => [...prev, { id: Math.random().toString(), sender: 'doctor', text: responseText, timestamp: new Date() }]);
      } else {
        setTimeout(() => {
          const responseText = getOfflineResponse(text);
          setMessages(prev => [...prev, { id: Math.random().toString(), sender: 'doctor', text: responseText, timestamp: new Date() }]);
        }, 1200);
      }
    } catch {
      setTimeout(() => {
        setMessages(prev => [...prev, {
          id: Math.random().toString(), sender: 'doctor',
          text: "I had a connection issue. For cramps: apply heat and drink warm ginger tea. Tip: Add a Gemini API key in Settings to restore advanced chat!",
          timestamp: new Date()
        }]);
      }, 800);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8 pb-20">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold" style={{ color: 'var(--color-on-surface)' }}>Doctor's Advice</h1>
          <p className="text-sm mt-0.5" style={{ color: 'var(--color-muted)' }}>Empathetic consultations and medical resources</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-2 rounded-full text-xs font-bold" style={{ background: apiKeySet ? 'rgba(52,211,153,0.15)' : 'rgba(232,121,160,0.1)', color: apiKeySet ? 'var(--color-success)' : 'var(--color-primary)', border: `1px solid ${apiKeySet ? 'rgba(52,211,153,0.3)' : 'rgba(232,121,160,0.2)'}` }}>
          <Sparkles size={14} className={apiKeySet ? '' : 'animate-pulse'} />
          {apiKeySet ? 'AI Chat Active' : 'Smart Offline Mode'}
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Chat */}
        <section className="col-span-12 lg:col-span-7 flex flex-col h-[600px]">
          <div className="flex flex-col h-full rounded-2xl overflow-hidden" style={{ background: 'var(--color-surface-elevated)', border: '1px solid rgba(255,255,255,0.06)' }}>
            {/* Chat Header */}
            <div className="p-5 flex items-center gap-4" style={{ background: 'rgba(232,121,160,0.08)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
              <div className="relative w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: 'var(--color-primary)' }}>
                <Stethoscope size={22} className="text-white" />
                <div className="absolute bottom-0 right-0 w-3 h-3 rounded-full" style={{ background: 'var(--color-success)', border: '2px solid var(--color-surface-elevated)' }} />
              </div>
              <div>
                <h3 className="font-display text-base font-bold" style={{ color: 'var(--color-on-surface)' }}>Dr. Elena, MD</h3>
                <p className="text-xs" style={{ color: 'var(--color-muted)' }}>Gynecologist & Period Wellness Advisor</p>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map(m => (
                <div key={m.id} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className="max-w-[85%] p-3.5 rounded-2xl text-sm leading-relaxed"
                    style={m.sender === 'user'
                      ? { background: 'var(--color-primary)', color: 'white', borderBottomRightRadius: '4px' }
                      : { background: 'var(--color-surface-high)', color: 'var(--color-on-surface)', borderBottomLeftRadius: '4px', border: '1px solid rgba(255,255,255,0.06)' }
                    }
                  >
                    <div className="whitespace-pre-line">{m.text}</div>
                    <span className="text-[10px] mt-1.5 block opacity-50 text-right">
                      {m.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              ))}
              {isTyping && (
                <div className="flex justify-start">
                  <div className="p-3.5 rounded-2xl flex gap-1.5" style={{ background: 'var(--color-surface-high)', border: '1px solid rgba(255,255,255,0.06)', borderBottomLeftRadius: '4px' }}>
                    {[0, 150, 300].map(delay => (
                      <div key={delay} className="w-2 h-2 rounded-full animate-bounce" style={{ background: 'var(--color-primary)', animationDelay: `${delay}ms` }} />
                    ))}
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick chips */}
            <div className="px-4 py-2.5 flex gap-2 overflow-x-auto scrollbar-none" style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }}>
              {FAQ_CHIPS.map((chip, i) => (
                <button
                  key={i}
                  onClick={() => handleSend(chip)}
                  className="px-3 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-all hover:opacity-80 whitespace-nowrap flex-shrink-0"
                  style={{ background: 'var(--color-surface-high)', color: 'var(--color-muted)', border: '1px solid rgba(255,255,255,0.06)' }}
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* Input */}
            <div className="p-4 flex gap-3" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
              <input
                type="text"
                value={inputText}
                onChange={e => setInputText(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSend(inputText)}
                placeholder="Ask Dr. Elena about your symptoms..."
                className="flex-1 px-4 py-2.5 text-sm"
              />
              <button
                onClick={() => handleSend(inputText)}
                className="w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer transition-all hover:opacity-80 gradient-primary flex-shrink-0"
              >
                <Send size={16} className="text-white" />
              </button>
            </div>
          </div>
        </section>

        {/* Articles */}
        <section className="col-span-12 lg:col-span-5 space-y-4">
          <div className="flex items-center gap-3">
            <BookOpen size={20} style={{ color: 'var(--color-secondary)' }} />
            <h3 className="font-display text-xl font-bold" style={{ color: 'var(--color-on-surface)' }}>Medical Library</h3>
          </div>

          {ARTICLES.map(art => {
            const Icon = art.icon;
            return (
              <button
                key={art.id}
                onClick={() => setSelectedArticle(art)}
                className="w-full text-left card p-4 flex items-center gap-4 cursor-pointer transition-all hover:opacity-80"
                style={{ background: 'var(--color-surface-elevated)' }}
              >
                <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(168,85,247,0.15)' }}>
                  <Icon size={22} style={{ color: 'var(--color-secondary)' }} />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-bold" style={{ color: 'var(--color-on-surface)' }}>{art.title}</h4>
                  <p className="text-xs mt-0.5 truncate" style={{ color: 'var(--color-muted)' }}>{art.subtitle}</p>
                </div>
                <ChevronRight size={16} style={{ color: 'var(--color-muted)' }} className="flex-shrink-0" />
              </button>
            );
          })}

          <div className="card p-5" style={{ background: 'var(--color-surface-elevated)', borderColor: 'rgba(232,121,160,0.2)' }}>
            <div className="flex gap-3">
              <ShieldAlert size={20} style={{ color: 'var(--color-primary)' }} className="flex-shrink-0 mt-0.5" />
              <div>
                <h5 className="text-sm font-bold mb-1" style={{ color: 'var(--color-on-surface)' }}>Medical Safety Disclaimer</h5>
                <p className="text-xs leading-relaxed" style={{ color: 'var(--color-muted)' }}>
                  This hub offers education and natural wellness guidance. It is not a replacement for clinical diagnosis. Always consult a healthcare provider for severe pain, bleeding anomalies, or health changes.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Article Modal */}
      <AnimatePresence>
        {selectedArticle && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => setSelectedArticle(null)}>
            <motion.div
              className="absolute inset-0"
              style={{ background: 'rgba(13,10,24,0.8)', backdropFilter: 'blur(8px)' }}
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-2xl max-h-[85vh] overflow-y-auto card p-6 md:p-8 z-10 space-y-5"
              style={{ background: 'var(--color-surface-elevated)' }}
              onClick={e => e.stopPropagation()}
            >
              <button
                onClick={() => setSelectedArticle(null)}
                className="absolute top-5 right-5 w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer"
                style={{ background: 'var(--color-surface-high)' }}
              >
                <X size={18} style={{ color: 'var(--color-muted)' }} />
              </button>

              <div className="flex items-center gap-4">
                <div className="w-13 h-13 w-12 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(168,85,247,0.2)' }}>
                  {(() => { const Icon = selectedArticle.icon; return <Icon size={26} style={{ color: 'var(--color-secondary)' }} />; })()}
                </div>
                <div>
                  <span className="text-[10px] tracking-wider uppercase font-black px-2.5 py-1 rounded-full" style={{ background: 'rgba(168,85,247,0.15)', color: 'var(--color-secondary)' }}>
                    {selectedArticle.category}
                  </span>
                  <h3 className="font-display text-xl font-bold mt-1.5" style={{ color: 'var(--color-on-surface)' }}>{selectedArticle.title}</h3>
                </div>
              </div>

              <p className="text-sm leading-relaxed italic border-l-4 pl-4 py-1" style={{ color: 'var(--color-on-surface)', borderColor: 'var(--color-primary)' }}>
                {selectedArticle.summary}
              </p>

              <div className="space-y-3">
                <h4 className="font-display text-base font-bold flex items-center gap-2" style={{ color: 'var(--color-on-surface)' }}>
                  <Brain size={16} style={{ color: 'var(--color-secondary)' }} /> Clinical Overview
                </h4>
                {selectedArticle.content.map((p, i) => (
                  <p key={i} className="text-sm leading-relaxed" style={{ color: 'var(--color-muted)' }}>{p}</p>
                ))}
              </div>

              <div className="p-5 rounded-2xl space-y-3" style={{ background: 'rgba(168,85,247,0.08)', border: '1px solid rgba(168,85,247,0.15)' }}>
                <h4 className="font-display text-base font-bold flex items-center gap-2" style={{ color: 'var(--color-on-surface)' }}>
                  <Heart size={16} style={{ color: 'var(--color-primary)' }} fill="currentColor" /> Doctor Recommendations
                </h4>
                <ul className="space-y-2.5">
                  {selectedArticle.recommendations.map((rec, i) => (
                    <li key={i} className="text-sm flex gap-3" style={{ color: 'var(--color-muted)' }}>
                      <span className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold mt-0.5" style={{ background: 'rgba(232,121,160,0.15)', color: 'var(--color-primary)' }}>✓</span>
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
