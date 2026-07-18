import React, { useState, useEffect } from 'react';
import { useParams, Link, useLocation, useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Calendar, BookOpen, Compass, Printer, ArrowLeft, ArrowRight, CheckCircle, Globe } from 'lucide-react';

export const ReadingDetails = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  
  const [reading, setReading] = useState(null);
  const [loading, setLoading] = useState(true);
  const [language, setLanguage] = useState('en');
  const [translating, setTranslating] = useState(false);
  const [synthesizing, setSynthesizing] = useState(false);
  const [userProfile, setUserProfile] = useState(null);

  const palmSessionId = location.state?.palm_session_id || null;

  useEffect(() => {
    const fetchProfileAndReading = async () => {
      try {
        const profileRes = await api.get('/users/profile');
        setUserProfile(profileRes.data);
        
        const preferredLang = profileRes.data.preferred_language || 'en';
        setLanguage(preferredLang);
        
        const res = await api.get(`/readings/${id}`);
        setReading(res.data);
        
        if (preferredLang !== 'en') {
           handleTranslate(preferredLang, res.data);
        }
      } catch (err) {
        console.error("Failed to load details:", err);
      }
      setLoading(false);
    };

    fetchProfileAndReading();
  }, [id]);

  const handleTranslate = async (lang, currentReading = reading) => {
    setLanguage(lang);
    
    // Save preference to backend silently
    api.put('/users/profile', { preferred_language: lang }).catch(err => console.error(err));
    
    if (lang === 'en') {
       // Re-fetch the reading to restore English state
       setTranslating(true);
       try {
         const res = await api.get(`/readings/${id}`);
         setReading(res.data);
       } catch (err) {}
       setTranslating(false);
       return;
    }
    
    setTranslating(true);
    try {
      const res = await api.get(`/readings/${id}/translate?lang=${lang}`);
      
      setReading(prev => {
         const updated = { ...prev };
         
         // Apply translation to all nested structures
         if (res.data.generated_insights) updated.generated_insights = res.data.generated_insights;
         if (res.data.recommendations) updated.recommendations = res.data.recommendations;
         
         if (res.data.palm_insights && updated.palm_data) {
             updated.palm_data.insights = res.data.palm_insights;
         }
         if (res.data.tarot_insights && updated.tarot_data) {
             updated.tarot_data.insights = res.data.tarot_insights;
         }
         
         // Attach translated notifications temporarily for the view
         if (res.data.notifications) {
             updated.notifications = res.data.notifications;
         }
         
         return updated;
      });
    } catch (err) {
      console.error("Translation failed:", err);
    }
    setTranslating(false);
  };

  const handleSynthesize = async () => {
    if (!palmSessionId || !reading) return;
    setSynthesizing(true);
    try {
      const payload = {
        palm_session_id: palmSessionId,
        tarot_session_id: reading.id
      };
      const res = await api.post('/readings/synthesize', payload);
      navigate(`/readings/${res.data.id}`);
    } catch (err) {
      console.error("Synthesis error:", err);
    }
    setSynthesizing(false);
  };

  const [downloading, setDownloading] = useState(false);

  const handlePrint = async () => {
    setDownloading(true);
    try {
      const response = await api.get(`/readings/${id}/pdf?lang=${language}`, {
        responseType: 'blob'
      });
      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `reading_report_${id}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Failed to download PDF:", err);
      alert("Failed to download the reading report. Please make sure the session is complete.");
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[calc(screen-80px)] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-cosmic-purple border-t-cosmic-gold rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!reading) {
    return (
      <div className="max-w-md mx-auto px-6 py-24 text-center">
        <h2 className="text-2xl font-bold mb-4">Reading Not Found</h2>
        <p className="text-cosmic-dust mb-6 text-sm">The reading session ledger does not contain this ID, or access is restricted.</p>
        <Link to="/dashboard" className="btn-primary py-2.5 px-5 text-sm">Back to Dashboard</Link>
      </div>
    );
  }

  const insights = reading.generated_insights || {};
  const scoring = insights.scoring || {};
  
  // Dynamically get tabs from insights keys, excluding 'scoring'
  const insightKeys = Object.keys(insights).filter(key => key !== 'scoring');
  
  const palmInsights = reading.palm_data?.insights || {};
  const palmInsightKeys = Object.keys(palmInsights).filter(k => k !== 'scoring');

  const tarotInsights = reading.tarot_data?.insights || {};
  const tarotInsightKeys = Object.keys(tarotInsights).filter(k => k !== 'scoring');

  return (
    <>
    <div className="max-w-4xl mx-auto px-6 py-12 flex flex-col gap-8 print:hidden">
      {/* Back button & Action list */}
      <div className="flex items-center justify-between border-b border-cosmic-purple/30 pb-6 print:hidden">
        <Link to="/dashboard" className="flex items-center gap-1.5 text-cosmic-dust hover:text-white transition-colors text-sm font-semibold">
          <ArrowLeft className="w-4 h-4" />
          <span>Dashboard</span>
        </Link>
        <button 
          onClick={handlePrint}
          disabled={downloading}
          className="flex items-center gap-1.5 bg-cosmic-purple/30 hover:bg-cosmic-purple/40 border border-cosmic-purple/20 px-4 py-2 rounded-xl transition-all duration-200 disabled:opacity-50"
        >
          {downloading ? (
             <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
          ) : (
             <Printer className="w-4 h-4" />
          )}
          <span>{downloading ? 'Generating PDF...' : 'Download PDF Report'}</span>
        </button>
      </div>

      {/* Main Title Banner */}
      <div className="text-center md:text-left flex flex-col md:flex-row justify-between items-center gap-6 border-b border-cosmic-purple/20 pb-8">
        <div className="flex-1">
          <span className="text-xs text-cosmic-gold font-bold tracking-widest uppercase">
            {reading.reading_type} Insight Ledger
          </span>
          <div className="flex flex-col md:flex-row items-center gap-4">
            <h1 className="text-3xl md:text-4xl font-black font-serif mt-1 text-white print:text-black">
              Spiritual Alignment Report
            </h1>
            
            {/* Language Selector */}
            <div className="flex items-center gap-2 bg-cosmic-purple/20 border border-cosmic-purple/30 px-3 py-1.5 rounded-lg mt-2 md:mt-0 print:hidden">
              <Globe className="w-4 h-4 text-cosmic-gold" />
              <select 
                value={language} 
                onChange={(e) => handleTranslate(e.target.value)}
                disabled={translating}
                className="bg-transparent text-sm text-white focus:outline-none appearance-none cursor-pointer"
              >
                <option value="en">English</option>
                <option value="te">Telugu</option>
                <option value="hi">Hindi</option>
              </select>
            </div>
          </div>
          <p className="text-xs text-cosmic-dust mt-2 flex flex-wrap items-center gap-2 justify-center md:justify-start">
            <Calendar className="w-3.5 h-3.5" />
            <span>{new Date(reading.created_at).toLocaleDateString()}</span>
            {reading.palm_data?.hand_type && (
              <>
                <span>•</span>
                <span>Hand Type: {reading.palm_data.hand_type}</span>
              </>
            )}
            {reading.tarot_data?.spread_name && (
              <>
                <span>•</span>
                <span>Spread: {reading.tarot_data.spread_name}</span>
              </>
            )}
          </p>
        </div>

        {/* Global Insight Score display */}
        {scoring.overall_score && (
          <div className="glass-card px-6 py-4 flex flex-col items-center justify-center border-cosmic-gold/30">
            <span className="text-[10px] text-cosmic-dust uppercase font-bold tracking-wider">Alignment Score</span>
            <span className="text-3xl font-black text-cosmic-gold mt-1">
              {(scoring.overall_score * 100).toFixed(0)}%
            </span>
          </div>
        )}
      </div>

      {/* Inputs Overview panel */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Palm parameters */}
        {reading.palm_data && (
        <div className="glass-card p-5">
          <h3 className="text-base font-bold flex items-center gap-2 mb-3 text-white print:text-black">
            <Sparkles className="w-4 h-4 text-cosmic-gold" />
            <span>Palmistry Indicators</span>
          </h3>
          {reading.palm_data.image_url && (
              <img src={reading.palm_data.image_url} alt="Palm Scan" className="w-full h-32 object-cover rounded-lg mb-3 opacity-80 mix-blend-screen" />
          )}
          <ul className="text-sm text-cosmic-dust flex flex-col gap-2 print:text-black">
            <li className="flex justify-between border-b border-cosmic-purple/10 pb-1.5">
              <span>Hand Shape Element:</span>
              <span className="font-bold text-white print:text-black">{reading.palm_data?.hand_type}</span>
            </li>
            {reading.palm_data?.detected_lines?.life_line && (
            <li className="flex justify-between border-b border-cosmic-purple/10 pb-1.5">
              <span>Life Line Clarity:</span>
              <span className="font-bold text-white print:text-black">{reading.palm_data.detected_lines.life_line.length} / {reading.palm_data.detected_lines.life_line.clarity}</span>
            </li>
            )}
            {reading.palm_data?.detected_lines?.head_line && (
            <li className="flex justify-between">
              <span>Head Line Clarity:</span>
              <span className="font-bold text-white print:text-black">{reading.palm_data.detected_lines.head_line.length} / {reading.palm_data.detected_lines.head_line.clarity}</span>
            </li>
            )}
          </ul>
        </div>
        )}

        {/* Tarot parameters */}
        {reading.tarot_data && (
        <div className="glass-card p-5">
          <h3 className="text-base font-bold flex items-center gap-2 mb-3 text-white print:text-black">
            <BookOpen className="w-4 h-4 text-cosmic-gold" />
            <span>Tarot Draw Layout</span>
          </h3>
          <div className="flex flex-col gap-2">
            {reading.tarot_data?.cards_drawn?.map((c) => (
              <div key={c.position} className="flex justify-between items-center text-sm border-b border-cosmic-purple/10 pb-2 last:border-0 last:pb-0">
                <span className="font-medium text-white">
                  {c.position}. {c.name}
                </span>
                <span className="text-[10px] text-cosmic-dust uppercase border border-cosmic-purple/30 px-2 py-0.5 rounded-full">
                  {c.is_upright ? "Upright" : "Reversed"}
                </span>
              </div>
            ))}
          </div>
        </div>
        )}
      </div>

      {/* Insights detail sections */}
      <div className="flex flex-col gap-6">
        {insightKeys.map((key) => (
          <div key={key} className="glass-card p-6 md:p-8">
            <h3 className="text-xl font-bold mb-4 text-cosmic-gold uppercase tracking-wider">
              {key.replace(/_/g, ' ')}
            </h3>
            <div className="text-lg leading-relaxed text-gray-200 font-light whitespace-pre-wrap">
              {insights[key]}
            </div>
          </div>
        ))}
      </div>

      {/* Workflow Navigation */}
      <div>
        {reading.reading_type === 'Palmistry' && (
          <button 
            onClick={() => {
              sessionStorage.setItem('palm_session_id', reading.id);
              if (reading.palm_data?.hand_type) {
                sessionStorage.setItem('hand_type', reading.palm_data.hand_type);
              }
              navigate('/tarot/draw', { state: { palm_session_id: reading.id, hand_type: reading.palm_data?.hand_type } });
            }}
            className="btn-gold w-full md:w-auto py-4 px-8 flex items-center justify-center gap-2 mx-auto"
          >
            <span>Continue to Tarot Reading</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        )}
        
        {reading.reading_type === 'Tarot' && palmSessionId && (
          <button 
            onClick={handleSynthesize}
            disabled={synthesizing}
            className="btn-primary w-full md:w-auto py-4 px-8 flex items-center justify-center gap-2 mx-auto"
          >
            {synthesizing ? (
              <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            ) : (
              <>
                <span>Generate Combined AI Reading</span>
                <Sparkles className="w-5 h-5" />
              </>
            )}
          </button>
        )}
      </div>

      {/* Recommendations Panel */}
      {reading.recommendations && reading.recommendations.length > 0 && (
        <div className="mt-8 pt-8 border-t border-cosmic-purple/30">
          <h3 className="text-2xl font-bold font-serif mb-6 flex items-center gap-2 text-white print:text-black">
            <CheckCircle className="w-6 h-6 text-emerald-400" />
            <span>Smart Recommendations</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {reading.recommendations.map((rec, idx) => (
              <div key={idx} className="glass-card p-5 border-l-4 border-l-emerald-500 print:border-black flex flex-col h-full">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 mb-2 block print:text-black">{rec.category}</span>
                <p className="text-sm text-gray-200 leading-relaxed print:text-black">{rec.recommendation}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
    </>
  );
};
