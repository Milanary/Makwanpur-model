import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FileText, Play, ChevronLeft, Download, Share2, 
  Bookmark, Clock, Eye, MessageSquare, ThumbsUp 
} from 'lucide-react';

const ContentPage = ({ category, onBack }) => {
  const [selectedVideo, setSelectedVideo] = useState(null);

  const MOCK_VIDEOS = [
    { 
      id: 1, 
      title: `Introduction to ${category} Care`, 
      thumbnail: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?q=80&w=800&auto=format&fit=crop',
      duration: '12:45',
      views: '1.2k',
      date: '2 days ago',
      description: `This comprehensive guide covers the foundational principles of ${category} support within the Community Based Palliative Care model. We explore the initial assessment phase and the key psychological milestones for effective intervention.`
    },
    { 
      id: 2, 
      title: `Advanced Protocols for ${category} Engagement`, 
      thumbnail: 'https://images.unsplash.com/photo-1584515933487-779824d29309?q=80&w=800&auto=format&fit=crop',
      duration: '18:20',
      views: '850',
      date: '1 week ago',
      description: `Building on the introductory course, this module dives into complex case management and multi-disciplinary coordination strategies for ${category} care.`
    },
    { 
      id: 3, 
      title: `Community Resource Integration`, 
      thumbnail: 'https://images.unsplash.com/photo-1581056399748-184513685e86?q=80&w=800&auto=format&fit=crop',
      duration: '09:15',
      views: '2.4k',
      date: '3 weeks ago',
      description: `Learn how to leverage local community resources and volunteer networks to enhance the support system for the ${category} category.`
    },
    { 
      id: 4, 
      title: `Safety & Risk Mitigation`, 
      thumbnail: 'https://images.unsplash.com/photo-1581594693702-fbdc51b2763b?q=80&w=800&auto=format&fit=crop',
      duration: '15:30',
      views: '1.1k',
      date: '1 month ago',
      description: `Essential safety protocols and risk assessment training for field officers and volunteers working with the ${category} group.`
    }
  ];

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex-grow h-full bg-white overflow-y-auto"
    >
      {/* Navigation Header - Fixed at top */}
      <div className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100 p-6 px-12 flex items-center justify-between">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-slate-400 hover:text-sky-600 transition-colors group"
        >
          <div className="p-2 rounded-lg bg-slate-50 border border-slate-100 group-hover:border-sky-100 transition-all">
            <ChevronLeft size={20} />
          </div>
          <span className="text-sm font-black uppercase tracking-widest">Back to Map</span>
        </button>

        <div className="flex items-center gap-6">
          <div className="flex flex-col items-end">
            <span className="text-[10px] font-black text-sky-500 uppercase tracking-widest">{category} Suite</span>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Makwanpur Model</span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-12">
        
        {/* VIEW 1: VIDEO PLAYER (When a video is selected) */}
        <AnimatePresence mode="wait">
          {selectedVideo ? (
            <motion.div 
              key="player"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-12"
            >
              <div className="lg:col-span-2 space-y-8">
                {/* Main Player Area */}
                <div className="aspect-video bg-black rounded-[40px] overflow-hidden shadow-2xl relative group">
                  <img 
                    src={selectedVideo.thumbnail} 
                    className="w-full h-full object-cover opacity-60" 
                    alt="Player Backdrop"
                  />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <button className="w-24 h-24 rounded-full bg-sky-500 text-white flex items-center justify-center shadow-2xl shadow-sky-500/40 hover:scale-110 transition-transform">
                      <Play size={40} className="fill-white ml-2" />
                    </button>
                  </div>
                  {/* Mock Controls */}
                  <div className="absolute bottom-0 left-0 right-0 p-8 bg-gradient-to-t from-black/80 to-transparent">
                    <div className="h-1 w-full bg-white/20 rounded-full mb-6">
                       <div className="h-full w-1/3 bg-sky-500 rounded-full" />
                    </div>
                    <div className="flex items-center justify-between text-white text-xs font-black uppercase tracking-widest">
                       <span>{selectedVideo.duration} / Total Time</span>
                       <div className="flex gap-4">
                          <span>CC</span>
                          <span>HD</span>
                          <span>FULLSCREEN</span>
                       </div>
                    </div>
                  </div>
                </div>

                {/* Video Info Section */}
                <div className="bg-white rounded-[40px] p-10 border border-slate-100 shadow-sm">
                  <h1 className="text-3xl font-black text-slate-900 tracking-tighter mb-8 border-b border-slate-50 pb-8">
                    {selectedVideo.title}
                  </h1>
                  
                  <div className="space-y-6">
                     <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest">Description</h3>
                     <p className="text-slate-500 font-medium leading-loose">
                        {selectedVideo.description}
                     </p>
                  </div>
                </div>
              </div>

              {/* Sidebar: Up Next / Related */}
              <div className="space-y-6">
                <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest mb-6 px-2">Up Next</h3>
                {MOCK_VIDEOS.filter(v => v.id !== selectedVideo.id).map(video => (
                  <div 
                    key={video.id}
                    onClick={() => setSelectedVideo(video)}
                    className="flex gap-4 p-2 rounded-3xl hover:bg-slate-50 cursor-pointer transition-all group"
                  >
                    <div className="w-32 h-20 rounded-2xl overflow-hidden flex-shrink-0 relative">
                       <img src={video.thumbnail} className="w-full h-full object-cover" alt="Thumb" />
                       <div className="absolute inset-0 bg-black/20 group-hover:bg-black/0 transition-colors" />
                    </div>
                    <div className="flex flex-col justify-center gap-1">
                       <h4 className="text-[11px] font-black text-slate-900 leading-tight group-hover:text-sky-600 transition-colors">
                          {video.title}
                       </h4>
                       <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">
                          {video.duration} Duration
                       </span>
                    </div>
                  </div>
                ))}
                
                {/* Back to Library Button */}
                <button 
                  onClick={() => setSelectedVideo(null)}
                  className="w-full mt-8 p-6 rounded-[32px] border-2 border-dashed border-slate-200 text-slate-400 text-[10px] font-black uppercase tracking-widest hover:border-sky-500 hover:text-sky-600 transition-all"
                >
                  Return to Library
                </button>
              </div>
            </motion.div>
          ) : (
            /* VIEW 2: VIDEO LIBRARY (Grid) */
            <motion.div 
              key="library"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-16"
            >
              {/* Featured / Hero Section */}
              <section className="bg-slate-50 rounded-[50px] p-12 flex flex-col lg:flex-row items-center gap-12 border border-slate-100">
                <div className="flex-grow space-y-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-sky-600 flex items-center justify-center text-white shadow-xl shadow-sky-200">
                      <Play size={20} fill="currentColor" />
                    </div>
                    <span className="text-xs font-black text-slate-400 uppercase tracking-[0.3em]">Institutional Training</span>
                  </div>
                  <h1 className="text-6xl font-black text-slate-900 tracking-tighter leading-none mb-6">
                    Video Library
                  </h1>
                  <p className="text-xl text-slate-500 font-medium leading-relaxed max-w-xl">
                    Explore our collection of expert-led training sessions tailored for the {category} management framework.
                  </p>
                </div>
                
                {/* Document Card in Hero */}
                <div className="w-full lg:w-96 bg-white rounded-[40px] p-8 shadow-xl shadow-slate-200/50 border border-slate-50">
                   <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest mb-6">Associated Documents</h3>
                   <div className="space-y-4">
                      {[1, 2].map(i => (
                        <div key={i} className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-transparent hover:border-sky-100 hover:bg-white transition-all cursor-pointer group">
                           <div className="flex items-center gap-3">
                              <FileText size={18} className="text-sky-500" />
                              <span className="text-[10px] font-black text-slate-700 uppercase tracking-widest">Protocol_V{i}.pdf</span>
                           </div>
                           <Download size={14} className="text-slate-300 group-hover:text-sky-500 transition-colors" />
                        </div>
                      ))}
                   </div>
                </div>
              </section>

              {/* Video Grid */}
              <section>
                <div className="flex items-center justify-between mb-10 px-4">
                   <h2 className="text-2xl font-black text-slate-900 tracking-tight uppercase tracking-widest text-sm">All Training Modules</h2>
                   <div className="flex gap-2">
                      {['Recent', 'Popular', 'Official'].map(cat => (
                        <button key={cat} className="px-6 py-2 rounded-full border border-slate-100 text-[10px] font-black uppercase tracking-widest hover:border-sky-500 transition-all">
                           {cat}
                        </button>
                      ))}
                   </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                  {MOCK_VIDEOS.map(video => (
                    <div 
                      key={video.id}
                      onClick={() => setSelectedVideo(video)}
                      className="group cursor-pointer"
                    >
                      <div className="aspect-video rounded-[32px] overflow-hidden relative mb-4 shadow-xl shadow-slate-200/20">
                         <img 
                           src={video.thumbnail} 
                           className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                           alt={video.title}
                         />
                         <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-colors" />
                         <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30">
                               <Play size={20} className="text-white fill-white ml-1" />
                            </div>
                         </div>
                         <span className="absolute bottom-4 right-4 bg-black/80 backdrop-blur-md text-white text-[10px] font-black px-2 py-1 rounded-lg">
                            {video.duration}
                         </span>
                      </div>
                      <div className="px-2 space-y-1">
                        <h4 className="text-sm font-black text-slate-900 leading-tight group-hover:text-sky-600 transition-colors">
                          {video.title}
                        </h4>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                          {video.duration} Duration
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default ContentPage;
