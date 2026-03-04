/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Search, Beaker, Info, AlertCircle, CheckCircle2, FlaskConical, Share2, Zap, Circle, Layers, Link as LinkIcon, Calculator, Hexagon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import Markdown from 'react-markdown';
import { analyzeCompound, AromaticityResult } from './services/geminiService';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AromaticityResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [needsApiKey, setNeedsApiKey] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const data = await analyzeCompound(query);
      setResult(data);
    } catch (err: any) {
      const errorMessage = err.message || '';
      if (errorMessage.includes('PERMISSION_DENIED') || errorMessage.includes('403')) {
        setNeedsApiKey(true);
        setError('API Key Required: This app was shared with you and needs an API key to run. Please select your Gemini API key.');
      } else {
        setError(errorMessage || 'An error occurred while analyzing the compound. Please check the name.');
      }
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectKey = async () => {
    try {
      if (window.aistudio?.openSelectKey) {
        await window.aistudio.openSelectKey();
        setNeedsApiKey(false);
        setError(null);
        // After selecting key, we might need to refresh or just try again
        alert('API Key selected! You can now try your analysis again.');
      }
    } catch (err) {
      console.error('Error opening key selector:', err);
    }
  };

  const shareApp = async () => {
    const shareUrl = process.env.APP_URL || window.location.href;
    
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'ChemAroma',
          text: 'Check the aromaticity of chemical compounds easily!',
          url: shareUrl,
        });
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          console.error('Error sharing:', err);
          copyToClipboard(shareUrl);
        }
      }
    } else {
      copyToClipboard(shareUrl);
    }
  };

  const copyToClipboard = async (url: string) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } else {
        // Fallback for older browsers or restricted iframes
        const textArea = document.createElement("textarea");
        textArea.value = url;
        document.body.appendChild(textArea);
        textArea.select();
        try {
          document.execCommand('copy');
          setCopied(true);
          setTimeout(() => setCopied(false), 2000);
        } catch (err) {
          console.error('Fallback copy failed:', err);
          alert('Could not copy link automatically. Please copy the URL from your browser address bar.');
        }
        document.body.removeChild(textArea);
      }
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <div className="min-h-screen text-slate-900 font-sans selection:bg-emerald-100">
      {/* Header */}
      <header className="bg-white/70 backdrop-blur-xl border-b border-slate-200/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-600 rounded-xl text-white shadow-lg shadow-emerald-600/20">
              <Hexagon size={26} className="fill-white/20" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900 leading-none">ChemAroma</h1>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Molecular Intelligence</p>
            </div>
          </div>
          <nav className="hidden md:flex items-center gap-8">
            <div className="flex items-center gap-6 text-sm font-semibold text-slate-500">
              <a href="#" className="hover:text-emerald-600 transition-colors">Hückel's Rule</a>
              <a href="#" className="hover:text-emerald-600 transition-colors">Documentation</a>
            </div>
            <div className="h-6 w-px bg-slate-200" />
            <button 
              onClick={shareApp}
              className={cn(
                "flex items-center gap-2 px-5 py-2.5 rounded-xl transition-all text-sm font-bold",
                copied 
                  ? "bg-emerald-600 text-white shadow-lg shadow-emerald-600/20" 
                  : "bg-slate-900 text-white hover:bg-slate-800 shadow-lg shadow-slate-900/10"
              )}
            >
              {copied ? <CheckCircle2 size={18} /> : <Share2 size={18} />}
              <span>{copied ? 'Link Copied!' : 'Share App'}</span>
            </button>
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-16">
        {/* Hero Search Section */}
        <div className="max-w-3xl mx-auto mb-20 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <span className="inline-block px-4 py-1.5 bg-emerald-100 text-emerald-700 rounded-full text-xs font-bold uppercase tracking-widest mb-6">
              Advanced Chemical Analysis
            </span>
            <h2 className="text-5xl font-black text-slate-900 mb-6 tracking-tight leading-[1.1]">
              Decode Molecular <span className="text-emerald-600">Aromaticity</span>
            </h2>
            <p className="text-slate-500 text-lg mb-10 leading-relaxed max-w-2xl mx-auto">
              Harness AI to instantly determine aromatic character, pi-electron counts, and structural properties of any organic compound.
            </p>
          </motion.div>

          <form onSubmit={handleSearch} className="relative group max-w-2xl mx-auto">
            <div className="absolute inset-y-0 left-5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-emerald-500 transition-colors">
              <Search size={22} />
            </div>
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search compound (e.g. Azulene, Pyridine...)"
              className="w-full pl-14 pr-40 py-5 bg-white border-2 border-slate-100 rounded-2xl focus:border-emerald-500 focus:ring-8 focus:ring-emerald-500/5 outline-none transition-all text-xl shadow-xl shadow-slate-200/50"
            />
            <button
              type="submit"
              disabled={loading}
              className="absolute right-2.5 top-2.5 bottom-2.5 px-8 bg-emerald-600 text-white rounded-xl font-bold hover:bg-emerald-700 disabled:opacity-50 transition-all active:scale-95 flex items-center gap-2 shadow-lg shadow-emerald-600/20"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>Analyze</span>
                  <Zap size={18} className="fill-white/20" />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Results Area */}
        <AnimatePresence mode="wait">
          {error && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="max-w-2xl mx-auto p-5 bg-red-50 border border-red-100 rounded-2xl flex items-start gap-4 text-red-700 shadow-lg shadow-red-900/5"
            >
              <AlertCircle className="shrink-0 mt-0.5" size={24} />
              <div className="flex-1">
                <p className="font-bold text-lg mb-1">Analysis Failed</p>
                <p className="opacity-80 leading-relaxed mb-4">{error}</p>
                {needsApiKey && (
                  <button
                    onClick={handleSelectKey}
                    className="px-6 py-2 bg-red-600 text-white rounded-xl font-bold hover:bg-red-700 transition-all active:scale-95 text-sm"
                  >
                    Select API Key
                  </button>
                )}
              </div>
            </motion.div>
          )}

          {result && (
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8"
            >
              {/* Main Result Card */}
              <div className="lg:col-span-8 space-y-8">
                <div className="bg-white border border-slate-200 rounded-[2.5rem] p-10 shadow-xl shadow-slate-200/30 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-10 opacity-[0.03] pointer-events-none">
                    <Hexagon size={200} />
                  </div>
                  
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 mb-12">
                    <div className="space-y-2">
                      <h3 className="text-5xl font-black text-slate-900 tracking-tight">{result.iupacName || query}</h3>
                      <div className="flex items-center gap-3">
                        <span className="text-emerald-600 font-mono font-bold text-lg">{result.formula || 'C₆H₆'}</span>
                        <span className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                        <p className="text-slate-400 italic font-medium">{result.commonName || 'Common Name'}</p>
                      </div>
                    </div>
                    
                    <div className={cn(
                      "px-8 py-3 rounded-2xl text-sm font-black uppercase tracking-[0.2em] shadow-lg",
                      result.classification === 'Aromatic' && "bg-emerald-600 text-white shadow-emerald-600/20",
                      result.classification === 'Non-aromatic' && "bg-slate-800 text-white shadow-slate-800/20",
                      result.classification === 'Anti-aromatic' && "bg-amber-500 text-white shadow-amber-500/20"
                    )}>
                      {result.classification}
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="flex items-center gap-3 text-slate-900">
                      <div className="p-2 bg-emerald-100 rounded-lg text-emerald-600">
                        <Beaker size={20} />
                      </div>
                      <h4 className="text-xl font-bold">Scientific Analysis</h4>
                    </div>
                    <div className="prose prose-slate max-w-none text-slate-600 text-lg leading-relaxed bg-slate-50/50 rounded-3xl p-8 border border-slate-100">
                      <Markdown>{result.reasoning}</Markdown>
                    </div>
                  </div>
                </div>

                {/* Hückel's Rule Application */}
                <div className="bg-indigo-900 rounded-[2.5rem] p-10 text-white shadow-xl shadow-indigo-900/20 relative overflow-hidden">
                  <div className="absolute -bottom-10 -right-10 opacity-10">
                    <Calculator size={200} />
                  </div>
                  <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-8">
                      <div className="p-2 bg-white/10 rounded-lg">
                        <Calculator size={20} />
                      </div>
                      <h4 className="text-xl font-bold">Hückel's Rule Application</h4>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                      <div className="space-y-4">
                        <p className="text-indigo-200 text-lg leading-relaxed">
                          The mathematical verification of aromaticity based on the π-electron count and conjugation state.
                        </p>
                        <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 rounded-full text-sm font-bold">
                          <CheckCircle2 size={16} className="text-emerald-400" />
                          Validated Calculation
                        </div>
                      </div>
                      <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl p-8 font-mono">
                        <p className="text-3xl font-bold mb-2">{result.huckelCalculation.split(',')[0]}</p>
                        <p className="text-indigo-300 italic">{result.huckelCalculation.split(',')[1] || ''}</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Sidebar Stats */}
              <div className="lg:col-span-4 space-y-6">
                <div className="grid grid-cols-1 gap-6">
                  <StatCard 
                    icon={<Zap size={24} />} 
                    label="PI ELECTRONS" 
                    value={result.piElectrons.toString()} 
                    color="amber"
                  />
                  <StatCard 
                    icon={<Circle size={24} />} 
                    label="CYCLIC STATE" 
                    value={result.isCyclic} 
                    color="blue"
                  />
                  <StatCard 
                    icon={<Layers size={24} />} 
                    label="PLANARITY" 
                    value={result.isPlanar} 
                    color="purple"
                  />
                  <StatCard 
                    icon={<LinkIcon size={24} />} 
                    label="CONJUGATION" 
                    value={result.isConjugated} 
                    color="emerald"
                  />
                </div>

                {/* Quick Info Card */}
                <div className="bg-white border border-slate-200 rounded-[2rem] p-8 shadow-lg shadow-slate-200/20">
                  <h5 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
                    <Info size={18} className="text-emerald-600" />
                    Quick Reference
                  </h5>
                  <ul className="space-y-4 text-sm text-slate-500">
                    <li className="flex gap-3">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                      <span><strong>Aromatic:</strong> 4n+2 electrons, cyclic, planar, fully conjugated.</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                      <span><strong>Anti-aromatic:</strong> 4n electrons, cyclic, planar, fully conjugated.</span>
                    </li>
                    <li className="flex gap-3">
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-400 mt-1.5 shrink-0" />
                      <span><strong>Non-aromatic:</strong> Fails any of the criteria above.</span>
                    </li>
                  </ul>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Empty State */}
        {!result && !loading && !error && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-24"
          >
            <div className="relative inline-block">
              <Hexagon size={160} className="text-slate-100 fill-slate-50/50" />
              <div className="absolute inset-0 flex items-center justify-center text-slate-300">
                <FlaskConical size={60} />
              </div>
            </div>
            <p className="text-slate-400 font-medium mt-8 text-lg">Enter a molecule to begin intelligence analysis</p>
          </motion.div>
        )}
      </main>

      <footer className="max-w-7xl mx-auto px-6 py-16 border-t border-slate-200/50 text-center">
        <div className="flex flex-col items-center gap-6">
          <div className="flex items-center gap-2 opacity-40 grayscale">
            <Hexagon size={24} />
            <span className="font-bold">ChemAroma</span>
          </div>
          <p className="text-slate-400 text-sm max-w-md mx-auto">
            A professional-grade computational tool for organic chemistry education and research.
          </p>
          <p className="text-slate-300 text-xs">
            © {new Date().getFullYear()} ChemAroma Intelligence. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}

function StatCard({ icon, label, value, color }: { icon: React.ReactNode, label: string, value: string, color: 'amber' | 'blue' | 'purple' | 'emerald' }) {
  const colors = {
    amber: "text-amber-500 bg-amber-50 border-amber-100",
    blue: "text-blue-500 bg-blue-50 border-blue-100",
    purple: "text-purple-500 bg-purple-50 border-purple-100",
    emerald: "text-emerald-500 bg-emerald-50 border-emerald-100",
  };

  return (
    <motion.div 
      whileHover={{ y: -4 }}
      className="bg-white border border-slate-200 rounded-[2rem] p-8 flex items-center justify-between shadow-lg shadow-slate-200/20 transition-all"
    >
      <div className="flex items-center gap-5">
        <div className={cn("p-4 rounded-2xl border", colors[color])}>
          {icon}
        </div>
        <div>
          <p className="text-[10px] font-black text-slate-400 tracking-[0.2em] mb-1 uppercase">{label}</p>
          <p className="text-2xl font-black text-slate-900">{value}</p>
        </div>
      </div>
      <div className="w-2 h-2 rounded-full bg-slate-200" />
    </motion.div>
  );
}