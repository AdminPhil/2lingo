import { cn } from "@/lib/utils";
import { challengeOptions, challenges } from "@/db/schema";

import { Card } from "./card";

type Props = {
  options: typeof challengeOptions.$inferSelect[];
  onSelect: (id: number) => void;
  status: "correct" | "wrong" | "none";
  selectedOption?: number;
  disabled?: boolean;
  type: typeof challenges.$inferSelect["type"];
  muteAudio?: boolean;
};

export const Challenge = ({
  options,
  onSelect,
  status,
  selectedOption,
  disabled,
  type,
  muteAudio = false,
}: Props) => {
  const hasImages = options.some((option) => Boolean(option.imageSrc));

  return (
    <div className={cn(
      "grid gap-2.5 sm:gap-3",
      type === "ASSIST" && "grid-cols-1",
      type === "SELECT" && hasImages && "grid-cols-2 lg:grid-cols-[repeat(auto-fit,minmax(0,1fr))]",
      type === "SELECT" && !hasImages && "grid-cols-1 sm:grid-cols-2"
    )}>
      {options.map((option, i) => (
        <Card
          key={option.id}
          id={option.id}
          text={option.text}
          imageSrc={option.imageSrc}
          shortcut={`${i + 1}`}
          selected={selectedOption === option.id}
          onClick={() => onSelect(option.id)}
          status={status}
          audioSrc={option.audioSrc}
          disabled={disabled}
          type={type}
          muteAudio={muteAudio}
        />
      ))}
    </div>
  );
};
