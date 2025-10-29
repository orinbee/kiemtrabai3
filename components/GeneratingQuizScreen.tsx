import React from 'react';
import Loader from './common/Loader';

const GeneratingQuizScreen: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center text-center animate-fade-in-up" style={{ minHeight: '400px' }}>
      <Loader />
      <h2 className="text-3xl font-bold text-white mt-6 mb-2">Chờ chút nhé !</h2>
      <p className="text-indigo-200 max-w-md">
        Mình đang đọc tài liệu của bạn...hmmmm nội dung thú vị nhaaa
      </p>
    </div>
  );
};

export default GeneratingQuizScreen;
