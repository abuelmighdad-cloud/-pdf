import React, { useState, useEffect } from 'react';
import { FileText, Download, Wifi, WifiOff, Smartphone, Sparkles, RefreshCw, Printer } from 'lucide-react';

interface HeaderProps {
  onLoadTemplate: (type: 'formal' | 'notes' | 'cv' | 'empty') => void;
  title: string;
  onTitleChange: (val: string) => void;
  onDownload: () => void;
  isGenerating: boolean;
}

// Custom interface for the PWA install prompt event
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export default function Header({ onLoadTemplate, title, onTitleChange, onDownload, isGenerating }: HeaderProps) {
  const [isOffline, setIsOffline] = useState(!navigator.onLine);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    // Monitor online/offline state
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Capture the PWA install prompt
    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);

    // Detect if app is launched in standalone (installed) mode
    if (window.matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone) {
      setIsInstalled(true);
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    
    // Show the installation prompt
    await deferredPrompt.prompt();
    
    // Wait for the user's choice
    const { outcome } = await deferredPrompt.userChoice;
    console.log(`User response to install prompt: ${outcome}`);
    
    // Clear the prompt
    setDeferredPrompt(null);
  };

  return (
    <header className="bg-[#fcfaf7] border-b-2 border-[#1a1a1a] px-6 py-5 sticky top-0 z-30 flex flex-col md:flex-row items-center justify-between gap-4 print:hidden">
      {/* Brand Logo & Name */}
      <div className="flex items-center gap-4 w-full md:w-auto">
        <div className="p-2.5 bg-[#1a1a1a] border border-[#1a1a1a] text-[#fcfaf7] rounded-none shadow-none">
          <FileText className="w-5 h-5" />
        </div>
        <div className="flex flex-col">
          <span className="text-[9px] uppercase tracking-[0.3em] font-bold opacity-60 font-sans leading-none mb-1">
            Utility No. 042
          </span>
          <h1 className="text-2xl font-serif italic tracking-tight font-black text-[#1a1a1a] leading-none">
            Text to PDF
          </h1>
        </div>
      </div>

      {/* Title Editor */}
      <div className="flex items-center gap-2 w-full md:w-96 bg-[#fcfaf7] border border-[#1a1a1a] rounded-none px-3 py-1.5 focus-within:bg-white transition-all">
        <span className="text-[11px] text-[#1a1a1a]/50 uppercase font-bold tracking-widest whitespace-nowrap font-sans">مستند:</span>
        <input
          type="text"
          value={title}
          onChange={(e) => onTitleChange(e.target.value)}
          placeholder="مستند_غير_معنون"
          className="w-full bg-transparent border-none text-sm text-[#1a1a1a] outline-hidden font-serif font-bold italic"
        />
      </div>

      {/* Header Actions */}
      <div className="flex items-center flex-wrap gap-2.5 justify-end w-full md:w-auto">
        {/* Offline/Online Status Badge */}
        <div className="flex items-center gap-2 py-1.5 px-3 border border-[#1a1a1a] rounded-full bg-[#fcfaf7]">
          <div className={`w-2 h-2 rounded-full ${isOffline ? 'bg-amber-500 animate-pulse' : 'bg-green-600'}`}></div>
          <span className="text-[10px] uppercase font-bold tracking-widest text-[#1a1a1a] font-sans">
            {isOffline ? 'أوفلاين' : 'متصل وجاهز'}
          </span>
        </div>

        {/* Templates Dropdown */}
        <div className="relative group">
          <button className="flex items-center gap-1.5 border border-[#1a1a1a] hover:bg-[#1a1a1a] hover:text-[#fcfaf7] text-[#1a1a1a] px-3.5 py-1.5 rounded-none text-xs font-bold uppercase tracking-widest transition-all">
            <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            <span>قوالب جاهزة</span>
          </button>
          <div className="absolute left-0 mt-1.5 w-48 bg-[#fcfaf7] border-2 border-[#1a1a1a] rounded-none shadow-none py-1 hidden group-hover:block hover:block z-40">
            <button
              onClick={() => onLoadTemplate('formal')}
              className="w-full text-right px-4 py-2 text-xs text-[#1a1a1a] hover:bg-[#1a1a1a] hover:text-[#fcfaf7] transition-all font-bold"
            >
              خطاب رسمي
            </button>
            <button
              onClick={() => onLoadTemplate('cv')}
              className="w-full text-right px-4 py-2 text-xs text-[#1a1a1a] hover:bg-[#1a1a1a] hover:text-[#fcfaf7] transition-all font-bold"
            >
              سيرة ذاتية مبسطة
            </button>
            <button
              onClick={() => onLoadTemplate('notes')}
              className="w-full text-right px-4 py-2 text-xs text-[#1a1a1a] hover:bg-[#1a1a1a] hover:text-[#fcfaf7] transition-all font-bold"
            >
              ملاحظات اجتماع
            </button>
            <hr className="my-1 border-[#1a1a1a]" />
            <button
              onClick={() => onLoadTemplate('empty')}
              className="w-full text-right px-4 py-2 text-xs text-red-600 hover:bg-red-50 transition-all font-bold"
            >
              مسح وتفريغ النص
            </button>
          </div>
        </div>

        {/* PWA Download Button */}
        {deferredPrompt && !isInstalled && (
          <button
            onClick={handleInstallClick}
            className="flex items-center gap-1.5 bg-[#1a1a1a] text-white hover:bg-white hover:text-[#1a1a1a] border border-[#1a1a1a] px-3.5 py-1.5 rounded-none text-xs font-bold uppercase tracking-widest transition-all"
            title="تثبيت التطبيق على الهاتف ليعمل مباشرة كبرنامج مستقل"
          >
            <Smartphone className="w-3.5 h-3.5 shrink-0" />
            <span>تنزيل للتطبيق</span>
          </button>
        )}

        {/* Print Button */}
        <button
          onClick={() => window.print()}
          className="flex items-center gap-2 bg-[#fcfaf7] border border-[#1a1a1a] text-[#1a1a1a] hover:bg-[#1a1a1a] hover:text-[#fcfaf7] px-4 py-1.5 rounded-none text-xs font-bold uppercase tracking-widest transition-all cursor-pointer print:hidden"
          title="طباعة المستند الحالي"
        >
          <Printer className="w-3.5 h-3.5" />
          <span>طباعة</span>
        </button>

        {/* Generate PDF Button */}
        <button
          onClick={onDownload}
          disabled={isGenerating}
          className="flex items-center gap-2 bg-[#1a1a1a] border border-[#1a1a1a] text-[#fcfaf7] hover:bg-[#fcfaf7] hover:text-[#1a1a1a] disabled:bg-[#1a1a1a]/40 px-4 py-1.5 rounded-none text-xs font-bold uppercase tracking-widest transition-all cursor-pointer print:hidden"
        >
          {isGenerating ? (
            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Download className="w-3.5 h-3.5" />
          )}
          <span>{isGenerating ? 'جاري التحميل...' : 'تصدير PDF'}</span>
        </button>
      </div>
    </header>
  );
}
