import React, { useState, useEffect } from 'react';
import { type Question } from '../types';

// Make LZString available globally from the script tag
declare const LZString: any;

interface ShareScreenProps {
  quiz: Question[];
  onStartPlaying: () => void;
}

const ShareScreen: React.FC<ShareScreenProps> = ({ quiz, onStartPlaying }) => {
  const [shareLink, setShareLink] = useState('');
  const [isCopied, setIsCopied] = useState(false);

  useEffect(() => {
    if (quiz.length > 0) {
      try {
        const jsonString = JSON.stringify(quiz);
        const compressed = LZString.compressToEncodedURIComponent(jsonString);
        const link = `${window.location.origin}${window.location.pathname}?quiz=${compressed}`;
        setShareLink(link);
      } catch (error) {
        console.error("Error creating share link:", error);
        setShareLink("Không thể tạo link chia sẻ.");
      }
    }
  }, [quiz]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(shareLink).then(() => {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000); // Reset after 2 seconds
    });
  };

  return (
    <div className="flex flex-col items-center text-center animate-fade-in-up">
      <h2 className="text-3xl font-bold text-white mb-4">Tạo Đề Thành Công!</h2>
      <p className="text-indigo-200 mb-6 max-w-2xl">
        Sao chép và gửi liên kết bên dưới cho học sinh để bắt đầu làm bài.
      </p>
      <div className="w-full max-w-2xl mb-6">
        <input
          type="text"
          readOnly
          value={shareLink}
          className="w-full p-3 rounded-lg bg-white/10 border border-white/30 text-center text-white select-all"
        />
      </div>
      <div className="flex flex-col sm:flex-row gap-4">
        <button
          onClick={handleCopyLink}
          className="bg-green-500 text-white font-bold py-3 px-8 rounded-full text-lg shadow-lg hover:bg-green-400 transform hover:scale-105 transition-all duration-300 w-full sm:w-auto"
        >
          {isCopied ? 'Đã Sao Chép!' : 'Sao Chép Link'}
        </button>
        <button
          onClick={onStartPlaying}
          className="bg-yellow-400 text-indigo-800 font-bold py-3 px-8 rounded-full text-lg shadow-lg hover:bg-yellow-300 transform hover:scale-105 transition-all duration-300 w-full sm:w-auto"
        >
          Học Sinh Chơi Thử
        </button>
      </div>
    </div>
  );
};

export default ShareScreen;
