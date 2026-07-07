import React from 'react';
import { PDFSettings, PageSize, FontFamily, TextAlignment } from '../types';
import { useTextHistory } from '../hooks/useTextHistory';
import { 
  Type, 
  Settings, 
  AlignLeft, 
  AlignCenter, 
  AlignRight, 
  AlignJustify,
  FileText,
  Palette,
  Layout,
  Layers,
  Sparkles,
  Shield,
  Plus,
  Minus,
  Undo2,
  Redo2
} from 'lucide-react';

interface EditorProps {
  settings: PDFSettings;
  onChange: (settings: PDFSettings) => void;
}

const PRESET_COLORS = [
  { text: '#1a1a1a', bg: '#fcfaf7', name: 'افتراضي (كريمي)' },
  { text: '#2a2a2a', bg: '#ffffff', name: 'كلاسيكي (أبيض)' },
  { text: '#403020', bg: '#fbf5e6', name: 'أوراق معتقة' },
  { text: '#122512', bg: '#f4fbf4', name: 'طبيعة (أخضر خافت)' },
  { text: '#1a1a1a', bg: '#e2e8f0', name: 'حديث (رمادي)' },
];

export default function Editor({ settings, onChange }: EditorProps) {
  const updateSetting = <K extends keyof PDFSettings>(key: K, value: PDFSettings[K]) => {
    onChange({ ...settings, [key]: value });
  };

  const { handleType, undo, redo, canUndo, canRedo } = useTextHistory(
    settings.text,
    (newText) => updateSetting('text', newText)
  );

  const wordCount = settings.text.trim() ? settings.text.trim().split(/\s+/).length : 0;
  const charCount = settings.text.length;
  const lineCount = settings.text.split('\n').length;

  return (
    <div className="flex flex-col h-full bg-[#fcfaf7] border-l border-[#1a1a1a]">
      {/* Tab/Header in Sidebar */}
      <div className="flex items-center gap-2 px-5 py-3 border-b border-[#1a1a1a] bg-[#1a1a1a] text-white">
        <FileText className="w-4 h-4 shrink-0" />
        <h2 className="text-[11px] uppercase tracking-[0.2em] font-bold">لوحة الكتابة والتصميم</h2>
      </div>

      {/* Editor Main Content split into: Textarea & Settings accordion */}
      <div className="flex-1 flex flex-col lg:grid lg:grid-cols-12 overflow-hidden">
        {/* Left Side (Column 1-7): Text Area */}
        <div className="lg:col-span-7 flex flex-col p-5 border-b lg:border-b-0 lg:border-l border-[#1a1a1a] h-[350px] lg:h-full bg-white">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-3">
              <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-[#1a1a1a]/60">محتوى المستند</span>
              
              {/* Undo / Redo Toolbar */}
              <div className="flex items-center border border-[#1a1a1a] bg-[#fcfaf7] overflow-hidden">
                <button
                  type="button"
                  onClick={undo}
                  disabled={!canUndo}
                  className="w-7 h-6 flex items-center justify-center hover:bg-[#1a1a1a] hover:text-[#fcfaf7] disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-[#1a1a1a] transition-all text-[#1a1a1a] border-l border-[#1a1a1a]/10 cursor-pointer"
                  title="تراجع (Ctrl+Z)"
                >
                  <Undo2 className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={redo}
                  disabled={!canRedo}
                  className="w-7 h-6 flex items-center justify-center hover:bg-[#1a1a1a] hover:text-[#fcfaf7] disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-[#1a1a1a] transition-all text-[#1a1a1a] cursor-pointer"
                  title="إعادة (Ctrl+Y)"
                >
                  <Redo2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
            <span className="text-[10px] text-[#1a1a1a]/60 font-mono flex gap-3">
              <span>الكلمات: <strong>{wordCount}</strong></span>
              <span>الحروف: <strong>{charCount}</strong></span>
              <span>الأسطر: <strong>{lineCount}</strong></span>
            </span>
          </div>
          <textarea
            value={settings.text}
            onChange={(e) => handleType(e.target.value)}
            placeholder="اكتب نصوصك هنا بحرية تامة..."
            className="flex-1 w-full p-4 border-2 border-[#1a1a1a] bg-[#fcfaf7]/10 text-[#1a1a1a] placeholder-[#1a1a1a]/30 focus:outline-hidden focus:bg-[#fcfaf7]/30 text-base leading-relaxed resize-none font-serif"
            style={{ fontFamily: settings.fontFamily }}
            dir={settings.alignment === 'right' ? 'rtl' : 'ltr'}
          />
        </div>

        {/* Right Side (Column 8-12): Settings panel */}
        <div className="lg:col-span-5 flex flex-col h-full overflow-y-auto p-5 bg-[#fcfaf7] gap-5">
          {/* Section 1: Typography & Alignment */}
          <div className="bg-white border-2 border-[#1a1a1a] p-4 rounded-none shadow-none">
            <div className="flex items-center gap-2 mb-3 pb-2 border-b border-[#1a1a1a]/10">
              <Type className="w-4 h-4 text-[#1a1a1a]" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#1a1a1a]">تنسيق الخط والفقرة</h3>
            </div>

            <div className="space-y-4">
              {/* Font Family */}
              <div>
                <label className="block text-[10px] uppercase font-bold tracking-[0.15em] text-[#1a1a1a]/50 mb-2">نوع الخط</label>
                <div className="grid grid-cols-2 gap-1.5">
                  {(['Amiri', 'Cairo', 'Inter', 'JetBrains Mono'] as FontFamily[]).map((f) => (
                    <button
                      key={f}
                      onClick={() => updateSetting('fontFamily', f)}
                      className={`py-1.5 px-1 text-xs rounded-none border transition-all ${
                        settings.fontFamily === f
                          ? 'border-[#1a1a1a] bg-[#1a1a1a] text-white font-bold'
                          : 'border-[#1a1a1a]/20 hover:border-[#1a1a1a] text-[#1a1a1a]'
                      }`}
                      style={{ fontFamily: f }}
                    >
                      {f === 'Amiri' ? 'أفندي (Amiri)' : f === 'Cairo' ? 'قاهرة (Cairo)' : f === 'Inter' ? 'Inter EN' : 'Modern Mono'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Font Size & Line Height */}
              <div className="space-y-4">
                {/* Font Size */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-[10px] uppercase font-bold tracking-[0.15em] text-[#1a1a1a]/50">حجم الخط (Size)</label>
                    <div className="flex items-center border border-[#1a1a1a] bg-white overflow-hidden">
                      <button 
                        type="button"
                        onClick={() => updateSetting('fontSize', Math.max(10, settings.fontSize - 1))}
                        className="w-6 h-6 flex items-center justify-center hover:bg-[#1a1a1a] hover:text-white transition-all text-[#1a1a1a] border-l border-[#1a1a1a]/10"
                        title="تصغير الخط"
                      >
                        <Minus className="w-2.5 h-2.5" />
                      </button>
                      <input
                        type="number"
                        min="10"
                        max="48"
                        value={settings.fontSize}
                        onChange={(e) => {
                          const val = parseInt(e.target.value);
                          if (!isNaN(val)) {
                            updateSetting('fontSize', Math.max(10, Math.min(48, val)));
                          }
                        }}
                        className="w-9 text-center font-mono font-bold text-[11px] h-6 bg-transparent outline-none border-none text-[#1a1a1a] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      />
                      <button 
                        type="button"
                        onClick={() => updateSetting('fontSize', Math.min(48, settings.fontSize + 1))}
                        className="w-6 h-6 flex items-center justify-center hover:bg-[#1a1a1a] hover:text-white transition-all text-[#1a1a1a] border-r border-[#1a1a1a]/10"
                        title="تكبير الخط"
                      >
                        <Plus className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  </div>
                  <input
                    type="range"
                    min="10"
                    max="48"
                    value={settings.fontSize}
                    onChange={(e) => updateSetting('fontSize', parseInt(e.target.value))}
                    className="w-full h-1 bg-[#1a1a1a]/20 rounded-none appearance-none cursor-pointer accent-[#1a1a1a]"
                  />
                </div>

                {/* Line Height */}
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <label className="text-[10px] uppercase font-bold tracking-[0.15em] text-[#1a1a1a]/50">المسافة بين الأسطر (Line Height)</label>
                    <div className="flex items-center border border-[#1a1a1a] bg-white overflow-hidden">
                      <button 
                        type="button"
                        onClick={() => updateSetting('lineHeight', Math.max(1, Math.round((settings.lineHeight - 0.1) * 10) / 10))}
                        className="w-6 h-6 flex items-center justify-center hover:bg-[#1a1a1a] hover:text-white transition-all text-[#1a1a1a] border-l border-[#1a1a1a]/10"
                        title="تقليل المسافة"
                      >
                        <Minus className="w-2.5 h-2.5" />
                      </button>
                      <input
                        type="number"
                        min="1"
                        max="3"
                        step="0.1"
                        value={settings.lineHeight}
                        onChange={(e) => {
                          const val = parseFloat(e.target.value);
                          if (!isNaN(val)) {
                            updateSetting('lineHeight', Math.max(1, Math.min(3, val)));
                          }
                        }}
                        className="w-9 text-center font-mono font-bold text-[11px] h-6 bg-transparent outline-none border-none text-[#1a1a1a] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      />
                      <button 
                        type="button"
                        onClick={() => updateSetting('lineHeight', Math.min(3, Math.round((settings.lineHeight + 0.1) * 10) / 10))}
                        className="w-6 h-6 flex items-center justify-center hover:bg-[#1a1a1a] hover:text-white transition-all text-[#1a1a1a] border-r border-[#1a1a1a]/10"
                        title="زيادة المسافة"
                      >
                        <Plus className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="3"
                    step="0.1"
                    value={settings.lineHeight}
                    onChange={(e) => updateSetting('lineHeight', parseFloat(e.target.value))}
                    className="w-full h-1 bg-[#1a1a1a]/20 rounded-none appearance-none cursor-pointer accent-[#1a1a1a]"
                  />
                </div>
              </div>

              {/* Text Alignment */}
              <div>
                <label className="block text-[10px] uppercase font-bold tracking-[0.15em] text-[#1a1a1a]/50 mb-2">محاذاة النص</label>
                <div className="flex rounded-none border border-[#1a1a1a] overflow-hidden bg-[#fcfaf7] p-0.5">
                  {(['right', 'center', 'left', 'justify'] as TextAlignment[]).map((align) => {
                    const Icon = 
                      align === 'right' ? AlignRight :
                      align === 'center' ? AlignCenter :
                      align === 'left' ? AlignLeft : AlignJustify;
                    return (
                      <button
                        key={align}
                        onClick={() => updateSetting('alignment', align)}
                        className={`flex-1 flex justify-center items-center py-1.5 rounded-none transition-all ${
                          settings.alignment === align
                            ? 'bg-[#1a1a1a] text-white font-bold shadow-none'
                            : 'text-[#1a1a1a]/60 hover:text-[#1a1a1a]'
                        }`}
                        title={align === 'right' ? 'يمين' : align === 'center' ? 'وسط' : align === 'left' ? 'يسار' : 'ضبط'}
                      >
                        <Icon className="w-4 h-4" />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Page Setup & Margins */}
          <div className="bg-white border-2 border-[#1a1a1a] p-4 rounded-none shadow-none">
            <div className="flex items-center gap-2 mb-3 pb-2 border-b border-[#1a1a1a]/10">
              <Layout className="w-4 h-4 text-[#1a1a1a]" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#1a1a1a]">تخطيط الورقة والهوامش</h3>
            </div>

            <div className="space-y-4">
              {/* Page Size & Margins */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase font-bold tracking-[0.15em] text-[#1a1a1a]/50 mb-1.5">حجم الصفحة</label>
                  <select
                    value={settings.pageSize}
                    onChange={(e) => updateSetting('pageSize', e.target.value as PageSize)}
                    className="w-full text-xs font-bold py-1.5 px-2 bg-[#fcfaf7] border border-[#1a1a1a] rounded-none text-[#1a1a1a] focus:outline-none"
                  >
                    <option value="A4">A4 Portrait</option>
                    <option value="Letter">Letter Portrait</option>
                  </select>
                </div>
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-[10px] uppercase font-bold tracking-[0.15em] text-[#1a1a1a]/50">الهوامش</label>
                    <span className="text-xs font-mono font-bold text-[#1a1a1a]">{settings.margin}pt</span>
                  </div>
                  <input
                    type="range"
                    min="18"
                    max="108"
                    step="9"
                    value={settings.margin}
                    onChange={(e) => updateSetting('margin', parseInt(e.target.value))}
                    className="w-full h-1 bg-[#1a1a1a]/20 rounded-none appearance-none cursor-pointer accent-[#1a1a1a]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Section 3: Open-Source Engine and Local Independence */}
          <div className="bg-white border-2 border-[#1a1a1a] p-4 rounded-none shadow-none">
            <div className="flex items-center gap-2 mb-3 pb-2 border-b border-[#1a1a1a]/10">
              <Shield className="w-4 h-4 text-[#1a1a1a]" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#1a1a1a]">بنية النظام والخصوصية</h3>
            </div>
            <div className="space-y-3 text-[11px] leading-relaxed text-[#1a1a1a]/80 font-sans">
              <p>
                هذا التطبيق يعمل كأداة برمجية <strong>مستقلة بالكامل</strong> ومفتوحة المصدر. لا نرسل بياناتك لأي خادم خارجي.
              </p>
              <div className="space-y-1.5 border-t border-[#1a1a1a]/10 pt-2 font-mono text-[10px]">
                <div className="flex justify-between">
                  <span className="opacity-60">محرك الرندرة:</span>
                  <span className="font-bold">jsPDF (Client-Side)</span>
                </div>
                <div className="flex justify-between">
                  <span className="opacity-60">تخزين البيانات:</span>
                  <span className="font-bold">مستعرض محلي (Local)</span>
                </div>
                <div className="flex justify-between">
                  <span className="opacity-60">الأمان والخصوصية:</span>
                  <span className="font-bold text-emerald-700">مغلق 100% (أوفلاين)</span>
                </div>
                <div className="flex justify-between">
                  <span className="opacity-60">بناء وتنسيق:</span>
                  <span className="font-bold">React + Tailwind</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
