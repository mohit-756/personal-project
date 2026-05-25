import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GlassPanel } from '@/src/components/GlassPanel';
import { api } from '@/src/api/client';
import { 
  Stethoscope, Send, MessageSquare, BookOpen, ChevronRight, X, 
  Sparkles, Heart, Brain, Activity, ShieldAlert, Coffee, AlertCircle, Play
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
  category: 'cycles' | 'remedies' | 'conditions' | 'hygiene';
  icon: React.ComponentType<{ className?: string; size?: number }>;
  summary: string;
  content: string[];
  recommendations: string[];
}

const FAQ_CHIPS = [
  "Remedies for severe cramps",
  "Is an irregular cycle normal?",
  "Understanding PMDD vs PMS",
  "Best diet for luteal phase",
  "Period cups vs pads hygiene"
];

const ARTICLES: Article[] = [
  {
    id: 'cycle-phases',
    title: 'The Four Cycle Phases',
    subtitle: 'Understanding your body\'s natural seasonality',
    category: 'cycles',
    icon: Brain,
    summary: 'Your cycle is more than just your period. It comprises four distinct phases, each bringing unique hormonal fluctuations that impact your energy, mood, and nutrition.',
    content: [
      '1. Menstrual Phase (Days 1-5 - "Winter"): Estrogen and progesterone are at their lowest. The uterus sheds its lining. Energy is naturally lower, and your body is focusing inward.',
      '2. Follicular Phase (Days 6-13 - "Spring"): Estrogen begins to rise as follicles develop in the ovaries. This hormonal shift boosts your energy, social confidence, and planning capabilities.',
      '3. Ovulatory Phase (Days 14-16 - "Summer"): Estrogen peaks, and luteinizing hormone triggers ovulation (the release of an egg). Testosterone rises, bringing peak physical strength, high libido, and verbal fluency.',
      '4. Luteal Phase (Days 17-28 - "Autumn"): Progesterone rises to prepare the womb. If fertilisation doesn\'t occur, hormones drop. You may experience PMS, increased cravings, and a natural transition toward cozy, reflective self-care.'
    ],
    recommendations: [
      'Menstrual: Eat warm, iron-rich foods. Do light walking or restorative yoga.',
      'Follicular: Introduce high-intensity workouts. Great time for new projects and planning.',
      'Ovulatory: Peak strength training. Perfect time for socialising and public presentations.',
      'Luteal: Shift to moderate exercise like pilates. Eat complex carbs and healthy fats to support blood sugar.'
    ]
  },
  {
    id: 'cramp-relief',
    title: 'Dysmenorrhea Relief Kit',
    subtitle: 'Doctor-approved natural pain management strategies',
    category: 'remedies',
    icon: Coffee,
    summary: 'Dysmenorrhea (period pain) is caused by uterine contractions triggered by hormone-like compounds called prostaglandins. Here is how to soothe it naturally and effectively.',
    content: [
      'Heat Therapy: Applying a heat wrap or hot water bottle at 40°C (104°F) to your lower abdomen relaxes uterine muscles and increases local blood flow, proving as effective as over-the-counter painkillers in clinical trials.',
      'Dietary Magnesium: Magnesium act as a natural smooth-muscle relaxant. Rich sources include dark chocolate (70%+), pumpkin seeds, organic spinach, and almonds.',
      'Anti-inflammatory Herbs: Ginger and chamomile teas block inflammatory pathways. Ginger is a natural cyclooxygenase (COX) inhibitor, which reduces the production of pain-inducing prostaglandins.',
      'Gentle Movement: While intense exercise is discouraged during severe pain, light pelvic stretches (like Child\'s Pose and Cat-Cow) release compression and encourage pelvic blood circulation.'
    ],
    recommendations: [
      'Apply heat continuously for 20-minute intervals.',
      'Sip warm organic ginger-turmeric tea twice a day starting 2 days before your expected flow.',
      'Limit high-sodium foods and refined sugars, which cause fluid retention and increase bloating discomfort.',
      'Engage in 10-15 minutes of slow, mindful breathing to reduce nerve sensitivity to pain.'
    ]
  },
  {
    id: 'irregular-cycles',
    title: 'Irregular Cycles & PCOS',
    subtitle: 'Navigating cycle variations and endocrine health',
    category: 'conditions',
    icon: ShieldAlert,
    summary: 'A standard healthy cycle ranges anywhere from 21 to 35 days, with 2-7 days of flow. If your cycle consistently falls outside this or fluctuates wildly, here is what it means.',
    content: [
      'What causes variation? Occasional irregularity is common and often triggered by acute stress, intense travel, major caloric deficits, or strenuous overtraining. This happens because the hypothalamus is highly sensitive to stress hormones like cortisol.',
      'Understanding PCOS: Polycystic Ovary Syndrome (PCOS) is a common endocrine disorder characterized by irregular or absent periods, mild androgen excess (acne, excess hair growth), and polycystic ovaries on ultrasound.',
      'When to see a Gynecologist: Consult your physician if your period completely disappears for more than 90 days, if your cycles are consistently shorter than 21 days or longer than 45 days, or if you suffer from debilitating pain that interferes with daily life.'
    ],
    recommendations: [
      'Keep tracking your cycle starting dates and symptom notes; this calendar record is the single most valuable tool for your doctor.',
      'Prioritise blood sugar balance (pairing proteins with complex carbohydrates) to support healthy ovulation.',
      'Aim for 7-9 hours of consistent sleep to keep your cortisol and progesterone production in harmony.',
      'Seek professional endocrine evaluation if you experience persistent cycle lengths over 38 days.'
    ]
  },
  {
    id: 'product-hygiene',
    title: 'Menstrual Product Hygiene',
    subtitle: 'A doctor\'s guide to safety, cups, and body comfort',
    category: 'hygiene',
    icon: Activity,
    summary: 'With modern advancements, you have amazing options: cups, discs, organic pads, and period underwear. Here is the clinical safety guide on how to choose and care for your products.',
    content: [
      'Menstrual Cups & Discs: Made of medical-grade silicone, these collect flow rather than absorbing it. They maintain vaginal pH and moisture, making them highly comfortable. They are reusable for up to 10 years, making them eco-friendly.',
      'Period Underwear: Uses layered, breathable, moisture-wicking technology. Excellent for light to medium days or as leak-backup. They must be rinsed in cold water and air-dried to protect the high-tech fabric.',
      'Preventing Toxic Shock Syndrome (TSS): While extremely rare, TSS is a serious bacterial infection. To prevent it, tampons should never be left in for more than 4-8 hours, and cups must be emptied and washed every 12 hours.'
    ],
    recommendations: [
      'Always wash your hands thoroughly with warm water and soap before inserting or removing any internal product.',
      'Boil reusable menstrual cups in clean water for 5-10 minutes between your cycles to sterilise them.',
      'Choose organic, unscented cotton products to avoid synthetic fragrances that can disrupt vaginal bacterial balance.',
      'Change external pads every 4-6 hours to prevent moisture build-up and skin chafing.'
    ]
  }
];

export function DoctorView() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      sender: 'doctor',
      text: "Hello! I am Dr. Elena, MD. I specialize in empathetic gynecological health and cycle tracking. How are you feeling today? You can ask me about cramps, irregular cycles, cycle phases, or general period health tips!",
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [apiKeySet, setApiKeySet] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const key = localStorage.getItem('gemini_api_key');
    setApiKeySet(!!key);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMsg: Message = {
      id: Math.random().toString(),
      sender: 'user',
      text: textToSend,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);

    // Dynamic doctor system prompt
    const doctorPrompt = `
      You are Dr. Elena, MD, an extremely warm, empathetic, and highly expert gynecologist and menstrual wellness consultant.
      You are helping a user check period-related topics and cycle tracking logs.
      
      CRITICAL INSTRUCTIONS:
      1. Provide medically sound, gentle, and highly supportive counseling.
      2. Recommend natural relief methods (heat wraps, specific dietary magnesium, ginger/chamomile teas, targeted pelvic stretches).
      3. Use clear bullet points and warm, positive, non-judgmental language.
      4. ALWAYS include a brief, gentle medical disclaimer advising the user to consult their primary in-person healthcare provider for severe, continuous pain, high fevers, or persistent abnormalities.
      5. Address the user directly, validating their symptoms with compassion.
      6. Keep answers concise, readable, and structured.
    `;

    try {
      const apiKey = localStorage.getItem('gemini_api_key');
      
      if (apiKey) {
        // Prepare chat history for Gemini API call
        const historyData = messages.slice(1).map(m => ({
          role: m.sender === 'user' ? 'user' as const : 'model' as const,
          parts: [{ text: m.text }]
        }));

        const responseText = await api.chatWithDoctor(textToSend, historyData, doctorPrompt);
        
        setMessages(prev => [...prev, {
          id: Math.random().toString(),
          sender: 'doctor',
          text: responseText,
          timestamp: new Date()
        }]);
      } else {
        // Simulate Offline empathetic doctor search matching
        setTimeout(() => {
          const responseText = getOfflineDoctorResponse(textToSend);
          setMessages(prev => [...prev, {
            id: Math.random().toString(),
            sender: 'doctor',
            text: responseText,
            timestamp: new Date()
          }]);
        }, 1200);
      }
    } catch (err: any) {
      // API Key error or fetch error
      setTimeout(() => {
        setMessages(prev => [...prev, {
          id: Math.random().toString(),
          sender: 'doctor',
          text: "I encountered a minor connection issue with my online consulting system. Let me provide some local clinical insights: For cramps, apply continuous heat and drink warm ginger tea. For irregular cycles, tracking starting dates for 3 cycles is crucial. (Tip: You can check or update your Gemini API key in the Settings tab to restore advanced chat features!)",
          timestamp: new Date()
        }]);
      }, 1000);
    } finally {
      setIsTyping(false);
    }
  };

  // Offline medical symptom matcher
  const getOfflineDoctorResponse = (query: string): string => {
    const q = query.toLowerCase();
    
    let disclaimer = "\n\n*Note: I am your supportive digital consultant. If your symptoms are severe, include a fever, or prevent you from standing, please consult an in-person healthcare professional immediately.*";

    if (q.includes('cramp') || q.includes('pain') || q.includes('hurt') || q.includes('ache')) {
      return "I hear you, and I am so sorry you are experiencing painful cramps right now. Dysmenorrhea (period cramps) can be incredibly draining.\n\nHere are some doctor-recommended natural relief steps:\n• **Continuous Heat Therapy:** Place a warm heating pad or warm bath on your lower abdomen. This relaxes the uterine muscles.\n• **Magnesium Boost:** Eat 1-2 squares of dark chocolate (70%+) or pumpkin seeds. Magnesium relaxes smooth muscles and alleviates contractions.\n• **Ginger Tea:** Warm ginger tea has natural anti-inflammatory properties that reduce painful prostaglandins.\n• **Pelvic Stretches:** Rest in a gentle 'Child's Pose' (Balasana) for 5 minutes. It releases lower back tension." + disclaimer;
    }
    
    if (q.includes('irregular') || q.includes('late') || q.includes('missed') || q.includes('pcos') || q.includes('cycle length')) {
      return "It is very natural to feel concerned when your cycle shifts. A standard, healthy cycle ranges between 21 and 35 days, and occasional variations of 2-3 days are perfectly normal.\n\nCommon triggers for cycle delays include:\n• **Stress & Cortisol:** High stress tells your brain it's not a safe time to ovulate, delaying your period.\n• **Sleep & Travel:** Rapid changes in circadian rhythm alter melatonin, affecting reproductive hormones.\n• **PCOS Signs:** If your cycle consistently runs over 38-45 days, combined with adult acne or thinning hair, it could point toward PCOS.\n\n**Action Steps:** Keep logging your cycle dates here in CycleFlow! A 3-month history is the most helpful asset you can bring to your next wellness checkup." + disclaimer;
    }

    if (q.includes('mood') || q.includes('sad') || q.includes('crying') || q.includes('anxious') || q.includes('angry') || q.includes('irritable') || q.includes('pms')) {
      return "Hormonal mood shifts are very real and biologically driven. During your Luteal phase (the 2 weeks leading up to your period), progesterone rises and then drops. This drop directly impacts serotonin (the mood-regulating brain chemical).\n\nEmpathetic strategies to feel better:\n• **Stabilise Blood Sugar:** Avoid large sugar spikes by eating complex carbs (oats, brown rice) paired with protein. This prevents mood crashes.\n• **Empathetic Self-Care:** Give yourself permission to rest. Low energy is your body asking for a gentler schedule.\n• **Magnesium & Vitamin B6:** Supports estrogen/progesterone balance and eases premenstrual anxiety." + disclaimer;
    }

    if (q.includes('diet') || q.includes('food') || q.includes('eat') || q.includes('crave') || q.includes('luteal')) {
      return "Eating in sync with your cycle phases does wonders for your energy and symptoms!\n\nHere is a simple phase-specific guide:\n• **Menstrual Phase:** Focus on iron and warmth. Slow-cooked stews, spinach, lentils, and bone broth support blood replenishment.\n• **Follicular Phase:** Focus on fresh, light foods. Fermented foods (kimchi, kefir) and broccoli support liver clearance of estrogen.\n• **Ovulatory Phase:** High estrogen means your body is great at burning carbs. Enjoy fresh berries, leafy greens, and lean proteins.\n• **Luteal Phase:** Progesterone increases metabolic rate. You need slightly more calories! Focus on complex carbs (sweet potatoes, oats) to sustain energy and combat cravings." + disclaimer;
    }

    if (q.includes('cup') || q.includes('pad') || q.includes('hygiene') || q.includes('tampon') || q.includes('clean')) {
      return "Vaginal hygiene and product care are essential for keeping your bacterial flora in perfect health!\n\nHere are the core rules of menstrual safety:\n• **Tampon Timing:** Change tampons every 4-8 hours to prevent toxic shock syndrome (TSS).\n• **Menstrual Cups:** Excellent choice! Medical-grade silicone preserves natural moisture. Empty and wash with unscented soap every 12 hours, and boil in hot water for 5-10 minutes between periods.\n• **Breathable Cotton:** Choose unscented organic cotton pads. Synthetic fragrance chemicals can disrupt vaginal pH and cause yeast infections." + disclaimer;
    }

    if (q.includes('hello') || q.includes('hi') || q.includes('hey') || q.includes('doctor')) {
      return "Hello! I am Dr. Elena, MD, your digital gynecological health consultant. I am here to help you understand your period, cramps, phases, and wellness.\n\nWhat symptoms are you experiencing, or which cycle topic can I explain for you today? (You can also type a specific question, or select one of the quick advice chips below!)";
    }

    // Default supportive response
    return "Thank you for asking. I hear you, and I want to support you. While I am running offline in your browser, here are the foundational doctor guidelines for period health:\n\n1. **Track everything:** Keep logging your cycle starts, flow, and symptoms. Regular patterns are a direct sign of overall health.\n2. **Nourish your body:** Drink plenty of warm water, prioritize magnesium-rich foods (seeds, dark leafy greens, dark chocolate), and sleep 8 hours.\n3. **De-stress:** Set aside 10 minutes for slow deep breathing when you feel premenstrual tension.\n\n*Tip: To unlock fully dynamic AI chats tailored specifically to your history, you can paste a free Google Gemini API Key in the Settings tab!*" + disclaimer;
  };

  return (
    <div className="flex-1 w-full max-w-7xl mx-auto space-y-12 pb-20">
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <motion.h2 initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="font-display text-4xl text-on-surface mb-2">
            Doctor's Advice & Medical Hub
          </motion.h2>
          <p className="text-on-surface-variant text-lg max-w-2xl">
            Empathetic consultations and medically reviewed resources for your cycle.
          </p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-primary/10 rounded-full border border-primary/20 shrink-0 w-fit">
          <Stethoscope size={18} className="text-primary animate-pulse" />
          <span className="text-xs font-bold text-primary">{apiKeySet ? "AI Chat Active" : "Empathetic Smart Offline Mode"}</span>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Chat Consultant Column */}
        <section className="col-span-12 lg:col-span-7 flex flex-col h-[650px] relative">
          <GlassPanel className="flex-1 flex flex-col p-0 overflow-hidden border-white/60 bg-white/70 shadow-xl rounded-3xl">
            {/* Chat Header */}
            <div className="p-6 bg-gradient-to-r from-primary/10 to-secondary/10 border-b border-white/40 flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center text-white border-2 border-white shadow-md relative shrink-0">
                <Stethoscope size={22} />
                <div className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-white" />
              </div>
              <div>
                <h3 className="font-display text-lg text-on-surface leading-none font-bold">Dr. Elena, MD</h3>
                <p className="text-xs text-on-surface-variant font-semibold mt-1 opacity-70">Gynecologist & Period Wellness Advisor</p>
              </div>
            </div>

            {/* Chat Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {messages.map((m) => (
                <div key={m.id} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] p-4 rounded-2xl text-sm leading-relaxed shadow-xs ${
                    m.sender === 'user'
                      ? 'bg-primary text-white rounded-tr-none'
                      : 'bg-surface-container-low text-on-surface rounded-tl-none border border-white/40'
                  }`}>
                    {m.sender === 'doctor' ? (
                      <div className="whitespace-pre-line space-y-2">
                        {m.text}
                      </div>
                    ) : (
                      <p>{m.text}</p>
                    )}
                    <span className={`text-[10px] mt-1.5 block opacity-50 text-right ${m.sender === 'user' ? 'text-white' : 'text-on-surface-variant'}`}>
                      {m.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="flex justify-start">
                  <div className="bg-surface-container-low border border-white/40 p-4 rounded-2xl rounded-tl-none flex items-center gap-1.5 shadow-xs">
                    <div className="w-2.5 h-2.5 bg-primary/40 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <div className="w-2.5 h-2.5 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <div className="w-2.5 h-2.5 bg-primary/80 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Chips */}
            <div className="px-6 py-3 border-t border-white/20 bg-white/30 flex gap-2 overflow-x-auto whitespace-nowrap scrollbar-none">
              {FAQ_CHIPS.map((chip, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(chip)}
                  className="px-4 py-2 bg-white/70 hover:bg-primary-container/20 border border-white/50 rounded-full text-xs font-bold text-on-surface-variant hover:text-primary transition-all cursor-pointer shadow-xs shrink-0"
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* Input Box */}
            <div className="p-4 bg-surface-container-low border-t border-white/40 flex gap-3">
              <input
                type="text"
                value={inputText}
                onChange={e => setInputText(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSend(inputText)}
                placeholder="Ask Dr. Elena about your symptoms, cramps..."
                className="flex-1 py-3.5 px-5 rounded-2xl bg-white border-none soft-inset focus:ring-2 focus:ring-primary/20 text-on-surface outline-hidden text-sm"
              />
              <button 
                onClick={() => handleSend(inputText)}
                className="p-3.5 bg-primary text-white rounded-2xl shadow-md shadow-primary/20 hover:brightness-110 active:scale-95 transition-all cursor-pointer flex items-center justify-center shrink-0"
              >
                <Send size={18} />
              </button>
            </div>
          </GlassPanel>
        </section>

        {/* Medical Knowledge Library Column */}
        <section className="col-span-12 lg:col-span-5 space-y-6">
          <div className="flex items-center gap-3">
            <BookOpen className="text-secondary" size={24} />
            <h3 className="font-display text-2xl text-on-surface">Period Medical Library</h3>
          </div>
          
          <div className="grid grid-cols-1 gap-4">
            {ARTICLES.map((art) => {
              const Icon = art.icon;
              return (
                <button
                  key={art.id}
                  onClick={() => setSelectedArticle(art)}
                  className="w-full text-left bg-white/60 hover:bg-white border border-white/50 rounded-3xl p-5 hover:scale-[1.01] hover:shadow-md transition-all duration-300 cursor-pointer flex items-center gap-4 group"
                >
                  <div className="w-12 h-12 rounded-2xl bg-secondary/10 text-secondary flex items-center justify-center shrink-0 group-hover:bg-secondary group-hover:text-white transition-colors duration-300">
                    <Icon size={24} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-display text-lg text-on-surface font-bold leading-tight group-hover:text-primary transition-colors">{art.title}</h4>
                    <p className="text-xs text-on-surface-variant font-medium mt-1 truncate">{art.subtitle}</p>
                  </div>
                  <ChevronRight size={18} className="text-on-surface-variant/40 group-hover:text-primary group-hover:translate-x-1 transition-all" />
                </button>
              );
            })}
          </div>

          <GlassPanel className="p-6 border-t-4 border-t-primary/50 bg-gradient-to-br from-white/60 to-primary-container/10">
            <div className="flex gap-4">
              <ShieldAlert className="text-primary shrink-0 mt-0.5" size={24} />
              <div>
                <h5 className="font-display text-base text-on-surface font-bold mb-1">Empathetic Medical Safety</h5>
                <p className="text-xs text-on-surface-variant font-medium leading-relaxed opacity-80">
                  This hub is designed to offer education and natural wellness guidance. It is not a replacement for clinical diagnoses. Always consult an in-person healthcare provider if you experience severe pain, bleeding anomalies, or health changes.
                </p>
              </div>
            </div>
          </GlassPanel>
        </section>
      </div>

      {/* Expanded Article Modal */}
      <AnimatePresence>
        {selectedArticle && (
          <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }} 
              className="absolute inset-0 bg-black/40 backdrop-blur-xs" 
              onClick={() => setSelectedArticle(null)} 
            />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative w-full max-w-3xl max-h-[85vh] overflow-y-auto bg-surface-container-lowest p-6 md:p-10 rounded-3xl shadow-2xl border border-white/20 z-10"
            >
              <button 
                onClick={() => setSelectedArticle(null)} 
                className="absolute top-6 right-6 w-10 h-10 flex items-center justify-center rounded-full bg-surface-container hover:bg-surface-container-high transition-colors cursor-pointer"
              >
                <X size={20} className="text-on-surface-variant" />
              </button>

              <div className="flex items-center gap-4 mb-6">
                <div className="w-14 h-14 rounded-2xl bg-secondary-fixed text-secondary flex items-center justify-center">
                  {(() => {
                    const Icon = selectedArticle.icon;
                    return <Icon size={30} />;
                  })()}
                </div>
                <div>
                  <span className="text-[10px] tracking-wider uppercase bg-secondary/10 text-secondary font-black px-3 py-1 rounded-full">
                    {selectedArticle.category}
                  </span>
                  <h3 className="font-display text-2xl md:text-3xl text-on-surface font-bold mt-2">{selectedArticle.title}</h3>
                </div>
              </div>

              <div className="space-y-6">
                <p className="text-on-surface text-base md:text-lg font-medium leading-relaxed border-l-4 border-l-primary pl-4 py-1.5 italic bg-primary/5 rounded-r-xl">
                  {selectedArticle.summary}
                </p>

                <div className="space-y-4">
                  <h4 className="font-display text-xl text-on-surface font-bold flex items-center gap-2">
                    <Brain size={18} className="text-secondary" /> Clinical Overview
                  </h4>
                  <div className="space-y-3">
                    {selectedArticle.content.map((p, idx) => (
                      <p key={idx} className="text-sm text-on-surface-variant leading-relaxed">
                        {p}
                      </p>
                    ))}
                  </div>
                </div>

                <div className="p-6 bg-secondary-container/20 border border-secondary-container/30 rounded-2xl space-y-4">
                  <h4 className="font-display text-lg text-on-secondary-container font-bold flex items-center gap-2">
                    <Heart size={18} className="text-primary fill-primary" /> Doctor Recommendations
                  </h4>
                  <ul className="space-y-2.5">
                    {selectedArticle.recommendations.map((rec, idx) => (
                      <li key={idx} className="text-sm text-on-secondary-container/90 flex gap-3">
                        <span className="w-5 h-5 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0 font-bold text-xs mt-0.5">
                          ✓
                        </span>
                        <span>{rec}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
