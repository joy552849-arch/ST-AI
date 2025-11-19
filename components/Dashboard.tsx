import React, { useState } from 'react';
import { useGlobalState } from '../context/GlobalStateContext';
import { generateImage } from '../services/geminiService';
import { GENERATION_COST } from '../config';
import { Wand2, Download, Trash2, Loader2, Image as ImageIcon, Layers } from 'lucide-react';

export const Dashboard = () => {
  const { currentUser, deductCredits, saveImage, generatedImages, deleteImage } = useGlobalState();
  const [prompt, setPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState('1:1');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState('');

  // Filter images for current user. In a real DB this would be done on backend.
  // Here we check if the image has a userId attached (added in GlobalState) or if it's just in local session.
  const userImages = generatedImages.filter((img: any) => img.userId === currentUser?.id);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setError('');

    if ((currentUser?.credits || 0) < GENERATION_COST && currentUser?.role !== 'admin') {
      setError('Insufficient credits. Please top up.');
      return;
    }

    setIsGenerating(true);
    try {
      const success = deductCredits(GENERATION_COST);
      if (!success && currentUser?.role !== 'admin') {
          throw new Error("Credit deduction failed");
      }

      const imageUrl = await generateImage({ prompt, aspectRatio });
      saveImage(imageUrl, prompt, aspectRatio);
      setPrompt(''); // Optional: Clear prompt on success
    } catch (err: any) {
      setError(err.message || 'Failed to generate image. Please try again.');
      // Refund technically should happen here if we were strict, but for sim simplicity we assume successful deduct = attempt made.
    } finally {
      setIsGenerating(false);
    }
  };

  const downloadImage = (url: string, id: string) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = `st-ai-${id}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      
      {/* Generator Section */}
      <div className="bg-dark-card border border-dark-border rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand-500/10 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2 pointer-events-none" />
        
        <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
          <Wand2 className="text-brand-500" />
          Create New Image
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
             <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Prompt</label>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="A cyberpunk cat exploring a neon city in the rain..."
                  className="w-full h-32 px-4 py-3 bg-dark-bg border border-dark-border rounded-xl focus:ring-2 focus:ring-brand-500 focus:border-transparent outline-none text-white resize-none transition-all placeholder-gray-600"
                />
             </div>
          </div>
          
          <div className="space-y-4">
             <div>
               <label className="block text-sm font-medium text-gray-300 mb-2">Aspect Ratio</label>
               <div className="grid grid-cols-2 gap-2">
                 {['1:1', '16:9', '9:16', '4:3'].map((ratio) => (
                   <button
                     key={ratio}
                     onClick={() => setAspectRatio(ratio)}
                     className={`px-4 py-2 rounded-lg border text-sm font-medium transition-all ${
                       aspectRatio === ratio
                         ? 'bg-brand-600 border-brand-500 text-white shadow-lg shadow-brand-600/20'
                         : 'bg-dark-bg border-dark-border text-gray-400 hover:border-brand-500/50 hover:text-gray-200'
                     }`}
                   >
                     {ratio}
                   </button>
                 ))}
               </div>
             </div>
             
             <button
              onClick={handleGenerate}
              disabled={isGenerating || !prompt.trim()}
              className="w-full h-12 bg-gradient-to-r from-brand-600 to-brand-500 hover:from-brand-500 hover:to-brand-400 text-white font-bold rounded-xl shadow-lg shadow-brand-600/30 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed mt-4"
             >
               {isGenerating ? (
                 <>
                   <Loader2 className="w-5 h-5 animate-spin" />
                   Dreaming...
                 </>
               ) : (
                 <>
                   <Wand2 className="w-5 h-5" />
                   Generate (1 Credit)
                 </>
               )}
             </button>
          </div>
        </div>
        
        {error && (
           <div className="mt-4 p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
             {error}
           </div>
        )}
      </div>

      {/* Gallery Section */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold text-white flex items-center gap-2">
            <ImageIcon className="text-gray-400" />
            Your Gallery
          </h3>
          <span className="text-sm text-gray-500">{userImages.length} creations</span>
        </div>

        {userImages.length === 0 ? (
          <div className="text-center py-20 bg-dark-card/30 rounded-2xl border border-dark-border border-dashed">
            <Layers className="w-12 h-12 text-gray-600 mx-auto mb-3" />
            <p className="text-gray-500">No images generated yet. Start dreaming above!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {userImages.map((img: any) => (
              <div key={img.id} className="group relative bg-dark-card rounded-xl overflow-hidden border border-dark-border shadow-lg transition-all hover:shadow-brand-900/20 hover:border-brand-500/30">
                 <div className="aspect-square relative overflow-hidden bg-gray-900">
                    <img 
                      src={img.url} 
                      alt={img.prompt} 
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-4">
                       <div className="flex items-center justify-between gap-2">
                          <button 
                            onClick={() => downloadImage(img.url, img.id)}
                            className="p-2 bg-white/10 hover:bg-white/20 backdrop-blur-md rounded-lg text-white transition-colors"
                            title="Download"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => deleteImage(img.id)}
                            className="p-2 bg-red-500/20 hover:bg-red-500/40 backdrop-blur-md rounded-lg text-red-200 transition-colors"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                       </div>
                    </div>
                 </div>
                 <div className="p-3">
                   <p className="text-xs text-gray-400 line-clamp-2" title={img.prompt}>{img.prompt}</p>
                   <div className="flex items-center justify-between mt-2">
                     <span className="text-[10px] uppercase tracking-wider text-gray-500">{img.aspectRatio}</span>
                     <span className="text-[10px] text-gray-600">{new Date(img.createdAt).toLocaleDateString()}</span>
                   </div>
                 </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};