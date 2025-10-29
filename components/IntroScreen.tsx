import React, { useState } from 'react';

interface IntroScreenProps {
  onStart: () => void;
}

const IntroScreen: React.FC<IntroScreenProps> = ({ onStart }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <>
      <div className="flex flex-col items-center text-center animate-fade-in-up">
        <h2 className="text-3xl font-bold text-white mb-4">Chào Mừng Đến Với Cuộc Phiêu Lưu Tri Thức!</h2>
        <p className="text-indigo-200 mb-8 max-w-2xl leading-relaxed">
          Cùng nhau chinh phục các thử thách kiến thức nhé
        </p>
        <div className="flex flex-col sm:flex-row gap-4 mt-4">
            <button
                onClick={onStart}
                className="bg-yellow-400 text-indigo-800 font-bold py-4 px-10 rounded-full text-lg shadow-lg transform transition-all duration-300 opacity-0 animate-pop-in cta-pulse"
                style={{ animationDelay: '0.6s' }}
            >
                Bắt Đầu
            </button>
            <button
                onClick={() => setIsModalOpen(true)}
                className="bg-white/20 text-white font-bold py-4 px-10 rounded-full text-lg shadow-lg hover:bg-white/30 transform hover:scale-105 transition-all duration-300 opacity-0 animate-pop-in"
                style={{ animationDelay: '0.8s' }}
            >
                Cách Chơi
            </button>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-gradient-to-br from-indigo-600 to-purple-700 p-6 md:p-8 rounded-3xl shadow-2xl max-w-lg w-full relative border border-white/20 animate-pop-in">
            <h3 className="text-2xl font-bold text-yellow-300 mb-4 text-center">Cách Chơi</h3>
            <ul className="list-decimal list-inside text-left space-y-3 text-indigo-100 text-base md:text-lg">
                <li><strong>Tạo Đề:</strong> Giáo viên nhập chủ đề hoặc nội dung bài học. "Mình" sẽ tạo ra một bộ câu hỏi trắc nghiệm thú vị.</li>
                <li><strong>Chọn Nhân Vật:</strong> Chọn một người bạn đồng hành dễ thương để bắt đầu cuộc phiêu lưu tri thức.</li>
                <li><strong>Trả Lời Câu Hỏi:</strong> Đọc kỹ câu hỏi và chọn đáp án mà em cho là đúng nhất trong bốn lựa chọn.</li>
                <li><strong>Học Hỏi & Chinh Phục:</strong> Nếu trả lời sai, "Mình" sẽ giải thích. Cố gắng trả lời đúng tất cả các câu hỏi để giành chiến thắng!</li>
            </ul>
             <button
                onClick={() => setIsModalOpen(false)}
                className="mt-8 w-full bg-yellow-400 text-indigo-800 font-bold py-3 px-8 rounded-full text-lg shadow-lg hover:bg-yellow-300 transform hover:scale-105 transition-all duration-300"
            >
                Đã hiểu!
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default IntroScreen;