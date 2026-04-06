import { useState, useEffect } from 'react';
import api, { aiService } from '../services/api';

const TOPIC_VIDEOS_CACHE = {};

export const TopicEnhancements = ({ topicName, domainName, difficulty }) => {
  const [videos, setVideos] = useState([]);
  const [aiInsight, setAiInsight] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEnhancements = async () => {
      setLoading(true);
      try {
        // 1. Fetch YouTube Videos (cached if already fetched)
        if (TOPIC_VIDEOS_CACHE[topicName]) {
          setVideos(TOPIC_VIDEOS_CACHE[topicName]);
        } else {
          try {
            const ytResponse = await api.get('/recommendations/youtube/search', {
              params: { topic: topicName }
            });
            const vids = ytResponse.data.data || [];
            setVideos(vids);
            TOPIC_VIDEOS_CACHE[topicName] = vids;
          } catch (e) { console.warn('YT fetch failed in component:', e.message); }
        }

        // 2. Fetch AI RAG Insight
        try {
          const aiResponse = await aiService.getExplanation(
            domainName,
            difficulty,
            `Explain the concept of ${topicName} in depth.`,
            'N/A',
            'N/A'
          );
          setAiInsight(aiResponse.data);
        } catch (e) { console.warn('AI Insight failed in component:', e.message); }

      } catch (err) {
        console.error('Enhancements fetch failed:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchEnhancements();
  }, [topicName, domainName, difficulty]);

  if (loading) return (
    <div className="animate-pulse space-y-4 pt-6">
      <div className="h-4 bg-white/5 rounded w-1/3"></div>
      <div className="flex gap-4">
        <div className="w-20 h-12 bg-white/5 rounded-xl"></div>
        <div className="flex-1 space-y-2">
          <div className="h-3 bg-white/5 rounded w-full"></div>
          <div className="h-3 bg-white/5 rounded w-2/3"></div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="mt-8 pt-8 border-t border-white/5 space-y-8">
      {/* YouTube Section */}
      {videos.length > 0 && (
        <div className="space-y-4">
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Guided Video Support</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {videos.map((video, vIdx) => (
              <a 
                key={vIdx}
                href={`https://www.youtube.com/watch?v=${video.videoId}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-4 p-3 bg-white/5 rounded-2xl hover:bg-white/10 border border-white/5 transition-all group/yt"
              >
                <div className="w-16 h-10 rounded-lg overflow-hidden relative shrink-0">
                  <img src={video.thumbnail} alt={video.title} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover/yt:opacity-100 transition-opacity">
                    <span className="text-white text-[10px]">▶</span>
                  </div>
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-black text-white truncate leading-tight group-hover/yt:text-rose-400 transition-colors uppercase">{video.title}</p>
                  <p className="text-[9px] font-bold text-slate-500 truncate mt-1">{video.channel}</p>
                </div>
              </a>
            ))}
          </div>
        </div>
      )}

      {/* AI Insight Section */}
      {aiInsight && (
        <div className="space-y-4">
          <p className="text-[10px] font-black text-violet-500 uppercase tracking-[0.3em]">AI RAG Insight Node</p>
          <div className="p-6 bg-violet-600/5 rounded-[1.5rem] border border-violet-500/20 relative overflow-hidden">
            <p className="text-xs text-slate-300 leading-relaxed font-bold relative z-10">{aiInsight.explanation}</p>
            {aiInsight.keyConcepts && (
              <div className="flex flex-wrap gap-2 mt-4 relative z-10">
                {aiInsight.keyConcepts.map((concept, cIdx) => (
                  <span key={cIdx} className="px-3 py-1 bg-white/5 text-[9px] font-black text-violet-400 uppercase rounded-lg border border-white/5">
                    {concept}
                  </span>
                ))}
              </div>
            )}
            <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
              <span className="text-4xl font-black">AI</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
