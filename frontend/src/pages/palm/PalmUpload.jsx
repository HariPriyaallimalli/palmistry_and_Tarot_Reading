import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { motion } from 'framer-motion';
import { Upload, Eye, HelpCircle, ArrowRight, CheckCircle } from 'lucide-react';

export const PalmUpload = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [cvResult, setCvResult] = useState(null);
  const [error, setError] = useState('');
  
  const fileInputRef = useRef(null);
  const navigate = useNavigate();

  const handleFileChange = (e) => {
    setError('');
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError("Please select a valid image file.");
        return;
      }
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setCvResult(null);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setError('');
    const file = e.dataTransfer.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        setError("Please drop a valid image file.");
        return;
      }
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setCvResult(null);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setError("Please select a palm image first.");
      return;
    }

    setLoading(true);
    setError('');
    
    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const res = await api.post('/palm/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      setCvResult(res.data);
    } catch (err) {
      console.error("Upload error:", err);
      setError(err.response?.data?.detail || "A server or network error occurred during upload.");
    }
    setLoading(false);
  };

  const handleContinue = () => {
    if (cvResult) {
      sessionStorage.setItem('palm_session_id', cvResult.id);
      if (cvResult.hand_type) {
        sessionStorage.setItem('hand_type', cvResult.hand_type);
      }
      navigate('/tarot/draw', { 
        state: { 
          palm_session_id: cvResult.id,
          hand_type: cvResult.hand_type
        } 
      });
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-12 flex flex-col items-center">
      <div className="text-center max-w-xl mb-10">
        <h1 className="text-3xl font-black mb-2">Step 1: Palm CV Scan</h1>
        <p className="text-cosmic-dust text-sm">
          {cvResult ? 
            "Scan complete. Review your extracted palmistry metrics below." : 
            "Please provide a photograph of your dominant palm. The computer vision network will detect landmarks and trace core lines."
          }
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
        {/* Upload box container */}
        <div className="flex flex-col gap-6">
          <div 
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current.click()}
            className="glass-card border-dashed border-2 border-cosmic-purple/60 hover:border-cosmic-gold/50 cursor-pointer p-8 aspect-square flex flex-col items-center justify-center text-center gap-4 group transition-all duration-300"
          >
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              className="hidden" 
              accept="image/*"
            />
            {previewUrl ? (
              <img 
                src={previewUrl} 
                alt="Palm Preview" 
                className="w-full h-full object-cover rounded-xl"
              />
            ) : (
              <>
                <div className="p-4 bg-cosmic-purple/30 rounded-full group-hover:scale-110 transition-transform">
                  <Upload className="w-10 h-10 text-cosmic-gold" />
                </div>
                <div>
                  <p className="font-bold text-white mb-1">Click to select or drag photo here</p>
                  <p className="text-xs text-cosmic-dust">Supports JPEG, PNG (Max 5MB)</p>
                </div>
              </>
            )}
          </div>

          {error && <p className="text-red-400 text-sm font-medium">{error}</p>}

          <button
            onClick={handleUpload}
            disabled={loading || !selectedFile || cvResult}
            className="btn-primary w-full py-3.5 flex items-center justify-center font-bold"
          >
            {loading ? (
              <span className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            ) : cvResult ? (
              <span className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-emerald-400" />
                <span>Scan Completed</span>
              </span>
            ) : (
              "Run CV Computer Vision Scan"
            )}
          </button>
        </div>

        {/* Scan outcome reports */}
        <div className="flex flex-col">
          <div className="glass-card p-6 flex-1 flex flex-col justify-center">
            {cvResult ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col gap-6 text-sm"
              >
                <div className="border-b border-cosmic-purple/30 pb-4">
                  <span className="text-xs text-cosmic-gold block uppercase font-bold tracking-wider">Classification</span>
                  <h3 className="text-2xl font-black text-white mt-1">{cvResult.hand_type} Hand Shape</h3>
                  <p className="text-xs text-cosmic-dust mt-1">
                    Landmark extraction confidence: {(cvResult.confidence * 100).toFixed(0)}%
                  </p>
                </div>

                <div className="flex flex-col gap-3">
                  <span className="text-xs text-cosmic-gold uppercase font-bold">Isolated Lines</span>
                  
                  <div className="flex justify-between items-center bg-cosmic-purple/10 border border-cosmic-purple/20 p-3 rounded-xl">
                    <span className="font-bold text-white">Life Line</span>
                    <span className="text-xs text-cosmic-dust uppercase">
                      {cvResult.detected_lines.life_line.length} / {cvResult.detected_lines.life_line.clarity}
                    </span>
                  </div>

                  <div className="flex justify-between items-center bg-cosmic-purple/10 border border-cosmic-purple/20 p-3 rounded-xl">
                    <span className="font-bold text-white">Head Line</span>
                    <span className="text-xs text-cosmic-dust uppercase">
                      {cvResult.detected_lines.head_line.length} / {cvResult.detected_lines.head_line.clarity}
                    </span>
                  </div>

                  <div className="flex justify-between items-center bg-cosmic-purple/10 border border-cosmic-purple/20 p-3 rounded-xl">
                    <span className="font-bold text-white">Heart Line</span>
                    <span className="text-xs text-cosmic-dust uppercase">
                      {cvResult.detected_lines.heart_line.length} / {cvResult.detected_lines.heart_line.clarity}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <button
                    onClick={() => navigate(`/readings/${cvResult.id}`)}
                    className="btn-primary w-full mt-2 flex items-center justify-center gap-1.5 py-3"
                  >
                    <span>View Full Palm Reading</span>
                    <Eye className="w-4 h-4" />
                  </button>
                  <button
                    onClick={handleContinue}
                    className="btn-gold w-full flex items-center justify-center gap-1.5 py-3"
                  >
                    <span>Continue to Tarot Reading</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ) : (
              <div className="text-center text-cosmic-dust p-8">
                <HelpCircle className="w-12 h-12 text-cosmic-purple/40 mx-auto mb-4" />
                <h4 className="font-bold text-white text-base mb-1">Awaiting Scanner Data</h4>
                <p className="text-xs max-w-xs mx-auto">Once the scan completes successfully, computer vision landmarks, shape element categories, and extracted line metrics will be shown here.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
