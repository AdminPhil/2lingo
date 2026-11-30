import Link from "next/link";
import Image from "next/image";

type Props = {
  title: string;
  journeyHref?: string;
};

export const Header = ({ title, journeyHref = "/quests#journey" }: Props) => {
  return (
    <div className="sticky top-[50px] lg:top-0 bg-white pt-1.5 pb-2.5 -mt-1.5 lg:pt-[28px] lg:mt-[-28px] lg:pb-3 flex items-center justify-between gap-2 border-b-2 mb-5 text-neutral-400 z-40 lg:z-50">
      <div className="flex items-center gap-x-2 shrink-0">
        <Image 
          src="/hr.svg" 
          height={24} 
          width={32} 
          alt="Hrvatska" 
          className="rounded border shadow-sm" 
        />
        <span className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">
          Hrvatski
        </span>
      </div>
      <h1 className="font-bold text-base sm:text-lg text-neutral-700 min-w-0 truncate">
        {title}
      </h1>
      <Link
        href={journeyHref}
        title="View 12-World Croatian Journey Passport"
        className="shrink-0 inline-flex items-center gap-1.5 h-8 px-3 rounded-full bg-blue-50 hover:bg-blue-100 border border-blue-200 hover:border-blue-300 text-blue-900 text-xs font-bold tracking-wide transition shadow-sm whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
      >
        <span aria-hidden="true">🗺️</span>
        <span>Journey</span>
      </Link>
    </div>
  );
};
