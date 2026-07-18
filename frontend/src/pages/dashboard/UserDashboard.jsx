import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../../contexts/AuthContext';
import api from '../../utils/api';
import { motion } from 'framer-motion';
import { 
  Sparkles, History, Compass, Settings, AlertCircle, 
  ChevronRight, Calendar, User, UserPlus
} from 'lucide-react';
import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';
import { Radar } from 'react-chartjs-2';

ChartJS.register(
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend
);

export const UserDashboard = () => {
  const { user, setUser } = useContext(AuthContext);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editingProfile, setEditingProfile] = useState(false);
  
  // Profile Form States
  const [fullName, setFullName] = useState(user?.full_name || 'Mystic Soul');
  const [ageGroup, setAgeGroup] = useState(user?.age_group || '25-34');
  const [interests, setInterests] = useState(user?.interests || []);
  const [goals, setGoals] = useState(user?.spiritual_goals || []);
  const [newInterest, setNewInterest] = useState('');
  const [newGoal, setNewGoal] = useState('');

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const res = await api.get('/readings/history');
        setHistory(res.data);
      } catch (err) {
        console.error("Error fetching readings history:", err);
      }
      setLoading(false);
    };

    fetchDashboardData();
  }, []);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      const res = await api.put('/users/profile', {
        full_name: fullName,
        age_group: ageGroup,
        interests,
        spiritual_goals: goals
      });
      setUser(res.data);
      setEditingProfile(false);
    } catch (err) {
      console.error("Failed to update profile:", err);
    }
  };

  const addInterest = () => {
    if (newInterest.trim() && !interests.includes(newInterest.trim())) {
      setInterests([...interests, newInterest.trim()]);
      setNewInterest('');
    }
  };

  const addGoal = () => {
    if (newGoal.trim() && !goals.includes(newGoal.trim())) {
      setGoals([...goals, newGoal.trim()]);
      setNewGoal('');
    }
  };

  const removeInterest = (index) => {
    setInterests(interests.filter((_, i) => i !== index));
  };

  const removeGoal = (index) => {
    setGoals(goals.filter((_, i) => i !== index));
  };

  // Compile average scores from history for the radar plot
  const getRadarData = () => {
    const defaultScores = [0.8, 0.8, 0.8, 0.8, 0.8];
    if (history.length === 0) {
      return defaultScores;
    }
    
    let palmConf = 0, tarotRel = 0, persAlign = 0, ctxRel = 0, consist = 0;
    history.forEach(session => {
      const scoring = session.generated_insights?.scoring || {};
      palmConf += scoring.palm_confidence || 0.8;
      tarotRel += scoring.tarot_relevance || 0.8;
      persAlign += scoring.personality_alignment || 0.8;
      ctxRel += scoring.context_relevance || 0.8;
      consist += scoring.consistency || 0.8;
    });

    const len = history.length;
    return [
      palmConf / len,
      tarotRel / len,
      persAlign / len,
      ctxRel / len,
      consist / len
    ];
  };

  const radarData = {
    labels: ['Palm Confidence', 'Tarot Relevance', 'Personality Alignment', 'Context Relevance', 'Consistency'],
    datasets: [
      {
        label: 'Averages',
        data: getRadarData(),
        backgroundColor: 'rgba(122, 34, 196, 0.2)',
        borderColor: '#7a22c4',
        borderWidth: 2,
        pointBackgroundColor: '#e0b230',
        pointBorderColor: '#fff',
      },
    ],
  };

  const radarOptions = {
    scales: {
      r: {
        angleLines: { color: 'rgba(255, 255, 255, 0.1)' },
        grid: { color: 'rgba(255, 255, 255, 0.1)' },
        pointLabels: { color: '#a083db', font: { size: 11 } },
        ticks: { display: false, stepSize: 0.2 },
        min: 0,
        max: 1
      }
    },
    plugins: {
      legend: { display: false }
    }
  };

  if (loading) {
    return (
      <div className="min-h-[calc(screen-80px)] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-cosmic-purple border-t-cosmic-gold rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Col 1: Profile & Preferences */}
      <div className="lg:col-span-1 flex flex-col gap-6">
        <div className="glass-card p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold flex items-center gap-2 text-white">
              <User className="w-5 h-5 text-cosmic-gold" />
              <span>Soul Profile</span>
            </h3>
            <button 
              onClick={() => setEditingProfile(!editingProfile)}
              className="text-cosmic-dust hover:text-white transition-colors"
            >
              <Settings className="w-5 h-5" />
            </button>
          </div>

          {editingProfile ? (
            <form onSubmit={handleUpdateProfile} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-cosmic-gold uppercase">Full Name</label>
                <input 
                  type="text" 
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="glass-input text-sm py-2"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-cosmic-gold uppercase">Age Group</label>
                <select 
                  value={ageGroup}
                  onChange={(e) => setAgeGroup(e.target.value)}
                  className="glass-input text-sm py-2 bg-cosmic-dark"
                >
                  <option value="Under 18">Under 18</option>
                  <option value="18-24">18-24</option>
                  <option value="25-34">25-34</option>
                  <option value="35-44">35-44</option>
                  <option value="45+">45+</option>
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-cosmic-gold uppercase">Interests</label>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    value={newInterest}
                    onChange={(e) => setNewInterest(e.target.value)}
                    placeholder="e.g. Meditation"
                    className="glass-input text-sm py-1.5 flex-1"
                  />
                  <button type="button" onClick={addInterest} className="btn-primary py-1 px-3 text-xs">+</button>
                </div>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {interests.map((item, idx) => (
                    <span key={idx} className="bg-cosmic-purple/40 text-cosmic-dust border border-cosmic-purple/30 px-2 py-0.5 rounded text-xs flex items-center gap-1">
                      {item}
                      <button type="button" onClick={() => removeInterest(idx)} className="text-red-400 font-bold">×</button>
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-bold text-cosmic-gold uppercase">Spiritual Goals</label>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    value={newGoal}
                    onChange={(e) => setNewGoal(e.target.value)}
                    placeholder="e.g. Career Growth"
                    className="glass-input text-sm py-1.5 flex-1"
                  />
                  <button type="button" onClick={addGoal} className="btn-primary py-1 px-3 text-xs">+</button>
                </div>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {goals.map((item, idx) => (
                    <span key={idx} className="bg-cosmic-purple/40 text-cosmic-dust border border-cosmic-purple/30 px-2 py-0.5 rounded text-xs flex items-center gap-1">
                      {item}
                      <button type="button" onClick={() => removeGoal(idx)} className="text-red-400 font-bold">×</button>
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex gap-4 mt-2">
                <button type="submit" className="btn-gold py-2 px-4 text-xs flex-1">Save Profile</button>
                <button type="button" onClick={() => setEditingProfile(false)} className="btn-secondary py-2 px-4 text-xs flex-1">Cancel</button>
              </div>
            </form>
          ) : (
            <div className="flex flex-col gap-4 text-sm text-cosmic-dust">
              <div>
                <span className="text-xs text-cosmic-gold block uppercase font-bold">Full Name</span>
                <span className="text-white text-base font-semibold">{user?.full_name}</span>
              </div>
              <div>
                <span className="text-xs text-cosmic-gold block uppercase font-bold">Age Group</span>
                <span className="text-white">{user?.age_group}</span>
              </div>
              <div>
                <span className="text-xs text-cosmic-gold block uppercase font-bold">Interests</span>
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  {user?.interests?.length > 0 ? (
                    user.interests.map((item, idx) => (
                      <span key={idx} className="bg-cosmic-purple/30 border border-cosmic-purple/20 px-2 py-0.5 rounded text-xs">
                        {item}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs italic text-cosmic-dust/60">No interests configured.</span>
                  )}
                </div>
              </div>
              <div>
                <span className="text-xs text-cosmic-gold block uppercase font-bold">Spiritual Goals</span>
                <div className="flex flex-wrap gap-1.5 mt-1.5">
                  {user?.spiritual_goals?.length > 0 ? (
                    user.spiritual_goals.map((item, idx) => (
                      <span key={idx} className="bg-cosmic-purple/30 border border-cosmic-purple/20 px-2 py-0.5 rounded text-xs">
                        {item}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs italic text-cosmic-dust/60">No goals configured.</span>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Radar scoring card */}
        <div className="glass-card p-6 flex flex-col items-center">
          <h4 className="text-lg font-bold mb-4 self-start flex items-center gap-2">
            <Compass className="w-5 h-5 text-cosmic-gold" />
            <span>Trait Scopes</span>
          </h4>
          <div className="w-full max-w-[250px] aspect-square">
            <Radar data={radarData} options={radarOptions} />
          </div>
        </div>
      </div>

      {/* Col 2 & 3: Readings hub & History logs */}
      <div className="lg:col-span-2 flex flex-col gap-6">
        {/* Quick launch banner */}
        <div className="glass-card p-8 bg-gradient-to-r from-cosmic-purple/20 to-cosmic-violet/20 border-cosmic-violet/30 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl font-bold mb-2 flex items-center gap-2">
              <Sparkles className="w-6 h-6 text-cosmic-gold" />
              <span>Begin a New Reading</span>
            </h2>
            <p className="text-cosmic-dust text-sm max-w-md">
              Start by uploading your palm image or draw from our virtual tarot decks to synthesize your unified cosmic guidance report.
            </p>
          </div>
          <Link to="/palm/upload" className="btn-gold whitespace-nowrap">
            Launch Interface
          </Link>
        </div>

        {/* History timeline log list */}
        <div className="glass-card p-6">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
            <History className="w-5 h-5 text-cosmic-gold" />
            <span>Reading History</span>
          </h3>

          {history.length > 0 ? (
            <div className="flex flex-col gap-4">
              {history.map((session) => (
                <div 
                  key={session.id} 
                  className="bg-cosmic-purple/10 border border-cosmic-purple/20 p-4 rounded-xl flex items-center justify-between hover:bg-cosmic-purple/20 transition-all duration-200"
                >
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-cosmic-purple/30 rounded-xl">
                      <Sparkles className="w-6 h-6 text-cosmic-gold" />
                    </div>
                    <div>
                      <h4 className="font-bold text-white text-base">
                        {session.tarot_data?.spread_name || "Synthesized Insight Report"}
                      </h4>
                      <p className="text-xs text-cosmic-dust flex items-center gap-1 mt-1">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>{new Date(session.created_at).toLocaleDateString()}</span>
                        <span>•</span>
                        <span>Hand: {session.palm_data?.hand_type || "Water"}</span>
                      </p>
                    </div>
                  </div>
                  <Link 
                    to={`/readings/${session.id}`} 
                    className="text-cosmic-gold hover:text-white flex items-center gap-1.5 text-sm font-semibold transition-colors"
                  >
                    <span>View Report</span>
                    <ChevronRight className="w-4 h-4" />
                  </Link>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-16 text-cosmic-dust">
              <AlertCircle className="w-12 h-12 text-cosmic-gold/40 mx-auto mb-4" />
              <p className="text-lg font-medium mb-1">Your spiritual ledger is empty</p>
              <p className="text-sm max-w-sm mx-auto mb-6">Create your first synthesized palmistry and tarot report to begin tracking insights.</p>
              <Link to="/palm/upload" className="btn-secondary px-5 py-2.5 text-sm">Start Reading</Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
