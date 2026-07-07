import React, { useState, useEffect } from 'react';
import { PDFSettings } from '../types';
import { generatePDFCanvases } from '../utils/pdfGenerator';
import { Eye, Grid, List, ZoomIn, ZoomOut, RefreshCw, AlertCircle, BookOpen } from 'lucide-react';

interface PreviewProps {
  settings: PDFSettings;
  canvases: HTMLCanvasElement[];
  setCanvases: (canvases: HTMLCanvasElement[]) => void;
  quietMode?: boolean;
  setQuietMode?: (val: boolean) => void;
}

export default function Preview({ settings, canvases, setCanvases, quietMode = false, setQuietMode }: PreviewProps) {
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [isRendering, setIsRendering] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('list');
  const [zoom, setZoom] = useState<number>(100); // percentage 50% to 150%
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setIsRendering(true);
    setError(null);

    // Debounce/Delay rendering to prevent UI stutter while typing
    const timer = setTimeout(async () => {
      try {
        const generatedCanvases = await generatePDFCanvases(settings);
        
        if (!active) return;
        
        setCanvases(generatedCanvases);

        // Convert canvases to data URLs for high-quality img rendering
        const urls = generatedCanvases.map(canvas => canvas.toDataURL('image/jpeg', 0.9));
        setImageUrls(urls);
      } catch (err: any) {
        console.error('Render error:', err);
        if (active) {
          setError('حدث خطأ أثناء تحضير معاينة الصفحة. حاول تبسيط النص أو تغيير التنسيقات.');
        }
      } finally {
        if (active) {
          setIsRendering(false);
        }
      }
    }, 250); // 250ms debounce

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [settings, setCanvases]);

  const handleZoomIn = () => setZoom(prev => Math.min(prev + 10, 150));
  const handleZoomOut = () => setZoom(prev => Math.max(prev - 10, 50));

  return (
    <div className="flex flex-col h-full bg-[#faf8f5] border-r border-[#1a1a1a] print:bg-white print:border-none print:h-auto print:overflow-visible">
      {/* Preview Header & Controls */}
      <div className="flex items-center justify-between px-5 py-4 border-b border-[#1a1a1a] bg-[#fcfaf7] print:hidden">
        <div className="flex items-center gap-2.5">
          <Eye className="w-4 h-4 text-[#1a1a1a]" />
          <h2 className="text-xs font-bold uppercase tracking-[0.15em] text-[#1a1a1a] font-sans">المعاينة المباشرة</h2>
          {isRendering && (
            <span className="flex items-center gap-1 text-[10px] uppercase font-bold tracking-widest text-[#1a1a1a] bg-[#1a1a1a]/5 border border-[#1a1a1a]/20 px-2.5 py-0.5 animate-pulse">
              <RefreshCw className="w-3 h-3 animate-spin" />
              جاري التحديث...
            </span>
          )}
        </div>

        {/* Controls */}
        <div className="flex items-center gap-3">
          {/* Zoom Controls */}
          <div className="flex items-center gap-1 border border-[#1a1a1a] p-0.5 bg-white">
            <button
              onClick={handleZoomOut}
              disabled={zoom <= 50}
              className="p-1 text-[#1a1a1a] hover:bg-[#1a1a1a] hover:text-white disabled:opacity-30 transition-all cursor-pointer"
              title="تصغير المعاينة"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="text-[10px] font-bold font-mono text-[#1a1a1a] w-10 text-center select-none">
              {zoom}%
            </span>
            <button
              onClick={handleZoomIn}
              disabled={zoom >= 150}
              className="p-1 text-[#1a1a1a] hover:bg-[#1a1a1a] hover:text-white disabled:opacity-30 transition-all cursor-pointer"
              title="تكبير المعاينة"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* View Mode Grid/List Toggle */}
          <div className="flex items-center border border-[#1a1a1a] p-0.5 bg-white">
            <button
              onClick={() => setViewMode('list')}
              className={`p-1 transition-all cursor-pointer ${
                viewMode === 'list' ? 'bg-[#1a1a1a] text-white' : 'text-[#1a1a1a]/40 hover:text-[#1a1a1a]'
              }`}
              title="عرض كقائمة متتالية"
            >
              <List className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1 transition-all cursor-pointer ${
                viewMode === 'grid' ? 'bg-[#1a1a1a] text-white' : 'text-[#1a1a1a]/40 hover:text-[#1a1a1a]'
              }`}
              title="عرض كشبكة صفحات"
            >
              <Grid className="w-4 h-4" />
            </button>
          </div>

          {/* Quiet Reading Mode Toggle */}
          {setQuietMode && (
            <button
              onClick={() => setQuietMode(!quietMode)}
              className={`flex items-center gap-1.5 px-2.5 py-1 text-xs font-bold border transition-all cursor-pointer ${
                quietMode
                  ? 'bg-emerald-700 text-white border-emerald-700'
                  : 'bg-white text-[#1a1a1a] border-[#1a1a1a] hover:bg-[#1a1a1a] hover:text-white'
              }`}
              title={quietMode ? "الخروج من نمط القراءة الهادئة" : "تفعيل نمط القراءة الهادئة (ملء الشاشة)"}
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>{quietMode ? "قراءة هادئة: نشط" : "قراءة هادئة"}</span>
            </button>
          )}
        </div>
      </div>

      {/* Main Preview Screen */}
      <div className="flex-1 overflow-y-auto p-6 md:p-8 flex justify-center items-start print:p-0 print:overflow-visible print:h-auto">
        {error ? (
          <div className="bg-red-50 border-2 border-red-200 rounded-none p-4 flex items-start gap-3 max-w-md mt-10">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div>
              <h4 className="text-sm font-bold text-red-800 mb-1">عذراً، حدث خطأ</h4>
              <p className="text-xs text-red-700 leading-relaxed">{error}</p>
            </div>
          </div>
        ) : imageUrls.length === 0 ? (
          <div className="flex flex-col items-center justify-center text-center p-12 bg-white rounded-none border-2 border-dashed border-[#1a1a1a]/30 max-w-sm mt-10">
            <div className="w-12 h-12 rounded-none border border-[#1a1a1a] flex items-center justify-center mb-4 bg-[#fcfaf7]">
              <Eye className="w-5 h-5 text-[#1a1a1a]/60" />
            </div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#1a1a1a] mb-2">لا تتوفر معاينة</h3>
            <p className="text-xs text-[#1a1a1a]/60 leading-relaxed">
              ابدأ بكتابة النصوص في جهة اليمين لتظهر صفحات المستند هنا تلقائياً.
            </p>
          </div>
        ) : (
          /* Pages Container */
          <div
            className={`w-full max-w-4xl transition-all duration-300 print:block print:w-full print:max-w-none ${
              viewMode === 'grid'
                ? 'grid grid-cols-1 sm:grid-cols-2 gap-8'
                : 'flex flex-col items-center gap-10'
            }`}
          >
            {imageUrls.map((url, index) => (
              <div
                key={index}
                className="flex flex-col items-center group transition-all print:break-page print:w-full print:max-w-none"
                style={{
                  width: viewMode === 'list' ? `${Math.round(100 * (zoom / 100))}%` : '100%',
                  maxWidth: viewMode === 'list' ? `${Math.round(595 * (zoom / 100))}px` : '100%',
                }}
              >
                {/* Page Number Indicator */}
                <div className="flex items-center justify-between w-full px-1 mb-2 print:hidden">
                  <span className="text-[10px] uppercase font-bold tracking-widest text-[#1a1a1a]/50 font-sans">
                    {settings.alignment === 'right' ? `الورقة ${index + 1}` : `Page ${index + 1}`}
                  </span>
                  <span className="text-[9px] text-[#1a1a1a] border border-[#1a1a1a]/20 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider bg-white font-mono">
                    {settings.pageSize}
                  </span>
                </div>

                {/* Simulated Sheet of Paper with elegant borders */}
                <div className="relative w-full bg-white shadow-none group-hover:border-[#1a1a1a] transition-all duration-200 border-2 border-[#1a1a1a] rounded-none overflow-hidden aspect-[595/842] print:border-none">
                  <img
                    src={url}
                    alt={`Page ${index + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain pointer-events-none select-none"
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Mini bottom footer status info */}
      <div className="px-5 py-3 bg-[#fcfaf7] border-t border-[#1a1a1a] text-[10px] text-[#1a1a1a]/60 flex justify-between items-center font-mono uppercase tracking-widest print:hidden">
        <span>العدد الكلي للورق: <strong className="text-[#1a1a1a] font-bold">{imageUrls.length}</strong></span>
        <span>الدقة: <strong className="text-[#1a1a1a] font-bold">300 DPI (LOCAL)</strong></span>
      </div>
    </div>
  );
}
