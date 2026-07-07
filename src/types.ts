export type PageSize = 'A4' | 'Letter';
export type FontFamily = 'Cairo' | 'Inter' | 'JetBrains Mono' | 'Amiri';
export type TextAlignment = 'right' | 'left' | 'center' | 'justify';

export interface PDFSettings {
  title: string;
  text: string;
  fontFamily: FontFamily;
  fontSize: number;
  lineHeight: number;
  alignment: TextAlignment;
  textColor: string;
  backgroundColor: string;
  margin: number; // in points (e.g., 54pt = 0.75 in)
  pageSize: PageSize;
  showHeader: boolean;
  headerText: string;
  showFooter: boolean;
  footerText: string;
  showPageNumbers: boolean;
}

export const DEFAULT_SETTINGS: PDFSettings = {
  title: 'مستند_غير_معنون',
  text: `مرحباً بك في محول النصوص إلى PDF الاحترافي!

هذا التطبيق مصمم لمساعدتك على كتابة النصوص وتنسيقها، ثم تحويلها إلى ملفات PDF عالية الجودة بضغطة زر واحدة. 

ميزات التطبيق:
1. يدعم اللغة العربية بشكل كامل وصحيح دون أي مشاكل في شكل الحروف أو اتجاه الكتابة.
2. يدعم الكتابة باللغة الإنجليزية والفرنسية ولغات أخرى متعددة في نفس المستند.
3. يعمل بالكامل دون الحاجة للاتصال بالإنترنت (Offline-ready).
4. يمكنك تثبيته على هاتفك الذكي كبرنامج مستقل (PWA) عبر المتصفح.
5. خيارات تنسيق واسعة: تخصيص الخطوط، الأحجام، التباعد، الهوامش، ألوان النص والخلفية، وإضافة الترويسة والتذييل وأرقام الصفحات تلقائياً.

اكتب نصوصك هنا وابدأ بتعديل التنسيقات من اللوحة الجانبية، وسيتحدث العرض المباشر على اليسار تلقائياً ليوضح لك شكل الصفحات النهائي قبل التحميل.`,
  fontFamily: 'Cairo',
  fontSize: 16,
  lineHeight: 1.6,
  alignment: 'right',
  textColor: '#1e293b', // slate-800
  backgroundColor: '#ffffff',
  margin: 54, // 0.75 inch
  pageSize: 'A4',
  showHeader: true,
  headerText: 'مستند محول عبر تطبيق نص إلى PDF',
  showFooter: true,
  footerText: 'تم الإنشاء بواسطة تطبيق محول النصوص الذكي',
  showPageNumbers: true,
};
