import React, { useState } from 'react';
import Header from './components/Header';
import Editor from './components/Editor';
import Preview from './components/Preview';
import { DEFAULT_SETTINGS, PDFSettings } from './types';
import { templates } from './utils/templates';
import { downloadPDFFromCanvases } from './utils/pdfGenerator';
import { FileText, Eye, Sparkles } from 'lucide-react';

export default function App() {
  const [settings, setSettings] = useState<PDFSettings>(DEFAULT_SETTINGS);
  const [canvases, setCanvases] = useState<HTMLCanvasElement[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [mobileTab, setMobileTab] = useState<'edit' | 'preview'>('edit');
  const [quietMode, setQuietMode] = useState(false);

  const handleTitleChange = (newTitle: string) => {
    setSettings((prev) => ({ ...prev, title: newTitle }));
  };

  const handleSettingsChange = (newSettings: PDFSettings) => {
    setSettings(newSettings);
  };

  const handleLoadTemplate = (type: 'formal' | 'notes' | 'cv' | 'empty') => {
    if (type === 'empty') {
      setSettings((prev) => ({ ...prev, text: '' }));
    } else {
      setSettings((prev) => ({
        ...prev,
        text: templates[type],
        // Match appropriate default settings based on template language
        alignment: type === 'cv' || type === 'formal' || type === 'notes' ? 'right' : 'left',
        title: type === 'formal' ? 'خطاب_طلب_شراكة' : type === 'cv' ? 'السيرة_الذاتية' : 'محضر_اجتماع'
      }));
    }
  };

  const handleDownloadPDF = async () => {
    if (canvases.length === 0) return;
    setIsGenerating(true);
    
    // Give a micro timeout for UI thread to update spinner, then compile PDF
    setTimeout(() => {
      try {
        downloadPDFFromCanvases(canvases, settings.title, settings.pageSize);
      } catch (err) {
        console.error('Error generating PDF:', err);
        alert('حدث خطأ أثناء تحميل ملف الـ PDF. يرجى مراجعة المدخلات.');
      } finally {
        setIsGenerating(false);
      }
    }, 100);
  };

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[#faf8f5]" id="main-app">
      {/* Upper Brand & Command Header */}
      <Header
        title={settings.title}
        onTitleChange={handleTitleChange}
        onLoadTemplate={handleLoadTemplate}
        onDownload={handleDownloadPDF}
        isGenerating={isGenerating}
      />

      {/* Mobile Tab Swapper */}
      <div className="md:hidden flex bg-white border-b-2 border-[#1a1a1a] print:hidden">
        <button
          onClick={() => setMobileTab('edit')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 text-xs uppercase tracking-widest font-bold transition-all ${
            mobileTab === 'edit'
              ? 'bg-[#1a1a1a] text-white'
              : 'bg-[#fcfaf7] text-[#1a1a1a]/60'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>الكتابة والتصميم</span>
        </button>
        <button
          onClick={() => setMobileTab('preview')}
          className={`flex-1 flex items-center justify-center gap-2 py-3 text-xs uppercase tracking-widest font-bold transition-all ${
            mobileTab === 'preview'
              ? 'bg-[#1a1a1a] text-white'
              : 'bg-[#fcfaf7] text-[#1a1a1a]/60'
          }`}
        >
          <Eye className="w-4 h-4" />
          <span>المعاينة المباشرة ({canvases.length})</span>
        </button>
      </div>

      {/* Main Workspace Frame */}
      <main className="flex-1 overflow-hidden print:overflow-visible">
        {/* Desktop View Side-by-Side (RTL: Editor right, Preview left) */}
        <div className="hidden md:grid md:grid-cols-12 h-full print:block">
          {/* Right Area: Textarea & Format sidebar (Cols 1-6) */}
          {!quietMode && (
            <div className="md:col-span-6 lg:col-span-6 h-full overflow-hidden print:hidden">
              <Editor settings={settings} onChange={handleSettingsChange} />
            </div>
          )}
          
          {/* Left Area: Visual Document Sheet Mockups (Cols 7-12) */}
          <div className={`${quietMode ? 'md:col-span-12 lg:col-span-12' : 'md:col-span-6 lg:col-span-6'} h-full overflow-hidden print:h-auto print:overflow-visible transition-all duration-300`}>
            <Preview
              settings={settings}
              canvases={canvases}
              setCanvases={setCanvases}
              quietMode={quietMode}
              setQuietMode={setQuietMode}
            />
          </div>
        </div>

        {/* Mobile View Tabbed Content */}
        <div className="md:hidden h-full overflow-hidden print:block print:h-auto print:overflow-visible">
          <div className="print:hidden h-full">
            {mobileTab === 'edit' && (
              <Editor settings={settings} onChange={handleSettingsChange} />
            )}
          </div>
          <div className={`${mobileTab === 'preview' ? 'block' : 'hidden'} print:block h-full print:h-auto print:overflow-visible`}>
            <Preview
              settings={settings}
              canvases={canvases}
              setCanvases={setCanvases}
              quietMode={quietMode}
              setQuietMode={setQuietMode}
            />
          </div>
        </div>
      </main>
    </div>
  );
}
