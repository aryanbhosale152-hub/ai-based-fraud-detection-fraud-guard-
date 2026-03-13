import React, { useState, useRef } from 'react';
import { Shield, ShieldAlert, ShieldCheck, Upload, FileText, Image as ImageIcon, Loader2, X, AlertTriangle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { analyzeFraud, FraudAnalysisResult } from '../lib/gemini';

export function Dashboard() {
  const [text, setText] = useState('');
  const [file, setFile] = useState<{ name: string, data: string, mimeType: string } | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<FraudAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    if (!selectedFile.type.startsWith('image/') && selectedFile.type !== 'application/pdf') {
      setError('Please upload an image or PDF file.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setFile({
        name: selectedFile.name,
        data: event.target?.result as string,
        mimeType: selectedFile.type
      });
      setError(null);
    };
    reader.readAsDataURL(selectedFile);
  };

  const handleAnalyze = async () => {
    if (!text.trim() && !file) {
      setError('Please provide a message or upload a file to analyze.');
      return;
    }

    setIsAnalyzing(true);
    setError(null);
    setResult(null);

    try {
      const analysis = await analyzeFraud(text, file || undefined);
      setResult(analysis);
    } catch (err) {
      console.error(err);
      setError('An error occurred during analysis. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const clearFile = () => {
    setFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-4 py-8 space-y-8">
      <div className="text-center space-y-3 pb-6">
        <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-cyan-400 drop-shadow-sm pb-2">
          Fraud Guard
        </h1>
        <p className="text-lg md:text-xl font-medium opacity-80">
          Your guard against financial fraud
        </p>
      </div>

      <div className="glass-panel rounded-3xl p-6 space-y-6">
        <div className="space-y-2">
          <label className="text-sm font-medium opacity-80 pl-1">Message Content</label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste the SMS, email, or message text here..."
            className="w-full h-32 p-4 rounded-2xl bg-white/50 dark:bg-black/20 border border-black/5 dark:border-white/10 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all resize-none"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium opacity-80 pl-1">Attachments (Optional)</label>
          
          {!file ? (
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-black/10 dark:border-white/20 rounded-2xl p-8 text-center cursor-pointer hover:bg-black/5 dark:hover:bg-white/5 transition-colors"
            >
              <Upload className="mx-auto mb-3 opacity-50" size={32} />
              <p className="font-medium">Click to upload screenshot or PDF</p>
              <p className="text-sm opacity-60 mt-1">Supports JPG, PNG, PDF</p>
            </div>
          ) : (
            <div className="flex items-center justify-between p-4 rounded-2xl bg-white/50 dark:bg-black/20 border border-black/5 dark:border-white/10">
              <div className="flex items-center gap-3 overflow-hidden">
                {file.mimeType.startsWith('image/') ? (
                  <ImageIcon className="text-emerald-500 shrink-0" size={24} />
                ) : (
                  <FileText className="text-emerald-500 shrink-0" size={24} />
                )}
                <span className="font-medium truncate">{file.name}</span>
              </div>
              <button 
                onClick={clearFile}
                className="p-2 hover:bg-black/10 dark:hover:bg-white/10 rounded-full transition-colors shrink-0"
              >
                <X size={18} />
              </button>
            </div>
          )}
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept="image/*,application/pdf" 
            className="hidden" 
          />
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 flex items-start gap-3">
            <AlertTriangle className="shrink-0 mt-0.5" size={18} />
            <p className="text-sm">{error}</p>
          </div>
        )}

        <button
          onClick={handleAnalyze}
          disabled={isAnalyzing || (!text.trim() && !file)}
          className="w-full py-4 bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-500/50 disabled:cursor-not-allowed text-white rounded-2xl font-medium flex items-center justify-center gap-2 transition-colors shadow-lg shadow-emerald-500/20 text-lg"
        >
          {isAnalyzing ? (
            <>
              <Loader2 className="animate-spin" size={24} />
              Analyzing...
            </>
          ) : (
            <>
              <Shield size={24} />
              Scan for Fraud
            </>
          )}
        </button>
      </div>

      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className={`glass-panel rounded-3xl p-8 border-2 ${
              result.isFraud 
                ? 'border-red-500/50 shadow-red-500/10' 
                : 'border-emerald-500/50 shadow-emerald-500/10'
            }`}
          >
            <div className="flex flex-col md:flex-row gap-6 items-start">
              <div className={`p-4 rounded-2xl shrink-0 ${
                result.isFraud ? 'bg-red-500/20 text-red-500' : 'bg-emerald-500/20 text-emerald-500'
              }`}>
                {result.isFraud ? <ShieldAlert size={48} /> : <ShieldCheck size={48} />}
              </div>
              
              <div className="space-y-4 flex-1">
                <div>
                  <h3 className={`text-2xl font-bold flex items-center gap-2 ${
                    result.isFraud ? 'text-red-600 dark:text-red-400' : 'text-emerald-600 dark:text-emerald-400'
                  }`}>
                    {result.isFraud ? 'Harmful: Fraud Detected' : 'Safe: No Fraud Detected'}
                  </h3>
                  <p className="opacity-80 mt-1">Confidence Score: {result.confidence}%</p>
                </div>

                <div className="space-y-2">
                  <h4 className="font-semibold">Analysis Reasoning:</h4>
                  <p className="opacity-80 leading-relaxed">{result.reasoning}</p>
                </div>

                <div className="space-y-2">
                  <h4 className="font-semibold">Key Indicators:</h4>
                  <ul className="space-y-2">
                    {result.indicators.map((indicator, idx) => (
                      <li key={idx} className="flex items-start gap-2 opacity-80">
                        <span className={`mt-1.5 w-1.5 h-1.5 rounded-full shrink-0 ${
                          result.isFraud ? 'bg-red-500' : 'bg-emerald-500'
                        }`} />
                        <span>{indicator}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
