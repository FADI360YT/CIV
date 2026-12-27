import { useState } from 'react';
import { BookOpen } from 'lucide-react';

interface LessonImageProps {
  src: string;
  alt: string;
  caption: string;
  captionAr: string;
  cropScale?: boolean;
  plateLabel?: string;
}

export function LessonImage({
  src,
  alt,
  caption,
  captionAr,
  cropScale,
  plateLabel = 'ARCHIVAL PLATE',
}: LessonImageProps) {
  const [failed, setFailed] = useState(false);

  return (
    <figure className="border-[1.5px] border-[#1C1917] bg-[#FAF7F2] plate-shadow">
      <div className="px-3 py-1.5 border-b border-[#1C1917] flex items-center justify-between gap-2 font-mono-meta text-[9px] uppercase tracking-[0.12em] text-[#5A524B] bg-[#F5EFEB]">
        <span>{plateLabel}</span>
        <span>Archive Engraving</span>
      </div>
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#E8E2D8]">
        {failed ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-[#EFE8E1]">
            <BookOpen className="w-9 h-9 text-[#8E1616] mb-2 opacity-80" />
            <p className="text-sm italic text-[#1C1917]">{caption}</p>
          </div>
        ) : (
          <img
            src={src}
            alt={alt}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setFailed(true)}
            className={`w-full h-full object-cover sepia-[0.08] contrast-[1.03] ${cropScale ? 'scale-[1.06]' : ''}`}
          />
        )}
      </div>
      <figcaption className="px-3 py-2 border-t border-[#1C1917] flex flex-col gap-0.5 text-xs text-[#26211E]">
        <span className="italic">{caption}</span>
        <span dir="rtl" className="font-arabic text-[11px] text-right text-[#2F3E46]">
          {captionAr}
        </span>
      </figcaption>
    </figure>
  );
}
