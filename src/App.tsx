import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Zap, 
  ChevronRight, 
  Calendar, 
  MapPin, 
  Clock, 
  Sparkles, 
  ArrowLeft,
  CheckCircle2,
  TrendingUp,
  AlertCircle,
  Footprints,
  Navigation,
  Timer,
  Mic,
  MicOff,
  History,
  Camera,
  Eye,
  X,
  Bell,
  Video,
  Activity,
  ArrowUp
} from 'lucide-react';
import { SESSIONS, Session, getWalkingTime } from './data/sessions';

function AROverlay({ onClose, nextSession }: { onClose: () => void, nextSession: Session | null }) {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] bg-black overflow-hidden"
    >
      {/* Mock Camera Feed */}
      <div className="absolute inset-0 opacity-40 bg-[url('https://images.unsplash.com/photo-1540317580384-e5d43616b9aa?q=80&w=2000')] bg-cover bg-center grayscale blur-[1px]" />
      
      {/* HUD Elements */}
      <div className="absolute inset-0 flex flex-col pointer-events-none">
        {/* Top Bar */}
        <div className="p-6 flex justify-between items-start">
          <div className="bg-black/60 backdrop-blur-md border border-orange-500/30 p-4 rounded-2xl">
            <div className="flex items-center gap-2 mb-1">
              <Activity className="w-3 h-3 text-orange-500 animate-pulse" />
              <span className="text-[10px] font-black tracking-widest text-orange-500 uppercase">Vision Mode Active</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
              <span className="text-xs font-bold font-mono">REC: VENUE_ALPHA_01</span>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="pointer-events-auto bg-white/10 backdrop-blur-md p-4 rounded-2xl border border-white/10"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Center Wayfinding */}
        <div className="flex-1 flex flex-col items-center justify-center">
          <motion.div 
            animate={{ y: [0, -20, 0], scale: [1, 1.1, 1] }}
            transition={{ repeat: Infinity, duration: 2 }}
            className="flex flex-col items-center"
          >
            <ArrowUp className="w-20 h-20 text-orange-500 drop-shadow-[0_0_20px_rgba(249,115,22,0.8)]" />
            <div className="mt-4 bg-orange-500 text-white px-6 py-2 rounded-full font-black text-sm uppercase tracking-tighter">
              Walk Straight: 150m
            </div>
          </motion.div>
        </div>

        {/* Bottom Destination */}
        <div className="p-8 pb-20">
          <div className="bg-black/80 backdrop-blur-xl border border-white/10 p-6 rounded-3xl">
            <span className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 mb-2 block">Heading To</span>
            <h4 className="text-xl font-black mb-1">{nextSession?.title || 'Main Stage'}</h4>
            <div className="flex items-center gap-4 text-xs font-bold text-gray-400">
              <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4 text-orange-500" /> {nextSession?.location || 'Grand Ballroom'}</span>
              <span className="flex items-center gap-1.5"><Timer className="w-4 h-4 text-orange-500" /> 4m Arrival</span>
            </div>
          </div>
        </div>
      </div>

      {/* Grid Overlay */}
      <div className="absolute inset-0 pointer-events-none opacity-10">
        <div className="w-full h-full bg-[linear-gradient(to_right,#fff_1px,transparent_1px),linear-gradient(to_bottom,#fff_1px,transparent_1px)] bg-[size:40px_40px]" />
      </div>
    </motion.div>
  );
}

type Screen = 'landing' | 'interests' | 'loading' | 'plan';
type Interest = 'AI' | 'Cloud' | 'Startups' | 'Dev';

interface QAUpdate {
  id: string;
  sessionTitle: string;
  message: string;
  time: Date;
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('landing');
  const [selectedInterest, setSelectedInterest] = useState<Interest | null>(null);
  const [plan, setPlan] = useState<Session[]>([]);
  const [expandedSessionId, setExpandedSessionId] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [isLate, setIsLate] = useState(false);
  const [currentTimeManual, setCurrentTimeManual] = useState<Date | null>(null);
  const [simulationStartTime, setSimulationStartTime] = useState<Date | null>(null);
  const [now, setNow] = useState(new Date());
  const [isARMode, setIsARMode] = useState(false);
  const [notifications, setNotifications] = useState<QAUpdate[]>([]);

  // Simulate Q&A Notifications
  useEffect(() => {
    if (screen === 'plan' && plan.length > 0) {
      const timer = setTimeout(() => {
        const newNotif = {
          id: Math.random().toString(),
          sessionTitle: plan[0].title,
          message: "Speaker answered your question about 'Cold Starts'!",
          time: new Date()
        };
        setNotifications(prev => [newNotif, ...prev]);
      }, 8000);
      return () => clearTimeout(timer);
    }
  }, [screen, plan]);

  useEffect(() => {
    const timer = setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Helper to parse AWS time string to Date
  const parseAWSTime = (timeStr: string) => {
    return new Date(
      timeStr.substring(0, 4) + '-' + 
      timeStr.substring(4, 6) + '-' + 
      timeStr.substring(6, 8) + 'T' + 
      timeStr.substring(9, 11) + ':' + 
      timeStr.substring(11, 13) + ':' + 
      timeStr.substring(13, 15)
    );
  };

  const getEffectiveTime = () => {
    if (currentTimeManual && simulationStartTime) {
      const elapsed = now.getTime() - simulationStartTime.getTime();
      return new Date(currentTimeManual.getTime() + elapsed);
    }
    return now;
  };

  // Generate Plan Logic (Time-Aware + Crowd-Aware)
  const generatePlan = (interest: Interest) => {
    setScreen('loading');
    setExpandedSessionId(null);
    
    // Simulate generation time
    setTimeout(() => {
      const now = getEffectiveTime();
      
      const filtered = SESSIONS.filter(s => {
        const hasInterest = s.tag === interest || s.title.toLowerCase().includes('keynote');
        const sessionEnd = parseAWSTime(s.end);
        return hasInterest && sessionEnd > now;
      });

      const totalInterestSessions = SESSIONS.filter(s => s.tag === interest || s.title.toLowerCase().includes('keynote'));
      setIsLate(filtered.length < totalInterestSessions.length);
      
      // Sort by popularity and SEAT CHANCE (preferred order)
      const sorted = [...filtered].sort((a, b) => {
        const aSeat = a.roomCapacity / a.expectedDemand;
        const bSeat = b.roomCapacity / b.expectedDemand;

        // If seat chance is drastically different, prefer better chance
        if (aSeat > 1.2 && bSeat < 0.8) return -1;
        if (bSeat > 1.2 && aSeat < 0.8) return 1;

        if (a.popularity === 'high' && b.popularity !== 'high') return -1;
        if (a.popularity !== 'high' && b.popularity === 'high') return 1;
        return a.start.localeCompare(b.start);
      });

      const selected: Session[] = [];
      
      for (const session of sorted) {
        if (selected.length >= 5) break;
        
        const sessionStart = parseAWSTime(session.start);
        if (sessionStart.getTime() + 300000 < now.getTime()) continue;

        const conflict = selected.find(s => {
          const sEnd = parseAWSTime(s.end);
          const currStart = parseAWSTime(session.start);
          const currEnd = parseAWSTime(session.end);
          const sStart = parseAWSTime(s.start);

          const overlap = (currStart < sEnd && currEnd > sStart);
          if (overlap) return true;

          const walkTime = getWalkingTime(s.location, session.location);
          const gap = (currStart.getTime() - sEnd.getTime()) / (1000 * 60);
          
          if (gap >= 0 && gap < walkTime) return true;

          return false;
        });

        if (!conflict) {
          selected.push(session);
        }
      }

      setPlan(selected.sort((a, b) => a.start.localeCompare(b.start)));
      setScreen('plan');
    }, 1500);
  };

  const getSeatMetrics = (session: Session) => {
    const ratio = session.roomCapacity / session.expectedDemand;
    let seatChance: 'HIGH' | 'MEDIUM' | 'LOW' = 'MEDIUM';
    let crowdLevel: 'High' | 'Medium' | 'Low' = 'Medium';
    let themeColor = 'text-green-400';

    if (ratio < 0.8) {
      seatChance = 'LOW';
      crowdLevel = 'High';
      themeColor = 'text-red-500';
    } else if (ratio > 1.2) {
      seatChance = 'HIGH';
      crowdLevel = 'Low';
      themeColor = 'text-green-400';
    } else {
      seatChance = 'MEDIUM';
      crowdLevel = 'Medium';
      themeColor = 'text-orange-400';
    }

    return { seatChance, crowdLevel, themeColor };
  };

  const getArrivalRecommendation = (session: Session) => {
    if (session.popularity === 'high') return "Arrive 20 mins early";
    if (session.roomCapacity / session.expectedDemand < 0.9) return "Arrive 15 mins early";
    return "Walk in anytime";
  };

  // Feature 3: Voice-Based Planner
  const startListening = () => {
    if (!('webkitSpeechRecognition' in window) && !('speechRecognition' in window)) {
      alert("Voice recognition not supported in this browser.");
      return;
    }

    const Recognition = (window as any).webkitSpeechRecognition || (window as any).speechRecognition;
    const recognition = new Recognition();
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    
    recognition.onresult = (event: any) => {
      const speechToText = event.results[0][0].transcript.toLowerCase();
      
      if (speechToText.includes('ai') || speechToText.includes('artificial intelligence') || speechToText.includes('ml')) {
        setSelectedInterest('AI');
        generatePlan('AI');
      } else if (speechToText.includes('cloud') || speechToText.includes('infrastructure')) {
        setSelectedInterest('Cloud');
        generatePlan('Cloud');
      } else if (speechToText.includes('startup') || speechToText.includes('venture') || speechToText.includes('business')) {
        setSelectedInterest('Startups');
        generatePlan('Startups');
      } else if (speechToText.includes('dev') || speechToText.includes('code') || speechToText.includes('programming')) {
        setSelectedInterest('Dev');
        generatePlan('Dev');
      } else {
        alert(`I heard "${speechToText}", but I couldn't match that to an interest track. Try saying "AI", "Cloud", "Startups", or "Dev".`);
      }
    };

    recognition.start();
  };

  const simulateLateArrival = () => {
    // Simulate arriving at 1:15 PM on Day 1 (April 21)
    const lateTime = new Date('2026-04-21T13:15:00');
    setCurrentTimeManual(lateTime);
    setSimulationStartTime(new Date());
    setScreen('interests');
  };

  const getCalendarLink = (session: Session) => {
    const baseUrl = 'https://calendar.google.com/calendar/render?action=TEMPLATE';
    const text = encodeURIComponent(session.title);
    const dates = `${session.start}/${session.end}`;
    const details = encodeURIComponent('AWS Summit Session - Planned via DayZero');
    const location = encodeURIComponent(session.location);
    return `${baseUrl}&text=${text}&dates=${dates}&details=${details}&location=${location}`;
  };

  const addAllToCalendar = () => {
    plan.forEach((session, index) => {
      setTimeout(() => {
        window.open(getCalendarLink(session), '_blank');
      }, index * 500);
    });
  };

  const isStartingSoon = (session: Session) => {
    const now = getEffectiveTime();
    const sessionStart = parseAWSTime(session.start);
    const diff = (sessionStart.getTime() - now.getTime()) / (1000 * 60);
    return diff > 0 && diff <= 30;
  };

  const isHappeningNow = (session: Session) => {
    const now = getEffectiveTime();
    const sessionStart = parseAWSTime(session.start);
    const sessionEnd = parseAWSTime(session.end);
    return now >= sessionStart && now <= sessionEnd;
  };

  const switchSession = (oldSessionId: string, newSession: Session) => {
    setPlan(prevPlan => prevPlan.map(s => s.id === oldSessionId ? newSession : s));
    setExpandedSessionId(newSession.id);
  };

  const getActiveSession = () => {
    const now = getEffectiveTime();
    return plan.find(s => {
      const start = parseAWSTime(s.start);
      const end = parseAWSTime(s.end);
      return now >= start && now <= end;
    });
  };

  const findBestAlternative = (activeSession: Session) => {
    const now = getEffectiveTime();
    
    const alternatives = SESSIONS.filter(s => {
      if (plan.find(p => p.id === s.id)) return false; // Already in plan
      
      const sStart = parseAWSTime(s.start);
      const sEnd = parseAWSTime(s.end);
      const timeDiff = (sStart.getTime() - now.getTime()) / (1000 * 60);
      const { seatChance } = getSeatMetrics(s);

      // Start within next 20 mins, haven't started yet (or just started), and has decent seats
      return timeDiff >= -5 && timeDiff <= 20 && sEnd > now && (seatChance === 'HIGH' || seatChance === 'MEDIUM');
    });

    if (alternatives.length === 0) return null;

    // Rank them
    return alternatives.sort((a, b) => {
      const aMatch = a.tag === selectedInterest ? 1 : 0;
      const bMatch = b.tag === selectedInterest ? 1 : 0;
      if (aMatch !== bMatch) return bMatch - aMatch;
      return a.start.localeCompare(b.start);
    })[0];
  };

  const getUpcomingArrival = () => {
    const effectiveTime = getEffectiveTime();
    const upcoming = plan.find(s => parseAWSTime(s.start) > effectiveTime);
    if (!upcoming) return null;

    // Find previous session location to calculate walking time
    const currentIdx = plan.findIndex(s => s.id === upcoming.id);
    const prevSession = currentIdx > 0 ? plan[currentIdx - 1] : null;
    const walkTime = prevSession ? getWalkingTime(prevSession.location, upcoming.location) : 5; // Default 5 min to hall

    const startTime = parseAWSTime(upcoming.start);
    const timeLeftMs = startTime.getTime() - effectiveTime.getTime();
    const timeLeftMins = timeLeftMs / (1000 * 60);

    let recommendation: 'LEAVE NOW' | 'LEAVE SOON' | 'YOU\'RE GOOD' = 'YOU\'RE GOOD';
    if (timeLeftMins <= walkTime) recommendation = 'LEAVE NOW';
    else if (timeLeftMins <= walkTime + 5) recommendation = 'LEAVE SOON';

    const mm = Math.floor(timeLeftMs / 60000);
    const ss = Math.floor((timeLeftMs % 60000) / 1000);
    const countdown = `${mm}:${ss.toString().padStart(2, '0')}`;

    return { session: upcoming, walkTime, timeLeftMins, recommendation, countdown };
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans selection:bg-orange-500/30">
      <div className="max-w-md mx-auto h-screen relative overflow-hidden px-6">
        
        <AnimatePresence mode="wait">
          {isARMode && (
            <AROverlay 
              onClose={() => setIsARMode(false)} 
              nextSession={getUpcomingArrival()?.session || null} 
            />
          )}
          {screen === 'landing' && (
            <motion.div 
              key="landing"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col items-center justify-center h-full text-center"
            >
              <div className="w-20 h-20 bg-orange-500 rounded-3xl flex items-center justify-center mb-8 shadow-[0_0_40px_rgba(249,115,22,0.3)]">
                <Zap className="w-10 h-10 text-white fill-white" />
              </div>
              <h1 className="text-4xl font-black mb-4 tracking-tight leading-tight">
                Plan Your <span className="text-orange-500">AWS Day</span> 🚀
              </h1>
              <p className="text-gray-400 text-lg mb-8 font-medium">
                No browsing. No confusion. <br />
                Your perfect schedule in 10 seconds.
              </p>

              <div className="w-full space-y-4">
                <button 
                  onClick={() => setScreen('interests')}
                  className="w-full bg-white text-black py-5 rounded-2xl font-bold text-xl flex items-center justify-center gap-2 hover:scale-[1.02] active:scale-[0.98] transition-all shadow-xl"
                >
                  <Zap className="w-6 h-6 fill-black" />
                  Plan My Day
                </button>

                <button 
                  onClick={simulateLateArrival}
                  className="w-full bg-white/5 border border-white/10 text-gray-400 py-4 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-white/10 transition-all active:scale-[0.98]"
                >
                  <History className="w-4 h-4" />
                  Simulate Late Arrival (Context)
                </button>
              </div>
            </motion.div>
          )}

          {screen === 'interests' && (
            <motion.div 
              key="interests"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="flex flex-col pt-16 h-full relative"
            >
              <h2 className="text-3xl font-black mb-2">What is your focus?</h2>
              <p className="text-gray-400 mb-8">Select one or use Voice Mode</p>
              
              <div className="grid grid-cols-1 gap-3">
                {(['AI', 'Cloud', 'Startups', 'Dev'] as Interest[]).map((interest) => (
                  <button
                    key={interest}
                    onClick={() => {
                      setSelectedInterest(interest);
                      generatePlan(interest);
                    }}
                    className="group bg-[#111] border border-white/5 p-5 rounded-3xl flex items-center justify-between hover:bg-[#1a1a1a] transition-all active:scale-[0.98]"
                  >
                    <span className="text-2xl font-bold">{interest}</span>
                    <div className="w-10 h-10 bg-white/5 rounded-2xl flex items-center justify-center group-hover:bg-orange-500 transition-colors">
                      <ChevronRight className="w-5 h-5" />
                    </div>
                  </button>
                ))}
              </div>

              <div className="mt-10 flex flex-col items-center">
                <motion.button
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={startListening}
                  className={`w-20 h-20 rounded-full flex items-center justify-center shadow-lg transition-all ${isListening ? 'bg-red-500 shadow-red-500/50 animate-pulse' : 'bg-orange-500 shadow-orange-500/30'}`}
                >
                  {isListening ? <MicOff className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
                </motion.button>
                <p className={`mt-4 font-bold text-sm tracking-wide transition-colors ${isListening ? 'text-red-500' : 'text-orange-500'}`}>
                  {isListening ? 'LISTENING...' : 'TAP TO USE VOICE PLANNER'}
                </p>
              </div>

              <button 
                onClick={() => {
                  setScreen('landing');
                  setCurrentTimeManual(null);
                }}
                className="mt-auto mb-10 text-gray-500 flex items-center gap-2 font-medium"
              >
                <ArrowLeft className="w-4 h-4" /> Go back
              </button>
            </motion.div>
          )}

          {screen === 'loading' && (
            <motion.div 
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex flex-col items-center justify-center h-full text-center"
            >
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                className="mb-8"
              >
                <Sparkles className="w-16 h-16 text-orange-500" />
              </motion.div>
              <h2 className="text-2xl font-bold mb-2">Generating your perfect day...</h2>
              <p className="text-gray-500 tracking-tight">Optimizing logisitics for {selectedInterest}</p>
            </motion.div>
          )}

          {screen === 'plan' && (
            <motion.div 
              key="plan"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col pt-12 pb-24 h-full"
            >
                  <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-3xl font-black italic">DAY ZERO 🚀</h2>
                  <div className="flex items-center gap-2 mt-1">
                    <p className="text-orange-500 font-bold uppercase text-xs tracking-widest">{selectedInterest} Track</p>
                    {isLate && (
                      <span className="bg-red-500/20 text-red-500 text-[9px] font-black px-2 py-0.5 rounded-full uppercase">
                        CONTEXT-AWARE
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => setIsARMode(true)}
                    className="bg-orange-500/10 text-orange-500 p-3 rounded-2xl border border-orange-500/30 hover:bg-orange-500 hover:text-white transition-all flex items-center gap-2 font-black text-xs"
                  >
                    <Eye className="w-5 h-5" />
                    VISION
                  </button>
                  <button 
                    onClick={() => setScreen('interests')}
                    className="bg-white/5 p-3 rounded-2xl hover:bg-white/10"
                  >
                    <ArrowLeft className="w-6 h-6" />
                  </button>
                </div>
              </div>

              {/* Toast Notifications */}
              <div className="fixed top-6 left-0 w-full px-6 z-[60] pointer-events-none space-y-3">
                <AnimatePresence>
                  {notifications.map((n) => (
                    <motion.div
                      key={n.id}
                      initial={{ opacity: 0, y: -20, scale: 0.9 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      className="bg-black/90 backdrop-blur-xl border border-white/10 p-4 rounded-2xl shadow-2xl flex items-start gap-4 pointer-events-auto"
                    >
                      <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center shrink-0">
                        <Bell className="w-5 h-5 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] font-black text-orange-500 uppercase tracking-widest mb-0.5">Q&A Notification</p>
                        <p className="text-xs text-white font-bold mb-1 truncate">{n.sessionTitle}</p>
                        <p className="text-[11px] text-gray-400 leading-tight">{n.message}</p>
                      </div>
                      <button 
                        onClick={() => setNotifications(prev => prev.filter(item => item.id !== n.id))}
                        className="text-gray-600 hover:text-white transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>

              {isLate && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-red-500/10 border border-red-500/20 p-4 rounded-3xl mb-4 flex items-center gap-4"
                >
                  <div className="w-10 h-10 bg-red-500/20 rounded-full flex items-center justify-center">
                    <History className="w-5 h-5 text-red-500" />
                  </div>
                  <p className="text-xs text-red-100 font-medium leading-relaxed">
                    Arriving late? No worries. We've optimized your day from <span className="font-bold text-white underline decoration-red-500">{getEffectiveTime().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>.
                  </p>
                </motion.div>
              )}

              {/* Session Switch Assist */}
              {(() => {
                const active = getActiveSession();
                if (!active) return null;
                const alt = findBestAlternative(active);
                if (!alt) return null;

                const { seatChance, themeColor } = getSeatMetrics(alt);

                return (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-orange-500/10 border border-orange-500/30 p-5 rounded-3xl mb-6 shadow-lg"
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <Zap className="w-4 h-4 text-orange-500 fill-orange-500" />
                      <span className="text-[10px] font-black uppercase tracking-[0.2em] text-orange-500">Not useful? Switch now</span>
                    </div>
                    
                    <div className="bg-[#050505] p-4 rounded-2xl border border-white/5 mb-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[9px] text-gray-500 font-bold uppercase tracking-tighter">BETTER ALTERNATIVE</span>
                        <span className={`text-[9px] font-black ${themeColor}`}>🎯 {seatChance} SEATS</span>
                      </div>
                      <h4 className="text-sm font-bold mb-2 leading-tight">{alt.title}</h4>
                      <div className="flex items-center gap-4 text-[10px] text-gray-500 font-medium">
                        <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {alt.time.split(' - ')[0]}</span>
                        <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" /> {alt.location}</span>
                      </div>
                    </div>

                    <button 
                      onClick={() => switchSession(active.id, alt)}
                      className="w-full bg-orange-500 py-3 rounded-xl font-black text-xs uppercase tracking-widest hover:scale-[1.02] active:scale-[0.98] transition-all"
                    >
                      Switch Plan Now
                    </button>
                  </motion.div>
                );
              })()}

              {/* Arrival Alert System */}
              {(() => {
                const arrival = getUpcomingArrival();
                if (!arrival) return null;

                const { session, walkTime, recommendation, countdown } = arrival;
                const isUrgent = recommendation === 'LEAVE NOW' || recommendation === 'LEAVE SOON';

                return (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className={`p-6 rounded-3xl mb-6 shadow-2xl relative overflow-hidden transition-colors ${
                      recommendation === 'LEAVE NOW' ? 'bg-red-600' : 
                      recommendation === 'LEAVE SOON' ? 'bg-orange-600' : 'bg-[#111] border border-white/5'
                    }`}
                  >
                    {isUrgent && (
                      <motion.div 
                        animate={{ opacity: [0.1, 0.3, 0.1] }}
                        transition={{ repeat: Infinity, duration: 1.5 }}
                        className="absolute inset-0 bg-white"
                      />
                    )}
                    
                    <div className="relative z-10">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                          <Navigation className="w-5 h-5 text-white" />
                          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white">UPCOMING ARRIVAL</span>
                        </div>
                        <div className="bg-black/20 px-3 py-1 rounded-full text-[10px] font-black text-white">
                          START IN {countdown}
                        </div>
                      </div>

                      <h4 className="text-xl font-black mb-2 text-white leading-tight">{session.title}</h4>
                      
                      <div className="flex items-center gap-4 text-xs font-bold text-white/80 mb-4">
                        <span className="flex items-center gap-1.5"><Clock className="w-4 h-4" /> {session.time.split(' - ')[0]}</span>
                        <span className="flex items-center gap-1.5"><MapPin className="w-4 h-4" /> {session.location}</span>
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t border-white/20">
                        <div className="flex flex-col">
                          <span className="text-[9px] text-white/60 font-black uppercase">Walk Time</span>
                          <span className="text-sm font-black text-white">{walkTime}m Estimated</span>
                        </div>
                        <div className="text-right flex flex-col items-end">
                          <span className="text-[9px] text-white/60 font-black uppercase">STATUS</span>
                          <span className="text-lg font-black text-white italic tracking-tighter">
                            {recommendation}
                          </span>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })()}

              <div className="flex-1 overflow-y-auto space-y-3 pr-1 -mr-1 custom-scrollbar">
                {plan.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-20 text-center">
                    <AlertCircle className="w-12 h-12 text-gray-700 mb-4" />
                    <p className="text-gray-500 font-bold">No sessions left for today.</p>
                  </div>
                ) : (
                  plan.map((session, idx) => {
                    const soon = isStartingSoon(session);
                    const now = isHappeningNow(session);
                    const nextSession = plan[idx + 1];
                    let walkingTime = 0;
                    let gapTime = 0;

                    const { seatChance, crowdLevel, themeColor } = getSeatMetrics(session);
                    const recommendation = getArrivalRecommendation(session);
                    
                    if (nextSession) {
                      walkingTime = getWalkingTime(session.location, nextSession.location);
                      const currentEnd = parseAWSTime(session.end);
                      const nextStart = parseAWSTime(nextSession.start);
                      gapTime = (nextStart.getTime() - currentEnd.getTime()) / (1000 * 60);
                    }
                    
                    return (
                      <div key={session.id}>
                        <motion.div
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          onClick={() => setExpandedSessionId(expandedSessionId === session.id ? null : session.id)}
                          className={`bg-[#0c0c0c] border ${expandedSessionId === session.id ? 'border-orange-500' : 'border-white/5'} rounded-3xl p-5 relative cursor-pointer shadow-2xl transition-all`}
                        >
                          {session.popularity === 'high' && (
                            <div className="absolute top-0 right-0 bg-orange-500 px-3 py-1 rounded-bl-2xl text-[9px] font-black uppercase tracking-tighter">
                              🔥 Recommended
                            </div>
                          )}
                          <div className="flex items-center gap-2 text-gray-500 text-[10px] font-black uppercase mb-3 tracking-widest">
                            <Clock className="w-3 h-3" />
                            {session.time}
                            {soon && <span className="text-green-400 ml-auto">Soon</span>}
                            {now && <span className="text-red-500 ml-auto animate-pulse">Now</span>}
                            <div className="flex items-center gap-1.5 bg-white/5 px-2 py-1 rounded-md ml-auto">
                              <Video className="w-2.5 h-2.5 text-blue-400" />
                              <span className="text-[8px] text-blue-400">REC ON</span>
                            </div>
                          </div>

                          <h3 className="text-lg font-bold mb-1 tracking-tight">{session.title}</h3>
                          
                          <div className="flex items-center justify-between gap-3 text-gray-500 mb-3">
                            <div className="flex items-center gap-1.5 text-xs font-medium">
                              <MapPin className="w-3.5 h-3.5" />
                              {session.location}
                            </div>
                            <div className="flex items-center gap-1 bg-green-500/10 px-2 py-0.5 rounded border border-green-500/20">
                              <div className="w-1 h-1 rounded-full bg-green-500 animate-pulse" />
                              <span className="text-[7px] font-black text-green-500 tracking-widest">SENSOR VERIFIED</span>
                            </div>
                          </div>

                          {/* Crowd Intelligence Section */}
                          <div className="flex items-center gap-4 py-2 border-y border-white/5 mb-3">
                            <div className="flex flex-col">
                              <span className="text-[8px] text-gray-600 font-black uppercase tracking-widest">Seat Chance</span>
                              <span className={`text-[10px] font-bold ${themeColor}`}>🎯 {seatChance}</span>
                            </div>
                            <div className="w-[1px] h-6 bg-white/5" />
                            <div className="flex flex-col">
                              <span className="text-[8px] text-gray-600 font-black uppercase tracking-widest">Crowd</span>
                              <span className="text-[10px] font-bold text-gray-400 font-mono">👥 {crowdLevel}</span>
                            </div>
                            <div className="ml-auto flex flex-col items-end">
                              <span className="text-[8px] text-gray-600 font-black uppercase tracking-widest">Arrival</span>
                              <span className="text-[10px] font-bold text-white flex items-center gap-1">
                                <Timer className="w-2.5 h-2.5 text-orange-500" />
                                {recommendation}
                              </span>
                            </div>
                          </div>

                          {seatChance === 'LOW' && (
                            <div className="bg-red-500/10 border border-red-500/20 p-2 rounded-xl mb-3 flex items-center gap-2">
                              <AlertCircle className="w-3 h-3 text-red-500" />
                              <span className="text-[9px] text-red-200 font-bold">May be full. Arrive early or pick alternative.</span>
                            </div>
                          )}

                          <AnimatePresence>
                            {expandedSessionId === session.id && (
                              <motion.div
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                className="overflow-hidden border-t border-white/5 mt-2 pt-4"
                              >
                                <p className="text-gray-400 text-xs leading-relaxed italic">
                                  {session.description || "Top-tier AWS session."}
                                </p>
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </motion.div>

                        {nextSession && (
                          <div className="flex items-center gap-4 py-2 px-6 relative">
                            <div className="w-[1px] h-10 bg-white/5 absolute left-[3.25rem] -top-1" />
                            <div className="flex items-center gap-2 bg-white/5 text-[8px] text-gray-500 px-3 py-1.5 rounded-full border border-white/5 ml-auto font-black uppercase tracking-widest">
                              <Footprints className="w-3 h-3 text-orange-500" />
                              {walkingTime}m walk
                              <span className="w-1 h-1 bg-white/10 rounded-full" />
                              <Timer className="w-3 h-3 text-white" />
                              {gapTime}m gap
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              <div className="fixed bottom-0 left-0 w-full p-6 bg-gradient-to-t from-[#050505] to-transparent">
                <div className="max-w-md mx-auto">
                  <button 
                    disabled={plan.length === 0}
                    onClick={addAllToCalendar}
                    className="w-full bg-orange-500 disabled:opacity-20 text-white py-5 rounded-2xl font-black text-lg flex items-center justify-center gap-3 shadow-[0_10px_40px_rgba(249,115,22,0.2)]"
                  >
                    <Calendar className="w-6 h-6" />
                    ADD FULL PLAN
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      <style>{`.custom-scrollbar::-webkit-scrollbar { width: 0px; }`}</style>
    </div>
  );
}
