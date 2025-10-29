import React, { useState } from 'react';
import { type Question, QuestionType, MultipleChoiceQuestion, TrueFalseQuestion, FillInTheBlankQuestion, ShortAnswerQuestion } from '../types';
import ConfirmationModal from './common/ConfirmationModal';

interface QuizEditorProps {
  initialQuiz: Question[];
  onQuizFinalized: (finalQuiz: Question[]) => void;
  onBackToSetup: () => void;
}

const QuestionEditModal: React.FC<{
  question: Question | null;
  onSave: (question: Question) => void;
  onClose: () => void;
  isNew: boolean;
}> = ({ question, onSave, onClose, isNew }) => {
  const [formData, setFormData] = useState<Question | null>(null);

  useState(() => {
    if (question) {
      setFormData(JSON.parse(JSON.stringify(question)));
    } else {
        // Default for new question
        setFormData({
            type: QuestionType.MULTIPLE_CHOICE,
            question: '',
            options: ['', '', '', ''],
            correctAnswer: '',
            explanation: '',
        });
    }
  }, [question]);

  if (!formData) return null;

  const handleTypeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newType = e.target.value as QuestionType;
    
    // FIX: Reconstruct the question object when changing the type to ensure type safety.
    // Spreading the old `formData` could carry over invalid properties (e.g., 'options'
    // on a 'TRUE_FALSE' question), causing a TypeScript error.
    const baseData = {
        question: formData.question,
        explanation: formData.explanation,
    };

    let newQuestionData: Question;
    switch (newType) {
        case QuestionType.MULTIPLE_CHOICE:
            newQuestionData = {
                ...baseData,
                type: newType,
                options: ['', '', '', ''],
                correctAnswer: '',
            };
            break;
        case QuestionType.TRUE_FALSE:
            newQuestionData = {
                ...baseData,
                type: newType,
                correctAnswer: true,
            };
            break;
        case QuestionType.FILL_IN_THE_BLANK:
        case QuestionType.SHORT_ANSWER:
            newQuestionData = {
                ...baseData,
                type: newType,
                correctAnswer: '',
            };
            break;
        default:
            // This path should not be taken with the current enum.
            return;
    }
    setFormData(newQuestionData);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>, index?: number) => {
    const { name, value } = e.target;
    if (name === 'options' && typeof index === 'number') {
      const newOptions = [...(formData as MultipleChoiceQuestion).options];
      newOptions[index] = value;
      setFormData({ ...formData, options: newOptions });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleSave = () => {
    // Basic validation
    if (!formData.question.trim() || !formData.explanation.trim()) {
      alert('Vui lòng điền đầy đủ câu hỏi và giải thích.');
      return;
    }
    onSave(formData);
  };
  
  return (
    <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="bg-gradient-to-br from-indigo-600 to-purple-700 p-6 rounded-2xl shadow-2xl max-w-2xl w-full relative border border-white/20 animate-pop-in max-h-[90vh] overflow-y-auto">
        <h3 className="text-2xl font-bold text-yellow-300 mb-4">{isNew ? 'Thêm Câu Hỏi Mới' : 'Chỉnh Sửa Câu Hỏi'}</h3>
        <div className="space-y-4 text-left">
            <div>
                <label className="font-semibold text-indigo-200">Loại câu hỏi</label>
                <select value={formData.type} onChange={handleTypeChange} className="w-full p-2 mt-1 rounded bg-white/20 border border-white/30 focus:ring-2 focus:ring-yellow-400 focus:outline-none text-white transition">
                    <option value={QuestionType.MULTIPLE_CHOICE}>Trắc nghiệm</option>
                    <option value={QuestionType.TRUE_FALSE}>Đúng / Sai</option>
                    <option value={QuestionType.FILL_IN_THE_BLANK}>Điền vào chỗ trống</option>
                    <option value={QuestionType.SHORT_ANSWER}>Trả lời ngắn</option>
                </select>
            </div>
             <div>
                <label className="font-semibold text-indigo-200">Nội dung câu hỏi</label>
                <textarea name="question" value={formData.question} onChange={handleChange} className="w-full p-2 mt-1 rounded bg-white/20 border border-white/30 focus:ring-2 focus:ring-yellow-400 focus:outline-none text-white transition" rows={3}></textarea>
            </div>
            
            {formData.type === QuestionType.MULTIPLE_CHOICE && (
                <div>
                    <label className="font-semibold text-indigo-200">Các lựa chọn</label>
                    {(formData as MultipleChoiceQuestion).options.map((opt, i) => (
                        <input key={i} name="options" value={opt} onChange={(e) => handleChange(e, i)} className="w-full p-2 mt-1 rounded bg-white/20 border border-white/30 focus:ring-2 focus:ring-yellow-400 focus:outline-none text-white transition" placeholder={`Lựa chọn ${i + 1}`} />
                    ))}
                    <label className="font-semibold text-indigo-200 mt-2 block">Đáp án đúng</label>
                     <input name="correctAnswer" value={(formData as MultipleChoiceQuestion).correctAnswer} onChange={handleChange} className="w-full p-2 mt-1 rounded bg-white/20 border border-white/30 focus:ring-2 focus:ring-yellow-400 focus:outline-none text-white transition" placeholder="Nhập chính xác đáp án đúng" />
                </div>
            )}

            {formData.type === QuestionType.TRUE_FALSE && (
                 <div>
                    <label className="font-semibold text-indigo-200">Đáp án đúng</label>
                    <select name="correctAnswer" value={String((formData as TrueFalseQuestion).correctAnswer)} onChange={(e) => setFormData({...formData, correctAnswer: e.target.value === 'true'})} className="w-full p-2 mt-1 rounded bg-white/20 border border-white/30 focus:ring-2 focus:ring-yellow-400 focus:outline-none text-white transition">
                        <option value="true">Đúng</option>
                        <option value="false">Sai</option>
                    </select>
                </div>
            )}
            
            {(formData.type === QuestionType.FILL_IN_THE_BLANK || formData.type === QuestionType.SHORT_ANSWER) && (
                <div>
                     <label className="font-semibold text-indigo-200">Đáp án đúng/mẫu</label>
                     <input name="correctAnswer" value={(formData as ShortAnswerQuestion).correctAnswer} onChange={handleChange} className="w-full p-2 mt-1 rounded bg-white/20 border border-white/30 focus:ring-2 focus:ring-yellow-400 focus:outline-none text-white transition" />
                </div>
            )}

             <div>
                <label className="font-semibold text-indigo-200">Giải thích đáp án</label>
                <textarea name="explanation" value={formData.explanation} onChange={handleChange} className="w-full p-2 mt-1 rounded bg-white/20 border border-white/30 focus:ring-2 focus:ring-yellow-400 focus:outline-none text-white transition" rows={3}></textarea>
            </div>
        </div>
        <div className="flex justify-end gap-4 mt-6">
            <button onClick={onClose} className="bg-white/20 text-white font-bold py-2 px-6 rounded-full hover:bg-white/30 transition">Hủy</button>
            <button onClick={handleSave} className="bg-green-500 text-white font-bold py-2 px-6 rounded-full hover:bg-green-400 transition">Lưu</button>
        </div>
      </div>
    </div>
  );
};

const QuizEditor: React.FC<QuizEditorProps> = ({ initialQuiz, onQuizFinalized, onBackToSetup }) => {
  const [quiz, setQuiz] = useState<Question[]>(initialQuiz);
  const [editingQuestion, setEditingQuestion] = useState<{ question: Question; index: number } | null>(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [questionToDelete, setQuestionToDelete] = useState<number | null>(null);

  const handleSaveQuestion = (updatedQuestion: Question) => {
    if (isAddingNew) {
        setQuiz(prev => [...prev, updatedQuestion]);
    } else if (editingQuestion) {
        const newQuiz = [...quiz];
        newQuiz[editingQuestion.index] = updatedQuestion;
        setQuiz(newQuiz);
    }
    setEditingQuestion(null);
    setIsAddingNew(false);
  };
  
  const handleDeleteRequest = (index: number) => {
    setQuestionToDelete(index);
  };

  const handleConfirmDelete = () => {
    if (questionToDelete !== null) {
      setQuiz(currentQuiz => currentQuiz.filter((_, index) => index !== questionToDelete));
      setQuestionToDelete(null);
    }
  };

  const handleCancelDelete = () => {
    setQuestionToDelete(null);
  };

  return (
    <div className="animate-fade-in-up">
      <h2 className="text-3xl font-bold text-white mb-2 text-center">Kiểm tra lại nội dung nhé</h2>
      <p className="text-indigo-200 mb-6 text-center">Kiểm tra, chỉnh sửa, thêm hoặc xóa câu hỏi để có bộ đề hoàn hảo nhất.</p>

      <div className="max-h-[50vh] overflow-y-auto space-y-4 pr-2 -mr-2 mb-6">
        {quiz.map((q, i) => (
          // Using the index `i` as the key. For a list where items are only ever
          // deleted (not reordered), this provides a stable reference for React's
          // rendering algorithm, fixing the bug where the UI would not update correctly.
          <div key={i} className="bg-white/10 p-4 rounded-xl border border-white/20 flex justify-between items-start">
            <div className="flex-1">
              <p className="text-sm font-semibold text-indigo-200">Câu {i + 1}</p>
              <p className="mt-1 font-medium text-white">{q.question}</p>
            </div>
            <div className="flex gap-2 ml-4">
                <button onClick={() => setEditingQuestion({ question: q, index: i })} className="p-2 rounded-full bg-blue-500/80 hover:bg-blue-400 transition" title="Chỉnh sửa">✏️</button>
                <button onClick={() => handleDeleteRequest(i)} className="p-2 rounded-full bg-red-500/80 hover:bg-red-400 transition" title="Xóa">🗑️</button>
            </div>
          </div>
        ))}
      </div>
      
      <button onClick={() => setIsAddingNew(true)} className="w-full mb-6 bg-white/20 text-white font-bold py-3 rounded-full hover:bg-white/30 transition">
        + Thêm Câu Hỏi Mới
      </button>

      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <button onClick={onBackToSetup} className="bg-indigo-400 text-white font-bold py-4 px-10 rounded-full shadow-lg hover:bg-indigo-300 transform hover:scale-105 transition-all">
          Quay Lại
        </button>
        <button onClick={() => onQuizFinalized(quiz)} className="bg-green-500 text-white font-bold py-4 px-10 rounded-full shadow-lg hover:bg-green-400 transform hover:scale-105 transition-all cta-pulse">
          Hoàn Tất & Lấy Link
        </button>
      </div>

      {(editingQuestion || isAddingNew) && (
        <QuestionEditModal 
            question={editingQuestion?.question || null}
            isNew={isAddingNew}
            onSave={handleSaveQuestion}
            onClose={() => { setEditingQuestion(null); setIsAddingNew(false); }}
        />
      )}

      <ConfirmationModal
        isOpen={questionToDelete !== null}
        title="Xác Nhận Xóa"
        message="Bạn có chắc chắn muốn xóa vĩnh viễn câu hỏi này không?"
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
        confirmText="Xóa"
        cancelText="Hủy"
      />
    </div>
  );
};

export default QuizEditor;