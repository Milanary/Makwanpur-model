import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Play, ChevronLeft, FileText, Download } from 'lucide-react';
import { fetchContent, fileUrl } from '../utils/api';

const ContentPage = ({ category, onBack }) => {
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [selectedGallery, setSelectedGallery] = useState(null);
  const [activeLightboxImage, setActiveLightboxImage] = useState(null);
  const [resources, setResources] = useState([]);

  useEffect(() => {
    if (category) {
      fetchContent(category.id)
        .then(data => setResources(data || []))
        .catch(e => console.error("Failed to load resources", e));
      setSelectedVideo(null);
      setSelectedGallery(null);
      setActiveLightboxImage(null);
    }
  }, [category]);

  useEffect(() => {
    setActiveLightboxImage(null);
  }, [selectedGallery]);

  const videos = resources.filter(r => r.type === 'video' || !r.type);
  const documents = resources.filter(r => r.type === 'document');
  const galleries = resources.filter(r => r.type === 'gallery');

  const getGalleryImages = (gallery) => {
    try {
      const urls = JSON.parse(gallery.file_url);
      return Array.isArray(urls) ? urls : [];
    } catch {
      return [];
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex-grow h-full bg-white overflow-y-auto"
    >
      <div className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100 p-6 px-12 flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-slate-400 hover:text-sky-600 transition-colors group"
        >
          <div className="p-2 rounded-lg bg-slate-50 border border-slate-100 group-hover:border-sky-100 transition-all">
            <ChevronLeft size={20} />
          </div>
          <span className="text-sm font-black uppercase tracking-widest font-sans">Back to Map</span>
        </button>
        <div>
          <span className="text-xs font-black text-indigo-500 uppercase tracking-widest">{category.title}</span>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-12">
        <AnimatePresence mode="wait">
          {selectedGallery ? (
            (() => {
              const imgs = getGalleryImages(selectedGallery);
              return (
                <motion.div
                  key="gallery-viewer"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-12 animate-fade-in"
                >
                  <div className="flex items-center justify-between border-b border-slate-50 pb-6">
                    <button
                      onClick={() => setSelectedGallery(null)}
                      className="flex items-center gap-2 text-slate-400 hover:text-sky-600 transition-colors group"
                    >
                      <div className="p-2 rounded-lg bg-slate-50 border border-slate-100 group-hover:border-sky-100 transition-all">
                        <ChevronLeft size={20} />
                      </div>
                      <span className="text-sm font-black uppercase tracking-widest font-sans">Return to Library</span>
                    </button>
                    <div>
                      <span className="text-xs font-black text-rose-500 uppercase tracking-widest font-sans">Album / {imgs.length} Photos</span>
                    </div>
                  </div>

                  <section className="bg-slate-50 rounded-[40px] p-10 border border-slate-100 flex flex-col items-start gap-4">
                    <h1 className="text-4xl font-black text-slate-900 tracking-tighter leading-none font-display">
                      {selectedGallery.title}
                    </h1>
                    <p className="text-slate-500 font-medium leading-relaxed max-w-2xl font-sans font-semibold">
                      {selectedGallery.description || 'No description provided.'}
                    </p>
                  </section>

                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {imgs.map((imgUrl, idx) => (
                      <div
                        key={idx}
                        onClick={() => setActiveLightboxImage(imgUrl)}
                        className="group aspect-square bg-slate-100 rounded-[32px] overflow-hidden shadow-sm hover:shadow-xl hover:scale-[1.02] active:scale-95 transition-all duration-300 border border-slate-200/60 cursor-zoom-in relative"
                      >
                        <img
                          src={fileUrl(imgUrl)}
                          alt={`${selectedGallery.title} - ${idx + 1}`}
                          className="w-full h-full object-cover select-none"
                        />
                      </div>
                    ))}
                  </div>

                  <AnimatePresence>
                    {activeLightboxImage && (
                      <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setActiveLightboxImage(null)}
                        className="fixed inset-0 z-[100] bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-6 cursor-zoom-out"
                      >
                        <button
                          onClick={() => setActiveLightboxImage(null)}
                          className="absolute top-6 right-6 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 flex items-center justify-center text-white text-lg font-bold transition-all shadow-lg backdrop-blur-sm"
                        >
                          ✕
                        </button>
                        <motion.img
                          initial={{ scale: 0.95 }}
                          animate={{ scale: 1 }}
                          exit={{ scale: 0.95 }}
                          src={fileUrl(activeLightboxImage)}
                          alt="Lightbox"
                          className="max-w-full max-h-full object-contain rounded-2xl shadow-2xl"
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              );
            })()
          ) : selectedVideo ? (
            <motion.div
              key="player"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-12"
            >
              <div className="lg:col-span-2 space-y-8">
                <div className="aspect-video bg-black rounded-[40px] overflow-hidden shadow-2xl relative">
                  <video
                    src={fileUrl(selectedVideo.file_url)}
                    controls
                    autoPlay
                    className="w-full h-full object-cover"
                  />
                </div>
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
              <div className="space-y-6">
                <button
                  onClick={() => setSelectedVideo(null)}
                  className="w-full p-6 rounded-[32px] border-2 border-dashed border-slate-200 text-slate-400 text-[10px] font-black uppercase tracking-widest hover:border-sky-500 hover:text-sky-600 transition-all"
                >
                  Return to Library
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="library"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-16"
            >
              <section className="bg-slate-50 rounded-[50px] p-12 flex flex-col items-start gap-6 border border-slate-100">
                <h1 className="text-6xl font-black text-slate-900 tracking-tighter leading-none mb-2">
                  {category.title}
                </h1>
                <p className="text-xl text-slate-500 font-medium leading-relaxed max-w-xl">
                  Explore training videos, photo galleries, and related resource documents for this category.
                </p>
              </section>

              {resources.length === 0 && (
                <p className="text-slate-400 font-bold uppercase tracking-widest text-center py-20">No resources uploaded yet.</p>
              )}

              {videos.length > 0 && (
                <section className="space-y-8">
                  <h2 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                     <div className="w-1.5 h-6 bg-emerald-500 rounded-full" />
                     Training Videos
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {videos.map(video => (
                      <div
                        key={video.id}
                        onClick={() => setSelectedVideo(video)}
                        className="group cursor-pointer"
                      >
                        <div className="aspect-video bg-slate-900 rounded-[32px] overflow-hidden relative mb-4 shadow-xl shadow-slate-200/20">
                           <div className="absolute inset-0 flex items-center justify-center">
                              <div className="w-14 h-14 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center border border-white/30">
                                 <Play size={20} className="text-white fill-white ml-1" />
                              </div>
                           </div>
                        </div>
                        <div className="px-2 space-y-1">
                          <h4 className="text-sm font-black text-slate-900 leading-tight group-hover:text-sky-600 transition-colors">
                            {video.title}
                          </h4>
                          {video.location_name && (
                            <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest block">
                              {video.location_name}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {galleries.length > 0 && (
                <section className="space-y-8 pt-8">
                  <h2 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                     <div className="w-1.5 h-6 bg-rose-500 rounded-full" />
                     Photo Galleries
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {galleries.map(gallery => {
                      const imgs = getGalleryImages(gallery);
                      const previewUrl = imgs[0] || '';
                      return (
                        <div
                          key={gallery.id}
                          onClick={() => setSelectedGallery(gallery)}
                          className="group cursor-pointer"
                        >
                          <div className="aspect-video bg-slate-900 rounded-[32px] overflow-hidden relative mb-4 shadow-xl shadow-slate-200/20 border border-slate-100 flex items-center justify-center">
                            {previewUrl ? (
                              <img
                                src={fileUrl(previewUrl)}
                                alt={gallery.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              />
                            ) : (
                              <div className="text-slate-500 text-xs font-bold uppercase font-sans">No Images</div>
                            )}
                            <div className="absolute top-4 right-4 bg-slate-950/80 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-black uppercase text-white tracking-widest border border-white/10 shadow-sm font-sans">
                              {imgs.length} Photos
                            </div>
                          </div>
                          <div className="px-2 space-y-1">
                            <h4 className="text-sm font-black text-slate-900 leading-tight group-hover:text-rose-600 transition-colors font-sans">
                              {gallery.title}
                            </h4>
                            {gallery.location_name && (
                              <span className="text-[10px] font-black text-rose-500 uppercase tracking-widest block font-sans">
                                {gallery.location_name}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {documents.length > 0 && (
                <section className="space-y-8 pt-8">
                  <h2 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                     <div className="w-1.5 h-6 bg-indigo-500 rounded-full" />
                     Related Documents
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {documents.map(doc => (
                      <div
                        key={doc.id}
                        onClick={() => window.open(fileUrl(doc.file_url), '_blank')}
                        className="group bg-white border border-slate-200 hover:border-indigo-500 hover:shadow-lg rounded-[32px] p-6 flex flex-col justify-between gap-6 cursor-pointer transition-all font-sans"
                      >
                        <div className="flex gap-4 items-start">
                          <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center shrink-0">
                            <FileText size={24} />
                          </div>
                          <div className="space-y-1">
                            <h4 className="text-sm font-black text-slate-900 leading-tight group-hover:text-indigo-600 transition-colors">
                              {doc.title}
                            </h4>
                            <p className="text-xs text-slate-400 font-medium leading-relaxed line-clamp-2">
                              {doc.description || 'No description provided.'}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center justify-between border-t border-slate-50 pt-4 mt-auto">
                          {doc.location_name ? (
                            <span className="text-[9px] font-black text-indigo-500 uppercase tracking-wider">
                              {doc.location_name}
                            </span>
                          ) : (
                            <span />
                          )}
                          <div className="flex items-center gap-1.5 text-[10px] font-black uppercase text-indigo-600 tracking-wider">
                            <Download size={14} /> View File
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default ContentPage;
