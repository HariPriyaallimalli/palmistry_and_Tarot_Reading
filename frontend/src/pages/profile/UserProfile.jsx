import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import { User, Mail, Camera, Save, AlertCircle, CheckCircle } from 'lucide-react';
import api from '../../utils/api';

export const UserProfile = () => {
  const { user, setUser } = useAuth();
  
  const [formData, setFormData] = useState({
    full_name: '',
    age_group: '',
    interests: '',
    spiritual_goals: '',
    date_of_birth: '',
    time_of_birth: '',
    gender: '',
    country: '',
    city: '',
    occupation: '',
    education: '',
    relationship_status: '',
    main_concern: '',
    additional_notes: '',
    preferred_language: 'en',
  });
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await api.get('/users/profile');
        const p = res.data;
        setFormData({
          full_name: p.full_name || '',
          age_group: p.age_group || '',
          interests: p.interests ? p.interests.join(', ') : '',
          spiritual_goals: p.spiritual_goals ? p.spiritual_goals.join(', ') : '',
          date_of_birth: p.date_of_birth || '',
          time_of_birth: p.time_of_birth || '',
          gender: p.gender || '',
          country: p.country || '',
          city: p.city || '',
          occupation: p.occupation || '',
          education: p.education || '',
          relationship_status: p.relationship_status || '',
          main_concern: p.main_concern || '',
          additional_notes: p.additional_notes || '',
          preferred_language: p.preferred_language || 'en',
        });
      } catch (err) {
        setMessage({ type: 'error', text: 'Failed to load profile data.' });
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: '', text: '' });
    
    try {
      const payload = {
        full_name: formData.full_name,
        age_group: formData.age_group,
        interests: formData.interests.split(',').map(s => s.trim()).filter(Boolean),
        spiritual_goals: formData.spiritual_goals.split(',').map(s => s.trim()).filter(Boolean),
        date_of_birth: formData.date_of_birth,
        time_of_birth: formData.time_of_birth,
        gender: formData.gender,
        country: formData.country,
        city: formData.city,
        occupation: formData.occupation,
        education: formData.education,
        relationship_status: formData.relationship_status,
        main_concern: formData.main_concern,
        additional_notes: formData.additional_notes,
        preferred_language: formData.preferred_language,
      };
      
      const res = await api.put('/users/profile', payload);
      setUser(res.data);
      setMessage({ type: 'success', text: 'Profile updated successfully!' });
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.detail || 'Failed to update profile.' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="text-gray-400">Loading profile...</div>;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="space-y-6 max-w-4xl"
    >
      <h1 className="text-3xl font-bold text-gray-100">Profile Settings</h1>
      <p className="text-gray-400">Manage your personal information and preferences.</p>

      {message.text && (
        <div className={`p-4 rounded-xl flex items-center space-x-3 text-sm ${
          message.type === 'success' ? 'bg-emerald-900/30 text-emerald-400 border border-emerald-500/30' : 'bg-rose-900/30 text-rose-400 border border-rose-500/30'
        }`}>
          {message.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
          <span>{message.text}</span>
        </div>
      )}

      <div className="glass-panel p-8 rounded-xl border border-purple-900/30">
        <form onSubmit={handleSubmit} className="space-y-8">
          
          {/* Avatar Section */}
          <div className="flex items-center space-x-6">
            <div className="relative">
              <div className="w-24 h-24 rounded-full bg-gradient-to-r from-purple-600 to-indigo-600 flex items-center justify-center text-3xl text-white font-bold">
                {formData.full_name ? formData.full_name.charAt(0).toUpperCase() : '?'}
              </div>
              <button 
                type="button"
                className="absolute bottom-0 right-0 p-2 bg-purple-900 rounded-full border border-purple-500/50 hover:bg-purple-800 transition-colors"
              >
                <Camera className="w-4 h-4 text-purple-200" />
              </button>
            </div>
            <div>
              <h3 className="text-lg font-medium text-gray-200">Profile Photo</h3>
              <p className="text-sm text-gray-400 mt-1">Avatar upload is a work in progress.</p>
            </div>
          </div>

          {/* Form Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="full_name" className="block text-sm font-medium text-gray-300 mb-2">
                Full Name
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-gray-500" />
                </div>
                <input
                  type="text"
                  id="full_name"
                  name="full_name"
                  value={formData.full_name}
                  onChange={handleChange}
                  className="block w-full pl-10 pr-3 py-3 border border-purple-900/30 rounded-lg bg-black/40 text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                />
              </div>
            </div>

            <div>
              <label htmlFor="age_group" className="block text-sm font-medium text-gray-300 mb-2">
                Age Group
              </label>
              <select
                id="age_group"
                name="age_group"
                value={formData.age_group}
                onChange={handleChange}
                className="block w-full px-3 py-3 border border-purple-900/30 rounded-lg bg-black/40 text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
              >
                <option value="">Select Age Group</option>
                <option value="18-24">18-24</option>
                <option value="25-34">25-34</option>
                <option value="35-44">35-44</option>
                <option value="45+">45+</option>
              </select>
            </div>

            <div>
              <label htmlFor="date_of_birth" className="block text-sm font-medium text-gray-300 mb-2">Date of Birth</label>
              <input type="date" id="date_of_birth" name="date_of_birth" value={formData.date_of_birth} onChange={handleChange} className="block w-full p-3 border border-purple-900/30 rounded-lg bg-black/40 text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all" />
            </div>

            <div>
              <label htmlFor="time_of_birth" className="block text-sm font-medium text-gray-300 mb-2">Time of Birth (Optional)</label>
              <input type="time" id="time_of_birth" name="time_of_birth" value={formData.time_of_birth} onChange={handleChange} className="block w-full p-3 border border-purple-900/30 rounded-lg bg-black/40 text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all" />
            </div>

            <div>
              <label htmlFor="gender" className="block text-sm font-medium text-gray-300 mb-2">Gender</label>
              <input type="text" id="gender" name="gender" value={formData.gender} onChange={handleChange} className="block w-full p-3 border border-purple-900/30 rounded-lg bg-black/40 text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all" />
            </div>

            <div>
              <label htmlFor="country" className="block text-sm font-medium text-gray-300 mb-2">Country</label>
              <input type="text" id="country" name="country" value={formData.country} onChange={handleChange} className="block w-full p-3 border border-purple-900/30 rounded-lg bg-black/40 text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all" />
            </div>
            
            <div>
              <label htmlFor="city" className="block text-sm font-medium text-gray-300 mb-2">City</label>
              <input type="text" id="city" name="city" value={formData.city} onChange={handleChange} className="block w-full p-3 border border-purple-900/30 rounded-lg bg-black/40 text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all" />
            </div>

            <div>
              <label htmlFor="occupation" className="block text-sm font-medium text-gray-300 mb-2">Occupation</label>
              <input type="text" id="occupation" name="occupation" value={formData.occupation} onChange={handleChange} className="block w-full p-3 border border-purple-900/30 rounded-lg bg-black/40 text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all" />
            </div>

            <div>
              <label htmlFor="education" className="block text-sm font-medium text-gray-300 mb-2">Education</label>
              <input type="text" id="education" name="education" value={formData.education} onChange={handleChange} className="block w-full p-3 border border-purple-900/30 rounded-lg bg-black/40 text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all" />
            </div>

            <div>
              <label htmlFor="relationship_status" className="block text-sm font-medium text-gray-300 mb-2">Relationship Status</label>
              <input type="text" id="relationship_status" name="relationship_status" value={formData.relationship_status} onChange={handleChange} className="block w-full p-3 border border-purple-900/30 rounded-lg bg-black/40 text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all" />
            </div>

            <div>
              <label htmlFor="main_concern" className="block text-sm font-medium text-gray-300 mb-2">Main Concern</label>
              <select id="main_concern" name="main_concern" value={formData.main_concern} onChange={handleChange} className="block w-full p-3 border border-purple-900/30 rounded-lg bg-black/40 text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all">
                <option value="">Select Main Concern</option>
                <option value="Career">Career</option>
                <option value="Love">Love</option>
                <option value="Health">Health</option>
                <option value="Finance">Finance</option>
                <option value="Family">Family</option>
                <option value="Personal Growth">Personal Growth</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label htmlFor="preferred_language" className="block text-sm font-medium text-gray-300 mb-2">Preferred AI Language</label>
              <select id="preferred_language" name="preferred_language" value={formData.preferred_language} onChange={handleChange} className="block w-full p-3 border border-purple-900/30 rounded-lg bg-black/40 text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all">
                <option value="en">English</option>
                <option value="te">Telugu</option>
                <option value="hi">Hindi</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label htmlFor="interests" className="block text-sm font-medium text-gray-300 mb-2">
                Interests (Comma separated)
              </label>
              <input
                type="text"
                id="interests"
                name="interests"
                value={formData.interests}
                onChange={handleChange}
                placeholder="e.g. Astrology, Meditation, Healing"
                className="block w-full p-3 border border-purple-900/30 rounded-lg bg-black/40 text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
              />
            </div>
            
            <div className="md:col-span-2">
              <label htmlFor="spiritual_goals" className="block text-sm font-medium text-gray-300 mb-2">
                Spiritual Goals (Comma separated)
              </label>
              <textarea
                id="spiritual_goals"
                name="spiritual_goals"
                rows={3}
                value={formData.spiritual_goals}
                onChange={handleChange}
                placeholder="e.g. Find inner peace, Career clarity"
                className="block w-full p-3 border border-purple-900/30 rounded-lg bg-black/40 text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
              />
            </div>
            
            <div className="md:col-span-2">
              <label htmlFor="additional_notes" className="block text-sm font-medium text-gray-300 mb-2">
                Additional Notes
              </label>
              <textarea
                id="additional_notes"
                name="additional_notes"
                rows={3}
                value={formData.additional_notes}
                onChange={handleChange}
                placeholder="Any other details you want to share..."
                className="block w-full p-3 border border-purple-900/30 rounded-lg bg-black/40 text-gray-100 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
              />
            </div>
          </div>

          <div className="flex justify-end pt-4 border-t border-purple-900/30">
            <button
              type="submit"
              disabled={saving}
              className="flex items-center space-x-2 py-2 px-6 rounded-lg text-sm font-medium text-white bg-purple-600 hover:bg-purple-500 disabled:opacity-50 transition-all"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving...' : 'Save Changes'}</span>
            </button>
          </div>
        </form>
      </div>
    </motion.div>
  );
};
