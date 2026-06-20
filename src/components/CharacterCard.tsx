import { Check, Sparkles } from "lucide-react";
import type { Character } from "@/types";
import RadarChart from "./RadarChart";

interface CharacterCardProps {
  character: Character;
  selected: boolean;
  onClick: () => void;
}

export default function CharacterCard({
  character,
  selected,
  onClick,
}: CharacterCardProps) {
  return (
    <div
      onClick={onClick}
      className={`card-hover relative p-6 flex flex-col items-center text-center transition-all duration-300 cursor-pointer animate-slide-up ${
        selected
          ? "ring-4 ring-accent-400 border-accent-400 shadow-glow scale-[1.02]"
          : "hover:border-accent-200"
      }`}
    >
      {selected && (
        <div className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-accent-500 text-white flex items-center justify-center shadow-lg animate-bounce">
          <Check className="w-5 h-5" />
        </div>
      )}

      <div
        className={`w-24 h-24 rounded-full flex items-center justify-center text-5xl mb-4 ${
          selected
            ? "bg-gradient-to-br from-accent-100 to-accent-200 shadow-glow"
            : "bg-gradient-to-br from-primary-50 to-primary-100"
        } transition-all duration-300`}
      >
        {character.avatar}
      </div>

      <h3 className="heading-md text-primary-800 mb-2">{character.name}</h3>

      <div className="flex flex-wrap gap-1.5 justify-center mb-4">
        {character.tags.map((tag, i) => (
          <span
            key={i}
            className="tag bg-primary-50 text-primary-600 border border-primary-100"
          >
            {tag}
          </span>
        ))}
      </div>

      <p className="text-sm text-primary-600 mb-4 leading-relaxed min-h-[60px]">
        {character.description}
      </p>

      <div className="w-full mb-3 scale-75 origin-top">
        <RadarChart stats={character.initialStats} size={180} />
      </div>

      <div className="mt-2 w-full p-3 rounded-lg bg-accent-50 border border-accent-200">
        <div className="flex items-center gap-1.5 text-accent-700 text-xs font-medium justify-center mb-1">
          <Sparkles className="w-3.5 h-3.5" />
          <span>角色加成</span>
        </div>
        <p className="text-xs text-accent-600">{character.bonus}</p>
      </div>
    </div>
  );
}
