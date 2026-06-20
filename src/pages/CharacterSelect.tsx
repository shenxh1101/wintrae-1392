import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, UserPlus } from "lucide-react";
import CharacterCard from "@/components/CharacterCard";
import { characters } from "@/data/characters";
import { useGameStore } from "@/store/gameStore";
import { getCharacterById } from "@/data/characters";

export default function CharacterSelect() {
  const navigate = useNavigate();
  const [selectedId, setSelectedId] = useState<string | null>(
    useGameStore.getState().selectedCharacterId
  );
  const setCharacter = useGameStore((s) => s.setCharacter);

  const handleConfirm = () => {
    if (!selectedId) return;
    const char = getCharacterById(selectedId);
    if (char) {
      setCharacter(char.id, char.initialStats);
    }
    navigate("/level-select");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-accent-50/30">
      <div className="container mx-auto px-6 py-8">
        <button
          onClick={() => navigate("/")}
          className="inline-flex items-center gap-2 text-primary-600 hover:text-primary-800 transition-colors mb-8"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="font-medium">返回首页</span>
        </button>

        <div className="text-center mb-12 animate-fade-in">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary-100 text-primary-600 text-sm font-medium mb-4">
            <UserPlus className="w-4 h-4" />
            <span>第一步 · 选择你的角色</span>
          </div>
          <h1 className="heading-lg text-primary-800 mb-3">选择你的项目助理</h1>
          <p className="text-primary-600 max-w-xl mx-auto">
            每个角色有不同的初始属性和加成，选择最适合你的角色开始游戏。
            <br />
            不同的初始属性会影响你在会议中的容错空间。
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl mx-auto mb-12">
          {characters.map((char, i) => (
            <div key={char.id} style={{ animationDelay: `${i * 100}ms` }}>
              <CharacterCard
                character={char}
                selected={selectedId === char.id}
                onClick={() => setSelectedId(char.id)}
              />
            </div>
          ))}
        </div>

        <div className="flex justify-center">
          <button
            onClick={handleConfirm}
            disabled={!selectedId}
            className="btn-primary inline-flex items-center gap-2 text-lg px-10 py-4"
          >
            <span>确认角色，进入关卡</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
