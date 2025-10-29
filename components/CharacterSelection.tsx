
import React, { useState } from 'react';
import { CHARACTERS, AVATAR_MAP } from '../constants';
import { type Character } from '../types';

interface CharacterSelectionProps {
  onCharacterSelected: (character: Character) => void;
}

const CharacterSelection: React.FC<CharacterSelectionProps> = ({ onCharacterSelected }) => {
  const [selected, setSelected] = useState<Character | null>(null);

  return (
    <div className="flex flex-col items-center animate-fade-in-up">
      <h2 className="text-3xl font-bold text-white mb-2">Chọn Nhân Vật Đồng Hành</h2>
      <p className="text-indigo-200 mb-8">Ai sẽ cùng em chinh phục thử thách tri thức này?</p>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
        {CHARACTERS.map((char) => (
          <div
            key={char.name}
            onClick={() => setSelected(char)}
            className={`p-4 bg-white/20 rounded-2xl text-center cursor-pointer transition-all duration-300 border-4 ${selected?.name === char.name ? 'border-yellow-400 scale-110 shadow-2xl' : 'border-transparent hover:border-white/50 hover:scale-105'}`}
          >
            <img src={AVATAR_MAP[char.avatar]} alt={char.name} className="w-24 h-24 mx-auto mb-2" />
            <h3 className="font-bold text-lg">{char.name}</h3>
          </div>
        ))}
      </div>
      <button
        onClick={() => selected && onCharacterSelected(selected)}
        disabled={!selected}
        className="w-full max-w-xs bg-green-500 text-white font-bold py-4 px-8 rounded-full text-lg shadow-lg hover:bg-green-400 transform hover:scale-105 transition-all duration-300 disabled:bg-gray-500 disabled:cursor-not-allowed disabled:scale-100"
      >
        Bắt Đầu Chơi
      </button>
    </div>
  );
};

export default CharacterSelection;