import React, { useState, useEffect } from 'react';
import { type Question, type GameResults, type Character, type Badge } from '../types';
import { analyzeResults, generateBadge } from '../services/geminiService';
import { AVATAR_MAP } from '../constants';
import Loader from './common/Loader';

// Make confetti available globally
declare const confetti: any;

interface ResultsScreenProps {
  quiz: Question[];
  results: GameResults;
  character: Character;
  onPlayAgain: () => void;
  onReview: () => void;
  analysis: string | null;
  badge: Badge | null;
  setAnalysis: (analysis: string) => void;
  setBadge: (badge: Badge) => void;
}

const useTypingEffect = (text: string, speed = 30) => {
    const [displayedText, setDisplayedText] = useState('');

    useEffect(() => {
        if (!text) return;

        setDisplayedText(''); // Reset on text change
        let i = 0;
        const intervalId = setInterval(() => {
            setDisplayedText(prev => prev + text.charAt(i));
            i++;
            if (i > text.length) {
                clearInterval(intervalId);
            }
        }, speed);

        return () => clearInterval(intervalId);
    }, [text, speed]);

    return displayedText;
};


const ResultsScreen: React.FC<ResultsScreenProps> = ({ quiz, results, character, onPlayAgain, onReview, analysis, badge, setAnalysis, setBadge }) => {
  const [isLoading, setIsLoading] = useState(!analysis || !badge);
  const displayedAnalysis = useTypingEffect(analysis || '');

  const { answers, finalScore, maxStreak } = results;
  const score = answers.filter(a => a.isCorrect).length;
  const totalQuestions = quiz.length;
  const percentage = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;
  
  useEffect(() => {
    if (typeof confetti !== 'function' || percentage < 50) return;

    const duration = 2 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0, colors: ['#facc15', '#4ade80', '#60a5fa', '#f472b6', '#ffffff'] };

    function randomInRange(min: number, max: number) {
      return Math.random() * (max - min) + min;
    }

    const interval = setInterval(function() {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);
      // since particles fall down, start a bit higher than random
      confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } }));
      confetti(Object.assign({}, defaults, { particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } }));
    }, 250);
    
    // Cleanup interval on component unmount
    return () => clearInterval(interval);
  }, [percentage]);


  const getFeedback = () => {
    if (percentage === 100) return { title: "Xuất Sắc!", color: "text-green-300" };
    if (percentage >= 75) return { title: "Tuyệt Vời!", color: "text-green-300" };
    if (percentage >= 50) return { title: "Làm Tốt Lắm!", color: "text-yellow-300" };
    return { title: "Cố Gắng Hơn Nhé!", color: "text-red-300" };
  };

  const feedback = getFeedback();

  useEffect(() => {
    const getAnalysisAndBadge = async () => {
      // Only fetch if data doesn't exist yet in the parent component
      if (!analysis || !badge) {
        setIsLoading(true);
        const [analysisResult, badgeResult] = await Promise.all([
          analyzeResults(quiz, answers),
          generateBadge(quiz, percentage)
        ]);
        setAnalysis(analysisResult);
        setBadge(badgeResult);
        setIsLoading(false);
      }
    };
    getAnalysisAndBadge();
  }, [quiz, answers, percentage, analysis, badge, setAnalysis, setBadge]);

  return (
    <div className="flex flex-col items-center text-center">
        <img src={AVATAR_MAP[character.avatar]} alt={character.name} className="w-24 h-24 bg-white/30 rounded-full p-2 border-4 border-white/50 mb-4 animate-pop-in" style={{animationDelay: '0.2s'}} />
        <h2 className={`text-4xl font-extrabold ${feedback.color} mb-4 animate-pop-in`} style={{animationDelay: '0.4s'}}>{feedback.title}</h2>
      
        <div className="animate-pop-in" style={{animationDelay: '0.6s'}}>
            <div className="bg-white/10 rounded-2xl p-4 flex items-center justify-center gap-6 md:gap-12">
                <div>
                    <div className="text-indigo-200 text-sm">ĐIỂM SỐ</div>
                    <div className="text-4xl font-bold text-yellow-300">{finalScore}</div>
                </div>
                <div className="border-l-2 border-white/20 h-12"></div>
                <div>
                    <div className="text-indigo-200 text-sm">TRẢ LỜI ĐÚNG</div>
                    <div className="text-4xl font-bold">{score}/{totalQuestions}</div>
                </div>
                 <div className="border-l-2 border-white/20 h-12"></div>
                <div>
                    <div className="text-indigo-200 text-sm">CHUỖI DÀI NHẤT</div>
                    <div className="text-4xl font-bold">🔥 {maxStreak}</div>
                </div>
            </div>
        </div>
        
      <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
        {/* AI Badge */}
        <div className="bg-black/30 p-6 rounded-2xl text-center flex flex-col items-center justify-center opacity-0 min-h-[150px]" style={{animation: 'fade-in-up 0.8s ease-out 1s forwards'}}>
            <h3 className="text-xl font-bold text-white mb-3">Huy Hiệu Đạt Được</h3>
            {isLoading ? (
                <Loader />
            ) : badge ? (
                <>
                    <div className="text-6xl mb-2 animate-pop-in">{badge.icon}</div>
                    <h4 className="text-2xl font-bold text-yellow-300">{badge.title}</h4>
                    <p className="text-indigo-200 mt-1">{badge.description}</p>
                </>
            ) : null}
        </div>

        {/* AI Analysis */}
        <div className="bg-black/30 p-6 rounded-2xl text-left opacity-0 min-h-[150px]" style={{animation: 'fade-in-up 0.8s ease-out 1.2s forwards'}}>
            <h3 className="text-xl font-bold text-white mb-3">Tớ nhận xét</h3>
            {isLoading ? (
            <div className="flex items-center justify-center py-4">
                <Loader />
                <span className="ml-3">Đang phân tích bài làm...</span>
            </div>
            ) : (
            <div className="prose prose-invert text-indigo-100 whitespace-pre-wrap text-sm">
                {displayedAnalysis.split('\n').map((line, index) => {
                    if (line.match(/^\d\./) || line.match(/^-/)) {
                    return <p key={index} className="!mt-1 !mb-1 ml-4 text-xs">{line}</p>;
                    }
                    if (line.trim().length > 0) {
                        return <p key={index} className="font-semibold text-white !mb-1 text-sm">{line}</p>;
                    }
                    return null;
                })}
            </div>
            )}
        </div>
      </div>


      <div className="flex flex-col sm:flex-row gap-4 mt-8 justify-center">
          <button
            onClick={onPlayAgain}
            className="bg-indigo-400 text-white font-bold py-4 px-10 rounded-full text-lg shadow-lg hover:bg-indigo-300 transform hover:scale-105 transition-all duration-300 opacity-0"
            style={{animation: 'fade-in-up 0.8s ease-out 1.6s forwards'}}
          >
            Chơi Lại
          </button>
          <button
            onClick={onReview}
            className="bg-yellow-400 text-indigo-800 font-bold py-4 px-10 rounded-full text-lg shadow-lg hover:bg-yellow-300 transform hover:scale-105 transition-all duration-300 opacity-0"
            style={{animation: 'fade-in-up 0.8s ease-out 1.8s forwards'}}
          >
            Xem Lại Bài Làm
          </button>
      </div>
    </div>
  );
};

export default ResultsScreen;