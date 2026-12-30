import { ArrowUpRight } from 'lucide-react';

interface LokaleButtonProps {
  label: string;
  variant?: 'solid' | 'line' | 'white' | 'white-line';
  onClick?: () => void;
  href?: string;
  target?: string;
  rel?: string;
}

export function LokaleButton({
  label,
  variant = 'solid',
  onClick,
  href,
  target,
  rel,
}: LokaleButtonProps) {
  const pillClasses =
    variant === 'solid'
      ? 'bg-[#194D2E] text-white group-hover:bg-[#123922]'
      : variant === 'white'
      ? 'bg-white text-[#194D2E] group-hover:bg-[#EAF2ED] group-hover:text-[#123922]'
      : variant === 'white-line'
      ? 'bg-transparent border border-white/45 text-white group-hover:bg-white/10 group-hover:border-white'
      : 'bg-white border border-[#0F1A14]/15 text-[#0F1A14] group-hover:border-[#194D2E] group-hover:text-[#194D2E]';

  const circleClasses =
    variant === 'solid'
      ? 'bg-[#194D2E] text-white group-hover:bg-[#123922]'
      : variant === 'white'
      ? 'bg-white text-[#194D2E] group-hover:bg-[#EAF2ED] group-hover:text-[#123922]'
      : variant === 'white-line'
      ? 'bg-transparent border border-white/45 text-white group-hover:bg-white/10 group-hover:border-white'
      : 'bg-white border border-[#0F1A14]/15 text-[#0F1A14] group-hover:border-[#194D2E] group-hover:text-[#194D2E]';

  const content = (
    <>
      <span
        className={`inline-flex items-center h-12 px-[22px] rounded-full text-[15px] font-semibold leading-none whitespace-nowrap transition-colors duration-200 ${pillClasses}`}
      >
        {label}
      </span>
      <span
        aria-hidden="true"
        className={`inline-flex items-center justify-center w-12 h-12 rounded-full shrink-0 transition-all duration-200 group-hover:rotate-45 ${circleClasses}`}
      >
        <ArrowUpRight className="w-5 h-5" />
      </span>
    </>
  );

  const wrapperClass =
    'group inline-flex items-center gap-1.5 h-12 shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#194D2E] focus-visible:ring-offset-2 rounded-full';

  if (href) {
    return (
      <a href={href} target={target} rel={rel} className={wrapperClass}>
        {content}
      </a>
    );
  }

  return (
    <button type="button" onClick={onClick} className={wrapperClass}>
      {content}
    </button>
  );
}
