import React, { useState, useEffect } from 'react';
import { type Question, QuestionType } from '../types';
import { analyzeQuizForTeacher } from '../services/geminiService';
import Loader from './common/Loader';

interface TeacherDashboardProps {
  quiz: Question[];
  onApprove: () => void;
}

const useTypingEffect = (text: string, speed = 20) => {
    const [displayedText, setDisplayedText] = useState('');

    useEffect(() => {
        if (!text) return;
        setDisplayedText('');
        let i = 0;
        const intervalId = setInterval(() => {
            if (i < text.length) {
                setDisplayedText(prev => prev + text.charAt(i));
                i++;
            } else {
                clearInterval(intervalId);
            }
        }, speed);
        return () => clearInterval(intervalId);
    }, [text, speed]);
    return displayedText;
};

const QuestionReviewCard: React.FC<{ question: Question; index: number }> = ({ question, index }) => {
    const renderAnswer = () => {
        switch (question.type) {
            case QuestionType.MULTIPLE_CHOICE:
                return (
                    <ul className="space-y-2 mt-2">
                        {question.options.map((opt, i) => (
                            <li key={i} className={`p-2 rounded-md text-sm ${opt === question.correctAnswer ? 'bg-green-500/30 text-green-100 font-semibold' : 'bg-black/20'}`}>
                                {String.fromCharCode(65 + i)}. {opt}
                            </li>
                        ))}
                    </ul>
                );
            case QuestionType.TRUE_FALSE:
                return <p className="mt-2 font-semibold text-green-300">Đáp án đúng: {question.correctAnswer ? 'Đúng' : 'Sai'}</p>;
            case QuestionType.FILL_IN_THE_BLANK:
            case QuestionType.SHORT_ANSWER:
                return <p className="mt-2 font-semibold text-green-300">Đáp án mẫu: {question.correctAnswer}</p>;
        }
    };

    return (
        <div className="bg-white/10 p-4 rounded-xl border border-white/20">
            <p className="text-sm font-semibold text-indigo-200">Câu {index + 1} ({question.type.replace('_', ' ').toLowerCase()})</p>
            <p className="mt-1 font-medium text-white">{question.question}</p>
            {renderAnswer()}
        </div>
    );
};


const TeacherDashboard: React.FC<TeacherDashboardProps> = ({ quiz, onApprove }) => {
    const [analysis, setAnalysis] = useState('');
    const [isLoading, setIsLoading] = useState(true);
    const displayedAnalysis = useTypingEffect(analysis);

    useEffect(() => {
        const getAnalysis = async () => {
            setIsLoading(true);
            const result = await analyzeQuizForTeacher(quiz);
            setAnalysis(result);
            setIsLoading(false);
        };
        getAnalysis();
    }, [quiz]);

    return (
        <div className="animate-fade-in-up">
            <h2 className="text-3xl font-bold text-white mb-2 text-center">Xem Lại & Phê Duyệt</h2>
            <p className="text-indigo-200 mb-6 text-center max-w-3xl mx-auto">Kiểm tra lại các câu hỏi do AI tạo ra và xem phân tích trước khi gửi cho học sinh.</p>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Left Column: AI Analysis */}
                <div className="bg-black/30 p-6 rounded-2xl border border-white/20">
                    <h3 className="text-xl font-bold text-yellow-300 mb-4">Phân Tích Của AI</h3>
                    {isLoading ? (
                        <div className="flex items-center justify-center py-8">
                            <Loader />
                            <span className="ml-3">AI đang phân tích bộ đề...</span>
                        </div>
                    ) : (
                        <div className="prose prose-invert text-indigo-100 whitespace-pre-wrap text-sm leading-relaxed">
                            {displayedAnalysis.split('\n').map((line, index) => {
                                 if (line.startsWith('**') && line.endsWith('**')) {
                                    // FIX: Replaced `replaceAll` with `replace` and a global regex for broader compatibility.
                                    return <p key={index} className="!my-2 font-bold text-white">{line.replace(/\*\*/g, '')}</p>;
                                }
                                if (line.trim().length > 0) {
                                    return <p key={index} className="!my-1">{line}</p>;
                                }
                                return null;
                            })}
                        </div>
                    )}
                </div>

                {/* Right Column: Question List */}
                <div className="max-h-[50vh] lg:max-h-[60vh] overflow-y-auto space-y-4 pr-2 -mr-2">
                    {quiz.map((q, i) => (
                        <QuestionReviewCard key={i} question={q} index={i} />
                    ))}
                </div>
            </div>

            <div className="mt-8 text-center">
                <button
                    onClick={onApprove}
                    className="bg-green-500 text-white font-bold py-4 px-10 rounded-full text-lg shadow-lg hover:bg-green-400 transform hover:scale-105 transition-all duration-300 cta-pulse"
                >
                    Phê Duyệt & Lấy Link Chia Sẻ
                </button>
            </div>
        </div>
    );
};

export default TeacherDashboard;