import React, { useState, useEffect } from 'react';
import { type Question, QuestionType, QuizContent } from '../types';
import Loader from './common/Loader';


interface TeacherSetupProps {
  onStartGenerating: (content: QuizContent, numQuestions: number, questionTypes: QuestionType[]) => void;
}

const QUESTION_TYPE_LABELS: { [key in QuestionType]: string } = {
    [QuestionType.MULTIPLE_CHOICE]: 'Trắc nghiệm',
    [QuestionType.TRUE_FALSE]: 'Đúng / Sai',
    [QuestionType.FILL_IN_THE_BLANK]: 'Điền vào chỗ trống',
    [QuestionType.SHORT_ANSWER]: 'Trả lời ngắn',
};

const fileToBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      const base64 = result.split(',')[1];
      resolve(base64);
    };
    reader.onerror = error => reject(error);
  });


const TeacherSetup: React.FC<TeacherSetupProps> = ({ onStartGenerating }) => {
  const [content, setContent] = useState('');
  const [numQuestions, setNumQuestions] = useState(5);
  const [questionTypes, setQuestionTypes] = useState<QuestionType[]>([QuestionType.MULTIPLE_CHOICE]);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [isProcessingFile, setIsProcessingFile] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Clean up the object URL to avoid memory leaks
    return () => {
      if (filePreview) {
        URL.revokeObjectURL(filePreview);
      }
    };
  }, [filePreview]);

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setContent(e.target.value);
    if (uploadedFile) {
      setUploadedFile(null);
      if (filePreview) URL.revokeObjectURL(filePreview);
      setFilePreview(null);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        setError('Định dạng tệp không hợp lệ. Vui lòng chọn tệp ảnh (JPG, PNG, WEBP).');
        return;
      }
      if (file.size > 4 * 1024 * 1024) { // 4MB limit
        setError('Tệp quá lớn. Vui lòng chọn tệp nhỏ hơn 4MB.');
        return;
      }
      
      setUploadedFile(file);
      if (filePreview) URL.revokeObjectURL(filePreview);
      setFilePreview(URL.createObjectURL(file));
      setContent('');
      setError(null);
    }
    e.target.value = ''; // Allow re-uploading the same file
  };

  const handleRemoveFile = () => {
    setUploadedFile(null);
    if (filePreview) URL.revokeObjectURL(filePreview);
    setFilePreview(null);
  }

  const handleQuestionTypeChange = (type: QuestionType) => {
    setQuestionTypes(prev =>
      prev.includes(type)
        ? prev.filter(t => t !== type)
        : [...prev, type]
    );
  };

  const handleGenerateClick = async () => {
    if (!content.trim() && !uploadedFile) {
      setError('Vui lòng nhập chủ đề hoặc tải lên một tệp ảnh.');
      return;
    }
     if (questionTypes.length === 0) {
      setError('Vui lòng chọn ít nhất một dạng câu hỏi.');
      return;
    }
    setError(null);

    if (uploadedFile) {
      setIsProcessingFile(true);
      try {
        const base64Data = await fileToBase64(uploadedFile);
        onStartGenerating({
          file: { data: base64Data, mimeType: uploadedFile.type }
        }, numQuestions, questionTypes);
      } catch (err) {
        setError("Không thể đọc tệp. Vui lòng thử lại.");
        setIsProcessingFile(false);
      }
    } else {
      onStartGenerating({ text: content }, numQuestions, questionTypes);
    }
  };

  return (
    <div className="flex flex-col items-center text-center animate-fade-in-up">
      <h2 className="text-3xl font-bold text-white mb-4">Tạo Bài Kiểm Tra</h2>
      <p className="text-indigo-200 mb-6 max-w-2xl">
        Bạn có thể nhập nội dung bài học, một chủ để, hoặc tải một ảnh tài liệu lên nhé .
      </p>
      <div className="w-full max-w-2xl">
        <textarea
          value={content}
          onChange={handleTextChange}
          placeholder="Ví dụ: Các hành tinh trong hệ mặt trời, hoặc dán nội dung từ file Word/PDF..."
          className="w-full h-32 p-4 rounded-xl bg-white/20 border border-white/30 focus:ring-2 focus:ring-yellow-400 focus:outline-none placeholder-indigo-200 text-white transition duration-300 resize-none disabled:bg-white/10 disabled:cursor-not-allowed"
          disabled={!!uploadedFile}
        />

        <div className="my-4 flex items-center">
          <div className="flex-grow border-t border-white/30"></div>
          <span className="flex-shrink mx-4 text-indigo-200 font-semibold">HOẶC</span>
          <div className="flex-grow border-t border-white/30"></div>
        </div>

        <div className="w-full">
          {!uploadedFile ? (
            <label htmlFor="file-upload" className="w-full cursor-pointer bg-white/20 hover:bg-white/30 border-2 border-dashed border-white/30 rounded-xl p-6 flex flex-col items-center justify-center text-center transition duration-300">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-indigo-200" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" /></svg>
              <span className="mt-2 font-semibold text-white">Tải lên tệp ảnh</span>
              <span className="text-sm text-indigo-200">(JPG, PNG, WEBP - Tối đa 4MB)</span>
              <input id="file-upload" type="file" className="hidden" accept="image/jpeg,image/png,image/webp" onChange={handleFileChange} />
            </label>
          ) : (
            <div className="relative p-4 bg-white/10 border border-white/30 rounded-xl text-center">
              <img src={filePreview!} alt="Xem trước tệp" className="max-h-40 w-auto mx-auto rounded-lg mb-3 shadow-md" />
              <p className="text-white text-sm font-medium truncate px-8" title={uploadedFile.name}>{uploadedFile.name}</p>
              <button onClick={handleRemoveFile} className="absolute -top-3 -right-3 bg-red-500 text-white rounded-full h-8 w-8 flex items-center justify-center font-bold text-xl shadow-lg hover:bg-red-400 transition transform hover:scale-110" title="Xóa tệp">&times;</button>
            </div>
          )}
        </div>

        <div className="mt-6">
            <label className="block text-indigo-200 mb-2 text-left font-semibold">
                Các dạng câu hỏi:
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {Object.entries(QUESTION_TYPE_LABELS).map(([type, label]) => (
                <label key={type} className="flex items-center p-3 rounded-xl bg-white/20 border border-transparent hover:border-white/30 transition-colors cursor-pointer">
                    <input
                    type="checkbox"
                    checked={questionTypes.includes(type as QuestionType)}
                    onChange={() => handleQuestionTypeChange(type as QuestionType)}
                    className="h-5 w-5 rounded text-yellow-400 bg-white/30 border-white/40 focus:ring-yellow-400 focus:ring-offset-gray-800"
                    />
                    <span className="ml-3 text-white">{label}</span>
                </label>
                ))}
            </div>
        </div>


        <div className="mt-4">
            <label htmlFor="num-questions" className="block text-indigo-200 mb-2 text-left font-semibold">
                Số lượng câu hỏi (1-10):
            </label>
            <input
                id="num-questions"
                type="number"
                value={numQuestions}
                onChange={(e) => {
                    const value = Math.max(1, Math.min(10, Number(e.target.value)));
                    setNumQuestions(value);
                }}
                min="1"
                max="10"
                className="w-full p-3 rounded-xl bg-white/20 border border-white/30 focus:ring-2 focus:ring-yellow-400 focus:outline-none text-white transition duration-300"
            />
        </div>
        
        {error && <p className="text-red-300 mt-4 bg-red-500/20 p-3 rounded-lg">{error}</p>}
        <button
          onClick={handleGenerateClick}
          disabled={isProcessingFile || questionTypes.length === 0 || (!content.trim() && !uploadedFile)}
          className="mt-6 w-full flex items-center justify-center bg-yellow-400 text-indigo-800 font-bold py-4 px-8 rounded-full text-lg shadow-lg hover:bg-yellow-300 transform hover:scale-105 transition-all duration-300 disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {isProcessingFile ? <><Loader /><span className="ml-3">Đang xử lý tệp...</span></> : 'Tạo Bài'}
        </button>
      </div>
    </div>
  );
};

export default TeacherSetup;