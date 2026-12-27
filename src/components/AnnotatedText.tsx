import { parseAnnotatedText } from '../utils/studyLogic';
import { GLOSSARY_MAP } from '../data/glossary';

interface AnnotatedTextProps {
  text: string;
  activeTermId: string | null;
  onSelectTerm: (termId: string) => void;
}

export function AnnotatedText({ text, activeTermId, onSelectTerm }: AnnotatedTextProps) {
  const segments = parseAnnotatedText(text);

  return (
    <span>
      {segments.map((segment, index) => {
        if (segment.type === 'text') {
          return <span key={index}>{segment.value}</span>;
        }
        const term = GLOSSARY_MAP[segment.termId];
        if (!term) {
          return <span key={index}>{segment.display}</span>;
        }
        const isActive = activeTermId === term.id;
        return (
          <button
            key={`${term.id}-${index}`}
            type="button"
            onClick={() => onSelectTerm(term.id)}
            aria-label={`Explain word: ${segment.display}`}
            className={`vocab-trigger ${isActive ? 'vocab-trigger-active' : ''}`}
          >
            {segment.display}
          </button>
        );
      })}
    </span>
  );
}
