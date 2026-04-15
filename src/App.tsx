import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Play, 
  Pause, 
  ChevronLeft, 
  ChevronRight, 
  MessageCircle, 
  X, 
  ArrowRight, 
  ExternalLink, 
  MapPin, 
  Share2, 
  Heart, 
  Bookmark,
  Sparkles
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Mock Data ---
const MARKERS = [
  { 
    id: 1, 
    time: 15, 
    label: '手势奥秘', 
    questions: [
      '这个动作代表什么？',
      '这种手势在戏曲中常见吗？',
      '动作背后的文化寓意？'
    ],
    answer: '这是典型的“兰花指”变式，在敦煌舞中被称为“飞天手印”，象征着纯洁与神圣。',
    tags: ['敦煌艺术', '手部美学'],
    image: 'https://images.unsplash.com/photo-1511204017775-8178c728082e?w=800&auto=format&fit=crop&q=60'
  },
  { 
    id: 2, 
    time: 45, 
    label: '服饰考究', 
    questions: [
      '服饰有什么讲究？',
      '这种飘带是怎么固定的？',
      '面料是真丝吗？'
    ],
    answer: '服饰复刻了莫高窟第112窟的壁画。长达3米的丝绸飘带通过腰间的隐形扣环固定，以实现“反弹琵琶”时的轻盈感。',
    tags: ['大唐服饰', '非遗工艺'],
    image: 'https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?w=800&auto=format&fit=crop&q=60'
  },
  { 
    id: 3, 
    time: 75, 
    label: '舞乐渊源', 
    questions: [
      '这段表演源自哪里？',
      '背景音乐是什么乐器？',
      '这支舞蹈叫什么名字？'
    ],
    answer: '表演源自《丝路花雨》，背景音乐使用了复原的唐代燕乐，核心乐器包括琵琶、筚篥和羯鼓。',
    tags: ['丝绸之路', '唐代燕乐'],
    image: 'https://images.unsplash.com/photo-1566914940562-f793910f5454?w=800&auto=format&fit=crop&q=60'
  }
];

const VIDEO_LENGTH = 120; // 120 seconds

// --- Components ---

export default function App() {
  const [currentPage, setCurrentPage] = useState<'video' | 'deep'>('video');
  const [currentTime, setCurrentTime] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [activeMarkerId, setActiveMarkerId] = useState<number | null>(null);
  const [viewedMarkerIds, setViewedMarkerIds] = useState<number[]>([]);
  const [showBottomSheet, setShowBottomSheet] = useState(false);
  const [selectedQuestion, setSelectedQuestion] = useState<string | null>(null);
  const [selectedMarker, setSelectedMarker] = useState<typeof MARKERS[0] | null>(null);
  
  // Timer for video simulation
  useEffect(() => {
    let timer: number;
    if (!isPaused && currentPage === 'video') {
      timer = setInterval(() => {
        setCurrentTime((prev) => (prev >= VIDEO_LENGTH ? 0 : prev + 1));
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isPaused, currentPage]);

  const handleMarkerClick = (marker: typeof MARKERS[0]) => {
    setIsPaused(true);
    setActiveMarkerId(marker.id);
    setSelectedMarker(marker);
  };

  const handleQuestionClick = (question: string) => {
    setSelectedQuestion(question);
    setShowBottomSheet(true);
    setActiveMarkerId(null);
  };

  const handleBackToVideo = () => {
    setShowBottomSheet(false);
    setIsPaused(false);
    if (selectedMarker) {
      setViewedMarkerIds(prev => Array.from(new Set([...prev, selectedMarker.id])));
    }
  };

  const handleExploreMore = () => {
    setShowBottomSheet(false);
    setCurrentPage('deep');
  };

  const handleReturnFromDeep = () => {
    setCurrentPage('video');
    setIsPaused(true); // Return to paused state as requested
    if (selectedMarker) {
      setViewedMarkerIds(prev => Array.from(new Set([...prev, selectedMarker.id])));
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-black">
      <div className="iphone-15-pro bg-black text-white overflow-hidden flex flex-col font-sans relative">
        <AnimatePresence mode="wait">
          {currentPage === 'video' ? (
            <VideoPage 
              key="video"
              currentTime={currentTime}
              isPaused={isPaused}
              setIsPaused={setIsPaused}
              activeMarkerId={activeMarkerId}
              setActiveMarkerId={setActiveMarkerId}
              viewedMarkerIds={viewedMarkerIds}
              handleMarkerClick={handleMarkerClick}
              handleQuestionClick={handleQuestionClick}
              selectedMarker={selectedMarker}
            />
          ) : (
            <DeepContentPage 
              key="deep"
              marker={selectedMarker}
              onBack={handleReturnFromDeep}
            />
          )}
        </AnimatePresence>

        {/* Bottom Sheet */}
        <AnimatePresence>
          {showBottomSheet && selectedMarker && (
            <AIBottomSheet 
              marker={selectedMarker}
              question={selectedQuestion}
              onClose={() => setShowBottomSheet(false)}
              onBackToVideo={handleBackToVideo}
              onExploreMore={handleExploreMore}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function VideoPage({ 
  currentTime, 
  isPaused, 
  setIsPaused, 
  activeMarkerId, 
  setActiveMarkerId,
  viewedMarkerIds,
  handleMarkerClick,
  handleQuestionClick,
  selectedMarker
}: any) {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="relative w-full h-full flex flex-col"
    >
      {/* Status Bar Spacer */}
      <div className="h-12 w-full flex justify-between items-center px-6 pt-4">
        <div className="text-sm font-semibold">9:41</div>
        <div className="flex gap-1">
          <div className="w-4 h-4 rounded-full border border-white/30" />
          <div className="w-4 h-4 rounded-full border border-white/30" />
        </div>
      </div>

      {/* Main Video Area */}
      <div className="flex-1 relative flex flex-col justify-center items-center bg-zinc-900" onClick={() => setIsPaused(!isPaused)}>
        <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/60 pointer-events-none" />
        
        {/* Placeholder for Video Content */}
        <div className="text-center space-y-4 px-12">
          <div className="text-amber-200/80 font-serif text-2xl tracking-widest animate-pulse-slow">敦煌 · 飞天舞</div>
          <div className="text-white/40 text-xs tracking-tight uppercase">Cultural AI Assistant Prototype</div>
        </div>

        {/* Interaction Pause Overlay */}
        {isPaused && !activeMarkerId && (
          <motion.div 
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="absolute z-10 p-4 rounded-full bg-black/40 backdrop-blur-md"
          >
            <Play size={40} fill="white" />
          </motion.div>
        )}

        {/* Right Interaction Bar (TikTok style) */}
        <div className="absolute right-4 bottom-32 flex flex-col gap-6 items-center">
          <div className="flex flex-col items-center gap-1">
            <div className="p-3 bg-white/10 backdrop-blur-md rounded-full border border-white/10">
              <Heart size={24} />
            </div>
            <span className="text-[10px] font-medium">12.8k</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <div className="p-3 bg-white/10 backdrop-blur-md rounded-full border border-white/10">
              <MessageCircle size={24} />
            </div>
            <span className="text-[10px] font-medium">456</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <div className="p-3 bg-white/10 backdrop-blur-md rounded-full border border-white/10">
              <Bookmark size={24} />
            </div>
            <span className="text-[10px] font-medium">2.1k</span>
          </div>
          <div className="flex flex-col items-center gap-1">
            <div className="p-3 bg-white/10 backdrop-blur-md rounded-full border border-white/10">
              <Share2 size={24} />
            </div>
            <span className="text-[10px] font-medium">Share</span>
          </div>
        </div>

        {/* Bottom Info Area */}
        <div className="absolute left-4 bottom-24 right-16 space-y-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center text-black font-bold text-xs">AI</div>
            <span className="font-bold text-sm">文化博悟AI助手</span>
            <div className="px-2 py-0.5 bg-amber-500/20 rounded border border-amber-500/30 text-[10px] text-amber-500">知识领航</div>
          </div>
          <p className="text-sm line-clamp-2 text-white/90">
            带你沉浸式领略莫高窟的千年神韵，感受反弹琵琶的绝美瞬间。#传统文化 #敦煌 #AI助手
          </p>
        </div>
      </div>

      {/* Timeline Area */}
      <div className="h-24 px-4 flex flex-col justify-center gap-4 relative">
        {/* Timeline Progress Bar */}
        <div className="relative h-1 bg-white/20 rounded-full w-full">
          <div 
            className="absolute top-0 left-0 h-full bg-amber-500 rounded-full" 
            style={{ width: `${(currentTime / VIDEO_LENGTH) * 100}%` }}
          />
          
          {/* Knowledge Markers */}
          {MARKERS.map((marker) => (
            <div 
              key={marker.id}
              className="absolute top-1/2 -translate-y-1/2 cursor-pointer group"
              style={{ left: `${(marker.time / VIDEO_LENGTH) * 100}%` }}
              onClick={(e) => {
                e.stopPropagation();
                handleMarkerClick(marker);
              }}
            >
              <motion.div 
                animate={{ 
                  scale: activeMarkerId === marker.id ? 1.5 : 1,
                  backgroundColor: viewedMarkerIds.includes(marker.id) ? '#71717a' : '#f59e0b',
                  boxShadow: activeMarkerId === marker.id || !viewedMarkerIds.includes(marker.id) 
                    ? '0 0 12px rgba(245, 158, 11, 0.8)' 
                    : 'none'
                }}
                className="w-3 h-3 rounded-full border-2 border-black"
              />
              
              {/* Question Bubble Popout */}
              <AnimatePresence>
                {activeMarkerId === marker.id && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10, scale: 0.9 }}
                    animate={{ opacity: 1, y: -10, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.9 }}
                    className="absolute bottom-full left-1/2 -translate-x-1/2 mb-4 w-56 z-20"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <div className="bg-zinc-900/95 backdrop-blur-xl border border-white/10 rounded-2xl p-4 shadow-2xl">
                      <div className="flex items-center gap-2 mb-3">
                        <Sparkles size={14} className="text-amber-500" />
                        <span className="text-[10px] font-bold text-amber-500 uppercase tracking-widest">AI Suggested</span>
                      </div>
                      <div className="space-y-2">
                        {marker.questions.map((q, idx) => (
                          <button 
                            key={idx}
                            onClick={() => handleQuestionClick(q)}
                            className="w-full text-left p-2.5 rounded-lg bg-white/5 hover:bg-white/10 text-xs text-white/90 border border-white/5 transition-colors"
                          >
                            {q}
                          </button>
                        ))}
                      </div>
                      <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-zinc-900 border-r border-b border-white/10 rotate-45" />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>

        {/* Time Display */}
        <div className="flex justify-between text-[10px] text-white/40 font-mono">
          <span>{Math.floor(currentTime / 60)}:{String(currentTime % 60).padStart(2, '0')}</span>
          <span>2:00</span>
        </div>
      </div>
    </motion.div>
  );
}

function AIBottomSheet({ marker, question, onClose, onBackToVideo, onExploreMore }: any) {
  return (
    <>
      {/* Backdrop */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-black/40 backdrop-blur-sm z-30"
        onClick={onClose}
      />
      
      {/* Sheet Content */}
      <motion.div 
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", damping: 25, stiffness: 200 }}
        className="absolute bottom-0 left-0 right-0 h-[60%] bg-zinc-900 border-t border-white/10 rounded-t-[32px] z-40 p-6 flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-12 h-1 bg-white/20 rounded-full mx-auto mb-6" />
        
        <div className="flex items-start justify-between mb-4">
          <div className="space-y-1">
            <h3 className="text-amber-500 font-bold text-xs uppercase tracking-widest">AI Core Answer</h3>
            <p className="text-lg font-medium text-white/90 leading-snug">{question}</p>
          </div>
          <button onClick={onClose} className="p-2 bg-white/5 rounded-full"><X size={20} /></button>
        </div>

        <div className="flex-1 overflow-y-auto space-y-6">
          <div className="bg-amber-500/5 border border-amber-500/10 rounded-2xl p-4">
            <p className="text-base text-amber-100/90 leading-relaxed italic font-serif">
              "{marker.answer}"
            </p>
          </div>

          <div className="relative aspect-[16/9] rounded-2xl overflow-hidden group">
            <img src={marker.image} alt="Ref" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-black/20" />
            <div className="absolute bottom-3 left-3 flex gap-2">
              {marker.tags.map((tag: string) => (
                <span key={tag} className="px-2 py-1 bg-black/60 backdrop-blur-md rounded text-[10px] font-medium">{tag}</span>
              ))}
            </div>
          </div>

          <div className="space-y-3">
            <h4 className="text-[10px] font-bold text-white/30 uppercase tracking-widest">Follow-up Questions</h4>
            <div className="flex flex-wrap gap-2">
              <button className="px-4 py-2 bg-white/5 rounded-full text-xs border border-white/5 flex items-center gap-2">
                这种工艺还在流传吗？ <ArrowRight size={12} />
              </button>
              <button className="px-4 py-2 bg-white/5 rounded-full text-xs border border-white/5 flex items-center gap-2">
                我想看更多敦煌舞 <ArrowRight size={12} />
              </button>
            </div>
          </div>
        </div>

        <div className="pt-6 mt-auto flex gap-3">
          <button 
            onClick={onBackToVideo}
            className="flex-1 py-4 bg-zinc-800 rounded-2xl text-sm font-bold border border-white/5 flex items-center justify-center gap-2"
          >
            回到视频
          </button>
          <button 
            onClick={onExploreMore}
            className="flex-[1.5] py-4 bg-amber-500 text-black rounded-2xl text-sm font-bold flex items-center justify-center gap-2"
          >
            展开看看 <ExternalLink size={16} />
          </button>
        </div>
      </motion.div>
    </>
  );
}

function DeepContentPage({ marker, onBack }: any) {
  return (
    <motion.div 
      initial={{ x: "100%" }}
      animate={{ x: 0 }}
      exit={{ x: "100%" }}
      transition={{ type: "spring", damping: 30, stiffness: 250 }}
      className="absolute inset-0 bg-background z-50 flex flex-col"
    >
      {/* Header */}
      <div className="h-20 flex items-center px-4 pt-6 justify-between border-b border-white/5">
        <button onClick={onBack} className="p-2"><ChevronLeft size={24} /></button>
        <h2 className="font-serif text-lg tracking-widest">{marker.label}：深度解读</h2>
        <div className="w-10" />
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-8 space-y-10">
        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="w-1 h-4 bg-amber-500 rounded-full" />
            <h3 className="text-xl font-bold font-serif">AI 详细解释</h3>
          </div>
          <p className="text-white/80 leading-relaxed text-base font-serif">
            {marker.answer} 敦煌艺术是中国古代艺术的瑰宝，其舞蹈形态高度融合了西域乐舞与中原古典舞。莫高窟壁画中的舞姿，不仅是艺术的凝固，更是历史的见证。
            <br /><br />
            据《大唐西域记》记载，此类乐舞多用于宫廷盛宴，表现了丝绸之路上多元文化的碰撞与融合。舞者的每一个指法、每一个眼神，都经过了严格的程式化训练，具有极高的审美价值。
          </p>
        </section>

        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="w-1 h-4 bg-amber-500 rounded-full" />
            <h3 className="text-lg font-bold">相关视频推荐</h3>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[1, 2].map(i => (
              <div key={i} className="aspect-[3/4] bg-zinc-800 rounded-2xl overflow-hidden relative">
                <img src={`https://images.unsplash.com/photo-1550684848-fac1c5b4e853?w=400&auto=format&fit=crop&q=60&sig=${i}`} className="w-full h-full object-cover opacity-60" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Play size={32} className="text-white/40" />
                </div>
                <div className="absolute bottom-3 left-3 right-3 text-[10px] font-medium line-clamp-2">敦煌舞：千年神韵之美</div>
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="w-1 h-4 bg-amber-500 rounded-full" />
            <h3 className="text-lg font-bold">同主题专题</h3>
          </div>
          <div className="p-4 bg-gradient-to-r from-amber-900/40 to-zinc-900 border border-amber-500/20 rounded-2xl flex items-center justify-between">
            <div className="space-y-1">
              <p className="font-bold text-amber-200">丝路瑰宝：莫高窟数字艺术展</p>
              <p className="text-[10px] text-amber-200/60">已有 2.4w 人加入讨论</p>
            </div>
            <ChevronRight size={20} className="text-amber-500" />
          </div>
        </section>

        <section className="space-y-4 pb-12">
          <div className="flex items-center gap-2">
            <div className="w-1 h-4 bg-amber-500 rounded-full" />
            <h3 className="text-lg font-bold">线下体验 / 文化目的地</h3>
          </div>
          <div className="bg-zinc-900 border border-white/5 rounded-2xl overflow-hidden">
            <img src="https://images.unsplash.com/photo-1524397057410-1e775ed476f3?w=800&auto=format&fit=crop&q=60" className="w-full h-40 object-cover" />
            <div className="p-4 space-y-3">
              <div className="flex justify-between items-start">
                <h4 className="font-bold">甘肃 · 敦煌莫高窟</h4>
                <div className="flex items-center text-[10px] text-white/40"><MapPin size={10} /> 距离您 1,200km</div>
              </div>
              <p className="text-xs text-white/60 line-clamp-2">世界文化遗产，被誉为“东方卢浮宫”。这里保存了十六国至清代连续千年的艺术珍品。</p>
              <button className="w-full py-3 bg-white text-black rounded-xl text-xs font-bold">预约导览</button>
            </div>
          </div>
        </section>
      </div>
    </motion.div>
  );
}
