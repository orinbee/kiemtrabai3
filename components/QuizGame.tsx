import React, { useState, useEffect } from 'react';
import { type Question, type Character, type PlayerAnswer, QuestionType, type GameResults } from '../types';
import { evaluateShortAnswer, getHint } from '../services/geminiService';
import { AVATAR_MAP } from '../constants';
import Loader from './common/Loader';

interface QuizGameProps {
  quiz: Question[];
  character: Character;
  onQuizCompleted: (results: GameResults) => void;
}

const QuizGame: React.FC<QuizGameProps> = ({ quiz, character, onQuizCompleted }) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | boolean | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [playerAnswers, setPlayerAnswers] = useState<PlayerAnswer[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [inputValue, setInputValue] = useState('');
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [hint, setHint] = useState<string | null>(null);
  const [isHintLoading, setIsHintLoading] = useState(false);
  const [hintRequested, setHintRequested] = useState(false);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Gamification state
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [scoreChange, setScoreChange] = useState<number | null>(null);


  const currentQuestion = quiz[currentQuestionIndex];
  const progressPercentage = ((currentQuestionIndex) / quiz.length) * 100;

  const processAnswer = (answer: string | boolean, correct: boolean, explanation: string) => {
    setIsAnswered(true);
    setSelectedAnswer(answer);
    setFeedback(explanation);
    setIsCorrect(correct);

    if (correct) {
        const points = 100 + (streak * 10);
        setScore(prev => prev + points);
        setStreak(prev => prev + 1);
        setScoreChange(points);
        setTimeout(() => setScoreChange(null), 1000);
    } else {
        setMaxStreak(prev => Math.max(prev, streak));
        setStreak(0);
    }

    const answerString = typeof answer === 'boolean' ? (answer ? 'Đúng' : 'Sai') : answer;
    
    const newAnswer: PlayerAnswer = {
      question: currentQuestion.question,
      answer: answerString,
      isCorrect: correct,
    };
    setPlayerAnswers(prev => [...prev, newAnswer]);
  };

  const handleOptionSelect = (answer: string | boolean) => {
    if (isAnswered) return;
    let correct = false;
    switch (currentQuestion.type) {
        case QuestionType.MULTIPLE_CHOICE:
            correct = answer === currentQuestion.correctAnswer;
            break;
        case QuestionType.TRUE_FALSE:
            correct = answer === currentQuestion.correctAnswer;
            break;
    }
    processAnswer(answer, correct, currentQuestion.explanation);
  };
  
  const handleTextSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      if (isAnswered || !inputValue.trim()) return;
      const studentAnswer = inputValue.trim();

      if (currentQuestion.type === QuestionType.FILL_IN_THE_BLANK) {
        const correct = studentAnswer.toLowerCase() === currentQuestion.correctAnswer.toLowerCase();
        processAnswer(studentAnswer, correct, currentQuestion.explanation);
      } else if (currentQuestion.type === QuestionType.SHORT_ANSWER) {
        setIsEvaluating(true);
        const result = await evaluateShortAnswer(currentQuestion.question, studentAnswer, currentQuestion.correctAnswer);
        setIsEvaluating(false);
        processAnswer(studentAnswer, result.isCorrect, result.feedback);
      }
  };

  const handleNextQuestion = () => {
    setIsTransitioning(true);
    setTimeout(() => {
      if (currentQuestionIndex < quiz.length - 1) {
        setCurrentQuestionIndex(prev => prev + 1);
      } else {
        const finalMaxStreak = Math.max(maxStreak, streak);
        onQuizCompleted({ answers: playerAnswers, finalScore: score, maxStreak: finalMaxStreak });
        return;
      }

      setSelectedAnswer(null);
      setIsAnswered(false);
      setFeedback(null);
      setInputValue('');
      setIsCorrect(null);
      setIsEvaluating(false);
      setHint(null);
      setIsHintLoading(false);
      setHintRequested(false);
      setIsTransitioning(false);
    }, 300);
  };

  const handleHintClick = async () => {
    if (isAnswered || hintRequested) return;
    setIsHintLoading(true);
    setHintRequested(true);
    const generatedHint = await getHint(currentQuestion.question);
    setHint(generatedHint);
    setIsHintLoading(false);
  };
  
  const getButtonClass = (option: string | boolean) => {
    if (!isAnswered) {
      return 'bg-white/20 hover:bg-white/30 hover:-translate-y-1 active:scale-95';
    }
    
    let isTheCorrectAnswer = false;
    if(currentQuestion.type === QuestionType.MULTIPLE_CHOICE || currentQuestion.type === QuestionType.TRUE_FALSE) {
        isTheCorrectAnswer = option === currentQuestion.correctAnswer;
    }

    if (isTheCorrectAnswer) {
      return 'bg-green-500/80 animate-correct-answer';
    }
    if (option === selectedAnswer) {
      return 'bg-red-500/80 animate-incorrect-answer';
    }
    return 'bg-white/10 opacity-60';
  };

  const renderQuestionBody = () => {
    switch(currentQuestion.type) {
        case QuestionType.MULTIPLE_CHOICE:
            return (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {currentQuestion.options.map((option, index) => (
                        <button
                        key={index}
                        onClick={() => handleOptionSelect(option)}
                        disabled={isAnswered}
                        className={`p-4 rounded-lg text-left text-lg font-medium transition-all duration-300 ${getButtonClass(option)} ${!isAnswered ? 'cursor-pointer' : 'cursor-default'}`}
                        >
                        <span className="font-bold mr-2">{String.fromCharCode(65 + index)}.</span>
                        {option}
                        </button>
                    ))}
                </div>
            );
        case QuestionType.TRUE_FALSE:
            return (
                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[true, false].map((option) => (
                         <button key={String(option)} onClick={() => handleOptionSelect(option)} disabled={isAnswered} className={`p-4 rounded-lg text-center text-xl font-bold transition-all duration-300 ${getButtonClass(option)} ${!isAnswered ? 'cursor-pointer' : 'cursor-default'}`}>
                            {option ? 'Đúng' : 'Sai'}
                        </button>
                    ))}
                </div>
            );
        case QuestionType.FILL_IN_THE_BLANK:
        case QuestionType.SHORT_ANSWER:
            return (
                <form onSubmit={handleTextSubmit}>
                    <textarea
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        placeholder={currentQuestion.type === QuestionType.FILL_IN_THE_BLANK ? "Điền câu trả lời..." : "Viết câu trả lời của em..."}
                        className="w-full h-24 p-4 rounded-xl bg-white/20 border border-white/30 focus:ring-2 focus:ring-yellow-400 focus:outline-none placeholder-indigo-200 text-white transition duration-300 resize-none"
                        disabled={isAnswered || isEvaluating}
                        rows={currentQuestion.type === QuestionType.SHORT_ANSWER ? 3 : 1}
                    />
                    <button type="submit" disabled={isAnswered || isEvaluating || !inputValue.trim()} className="mt-4 w-full flex items-center justify-center bg-green-500 text-white font-bold py-3 px-8 rounded-full text-lg shadow-lg hover:bg-green-400 transform hover:scale-105 transition-all duration-300 disabled:bg-gray-500 disabled:cursor-not-allowed">
                        {isEvaluating ? <><Loader /><span className="ml-2">AI Đang Chấm Bài...</span></> : 'Trả Lời'}
                    </button>
                </form>
            );
        default:
            return <div>Lỗi: Dạng câu hỏi không xác định.</div>;
    }
  }

  return (
    <div className="w-full animate-fade-in-up">
        <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-3">
                <div className="relative">
                    <img src={AVATAR_MAP[character.avatar]} alt={character.name} className="w-16 h-16 bg-white/30 rounded-full p-1" />
                    {scoreChange && (
                        <div key={Date.now()} className="absolute top-0 right-0 bg-yellow-300 text-indigo-800 text-sm font-bold px-2 py-0.5 rounded-full animate-pop-in">
                            +{scoreChange}
                        </div>
                    )}
                </div>
                <div>
                    <span className="font-bold text-xl">{character.name}</span>
                    <div className="flex items-center gap-4 mt-1">
                        <div className="text-lg font-semibold text-yellow-300">
                           Điểm: {score}
                        </div>
                         {streak > 1 && (
                            <div className="flex items-center gap-1 text-orange-400 font-bold animate-fade-in">
                                <span>🔥</span>
                                <span>x{streak}</span>
                            </div>
                        )}
                    </div>
                </div>
            </div>
            <div className="text-lg font-semibold">
                Câu hỏi: {currentQuestionIndex + 1} / {quiz.length}
            </div>
        </div>

      <div className="w-full bg-white/20 rounded-full h-4 mb-6 overflow-hidden">
        <div className="bg-green-400 h-4 rounded-full transition-all duration-500 ease-out" style={{ width: `${progressPercentage}%` }}></div>
      </div>

      <div className={isTransitioning ? 'animate-slide-out-to-left' : 'animate-slide-in-from-right'}>
        <h3 className="text-2xl font-semibold mb-2 text-center whitespace-pre-wrap min-h-[96px] flex items-center justify-center">{currentQuestion.question}</h3>
        
        <div className="text-center mb-6 min-h-[60px]">
            {!isAnswered && (
                <button
                    onClick={handleHintClick}
                    disabled={hintRequested || isHintLoading}
                    className="flex items-center justify-center mx-auto bg-blue-500/80 text-white font-semibold py-2 px-5 rounded-full text-sm shadow-md hover:bg-blue-400 transform hover:scale-105 transition-all duration-300 disabled:bg-gray-500 disabled:cursor-not-allowed disabled:scale-100"
                >
                    {isHintLoading ? ( <><Loader /><span className="ml-2">Đang suy nghĩ...</span></> ) : ( <>💡<span className="ml-2">{hintRequested ? 'Đã dùng gợi ý' : 'Cần gợi ý?'}</span></> )}
                </button>
            )}
            {hint && (<div className="mt-4 p-3 rounded-lg bg-black/30 animate-fade-in text-indigo-200 italic"><p><strong>Gợi ý:</strong> {hint}</p></div>)}
        </div>
        
        {renderQuestionBody()}
      </div>

      {isAnswered && (
        <div className="mt-6 p-4 rounded-lg bg-black/30 animate-fade-in-up">
            <div>
              <h4 className={`text-xl font-bold mb-2 ${isCorrect ? 'text-green-300' : 'text-red-300'}`}>
                {isCorrect ? 'Chính xác!' : 'Chưa đúng rồi!'}
              </h4>
              <p className="text-indigo-100">{feedback}</p>
            </div>
          <button onClick={handleNextQuestion} className="mt-4 w-full bg-yellow-400 text-indigo-800 font-bold py-3 px-6 rounded-full text-lg shadow-lg hover:bg-yellow-300 transform hover:scale-105 transition-all duration-300">
            {currentQuestionIndex < quiz.length - 1 ? 'Câu Tiếp Theo' : 'Xem Kết Quả'}
          </button>
        </div>
      )}
    </div>
  );
};

export default QuizGame;