import React from 'react';
import { type Question, type GameResults, type PlayerAnswer, QuestionType } from '../types';

interface ReviewScreenProps {
  quiz: Question[];
  results: GameResults;
  onPlayAgain: () => void;
  onBackToResults: () => void;
}

const getCorrectAnswerText = (question: Question): string => {
    switch (question.type) {
        case QuestionType.TRUE_FALSE:
            return question.correctAnswer ? 'Đúng' : 'Sai';
        case QuestionType.MULTIPLE_CHOICE:
        case QuestionType.FILL_IN_THE_BLANK:
        case QuestionType.SHORT_ANSWER:
            return question.correctAnswer;
        default:
            return '';
    }
};


const ReviewCard: React.FC<{ question: Question; playerAnswer?: PlayerAnswer; index: number }> = ({ question, playerAnswer, index }) => {
    const isCorrect = playerAnswer?.isCorrect ?? false;
    const userAnswer = playerAnswer?.answer ?? "Chưa trả lời";

    return (
        <div className={`p-4 rounded-xl border-2 ${isCorrect ? 'border-green-500/50 bg-green-500/10' : 'border-red-500/50 bg-red-500/10'}`}>
            <h4 className="font-bold text-lg text-white">Câu {index + 1}: {question.question}</h4>
            
            <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                {/* User's Answer */}
                <div className="bg-black/20 p-3 rounded-lg">
                    <p className="font-semibold text-indigo-200 mb-1">Câu trả lời của em:</p>
                    <div className="flex items-start gap-2">
                        <span className={`text-xl font-bold ${isCorrect ? 'text-green-400' : 'text-red-400'}`}>{isCorrect ? '✔' : '✘'}</span>
                        <p className="text-white">{userAnswer}</p>
                    </div>
                </div>

                {/* Correct Answer */}
                {!isCorrect && (
                    <div className="bg-black/20 p-3 rounded-lg">
                        <p className="font-semibold text-indigo-200 mb-1">Đáp án đúng:</p>
                        <p className="text-green-300 font-medium">{getCorrectAnswerText(question)}</p>
                    </div>
                )}
            </div>

            {/* Explanation */}
            <div className="mt-3 bg-black/20 p-3 rounded-lg">
                <p className="font-semibold text-yellow-300 mb-1">Giải thích:</p>
                <p className="text-indigo-100 text-sm">{question.explanation}</p>
            </div>
        </div>
    );
};

const ReviewScreen: React.FC<ReviewScreenProps> = ({ quiz, results, onPlayAgain, onBackToResults }) => {
    const { answers } = results;

    return (
        <div className="w-full animate-fade-in-up">
            <h2 className="text-3xl font-bold text-white mb-4 text-center">Xem Lại Bài Làm</h2>
            
            <div className="max-h-[60vh] overflow-y-auto space-y-4 pr-3 -mr-3">
                {quiz.map((q, index) => {
                    const playerAnswer = answers.find(a => a.question === q.question);
                    return <ReviewCard key={index} question={q} playerAnswer={playerAnswer} index={index} />;
                })}
            </div>

            <div className="flex flex-col sm:flex-row gap-4 mt-8 justify-center">
                 <button
                    onClick={onBackToResults}
                    className="bg-indigo-400 text-white font-bold py-3 px-8 rounded-full text-lg shadow-lg hover:bg-indigo-300 transform hover:scale-105 transition-all duration-300"
                >
                    Về Màn Hình Kết Quả
                </button>
                <button
                    onClick={onPlayAgain}
                    className="bg-yellow-400 text-indigo-800 font-bold py-3 px-8 rounded-full text-lg shadow-lg hover:bg-yellow-300 transform hover:scale-105 transition-all duration-300"
                >
                    Chơi Lại
                </button>
            </div>
        </div>
    );
};

export default ReviewScreen;
