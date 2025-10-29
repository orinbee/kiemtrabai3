import React, { useState, useCallback, useEffect, useTransition } from 'react';
import { GameState, type Character, type Question, type GameResults, type Badge, QuestionType, QuizContent } from './types';
import IntroScreen from './components/IntroScreen';
import TeacherSetup from './components/TeacherSetup';
import CharacterSelection from './components/CharacterSelection';
import QuizGame from './components/QuizGame';
import ResultsScreen from './components/ResultsScreen';
import ShareScreen from './components/ShareScreen';
import ReviewScreen from './components/ReviewScreen';
import QuizEditor from './components/QuizEditor';
import GeneratingQuizScreen from './components/GeneratingQuizScreen';
import { generateQuiz } from './services/geminiService';


// Make LZString available globally from the script tag
declare const LZString: any;

const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>(GameState.INTRO);
  const [quiz, setQuiz] = useState<Question[]>([]);
  const [character, setCharacter] = useState<Character | null>(null);
  const [gameResults, setGameResults] = useState<GameResults | null>(null);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [badge, setBadge] = useState<Badge | null>(null);
  const [isLoadingFromUrl, setIsLoadingFromUrl] = useState(true);
  const [isExiting, setIsExiting] = useState(false);
  const [, startTransition] = useTransition();

  const changeGameState = useCallback((newState: GameState) => {
    setIsExiting(true);
    setTimeout(() => {
      startTransition(() => {
        setGameState(newState);
        setIsExiting(false); // Ensures new component fades in smoothly
      });
    }, 300); // Match fade-out animation duration
  }, []);


  useEffect(() => {
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const quizDataParam = urlParams.get('quiz');
      
      if (quizDataParam) {
        const decompressed = LZString.decompressFromEncodedURIComponent(quizDataParam);
        if (decompressed) {
          const parsedQuiz = JSON.parse(decompressed);
          if (Array.isArray(parsedQuiz) && parsedQuiz.length > 0) {
            setQuiz(parsedQuiz);
            setGameState(GameState.CHARACTER_SELECTION);
          }
        }
      }
    } catch (error) {
      console.error("Failed to load quiz from URL:", error);
    } finally {
      setIsLoadingFromUrl(false);
    }
  }, []);


  const handleStartGame = useCallback(() => changeGameState(GameState.SETUP), [changeGameState]);
  
  const handleStartGenerating = useCallback(async (content: QuizContent, num: number, types: QuestionType[]) => {
    changeGameState(GameState.GENERATING_QUIZ);
    try {
      const generatedQuiz = await generateQuiz(content, num, types);
      setQuiz(generatedQuiz);
      changeGameState(GameState.EDIT_QUIZ);
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Đã có lỗi không xác định xảy ra khi tạo đề.');
      changeGameState(GameState.SETUP);
    }
  }, [changeGameState]);

  const handleQuizFinalized = useCallback((finalizedQuiz: Question[]) => {
    setQuiz(finalizedQuiz);
    changeGameState(GameState.SHARE_QUIZ);
  }, [changeGameState]);

  const handleBackToSetup = useCallback(() => changeGameState(GameState.SETUP), [changeGameState]);

  const handleStartPlaying = useCallback(() => changeGameState(GameState.CHARACTER_SELECTION), [changeGameState]);
  
  const handleCharacterSelected = useCallback((selectedCharacter: Character) => {
    setCharacter(selectedCharacter);
    changeGameState(GameState.PLAYING);
  }, [changeGameState]);

  const handleQuizCompleted = useCallback((results: GameResults) => {
    setGameResults(results);
    changeGameState(GameState.RESULTS);
  }, [changeGameState]);
  
  const handlePlayAgain = useCallback(() => {
    // Clear the URL query string to prevent reloading the same quiz
    window.history.pushState({}, '', window.location.pathname);
    
    // Reset all game-related state
    setQuiz([]);
    setCharacter(null);
    setGameResults(null);
    setAnalysis(null);
    setBadge(null);
    
    // Use the existing transition logic to go back to the intro screen
    changeGameState(GameState.INTRO);
  }, [changeGameState]);

  const handleReviewAnswers = useCallback(() => changeGameState(GameState.REVIEW), [changeGameState]);
  const handleBackToResults = useCallback(() => changeGameState(GameState.RESULTS), [changeGameState]);

  const StaggeredTitle = ({ text }: { text: string }) => (
    <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-yellow-300 drop-shadow-lg">
      {text.split('').map((char, index) => (
        <span
          key={index}
          className="stagger-char"
          style={{ animationDelay: `${index * 50}ms` }}
        >
          {char === ' ' ? '\u00A0' : char}
        </span>
      ))}
    </h1>
  );

  const renderGameState = () => {
    if (isLoadingFromUrl) return null;

    switch (gameState) {
      case GameState.INTRO: return <IntroScreen onStart={handleStartGame} />;
      case GameState.SETUP: return <TeacherSetup onStartGenerating={handleStartGenerating} />;
      case GameState.GENERATING_QUIZ: return <GeneratingQuizScreen />;
      case GameState.EDIT_QUIZ: return <QuizEditor initialQuiz={quiz} onQuizFinalized={handleQuizFinalized} onBackToSetup={handleBackToSetup} />;
      case GameState.SHARE_QUIZ: return <ShareScreen quiz={quiz} onStartPlaying={handleStartPlaying} />;
      case GameState.CHARACTER_SELECTION: return <CharacterSelection onCharacterSelected={handleCharacterSelected} />;
      case GameState.PLAYING:
        if (!character || quiz.length === 0) {
          handlePlayAgain();
          return null;
        }
        return <QuizGame quiz={quiz} character={character} onQuizCompleted={handleQuizCompleted} />;
      case GameState.RESULTS:
        if (!character || !gameResults) {
          handlePlayAgain();
          return null;
        }
        return (
          <ResultsScreen 
            quiz={quiz} 
            results={gameResults} 
            character={character} 
            onPlayAgain={handlePlayAgain} 
            onReview={handleReviewAnswers}
            analysis={analysis}
            badge={badge}
            setAnalysis={setAnalysis}
            setBadge={setBadge}
          />
        );
      case GameState.REVIEW:
        if (!gameResults || quiz.length === 0) {
            handlePlayAgain();
            return null;
        }
        return <ReviewScreen quiz={quiz} results={gameResults} onPlayAgain={handlePlayAgain} onBackToResults={handleBackToResults} />;
      default: return <IntroScreen onStart={handleStartGame} />;
    }
  };

  return (
    <div className="bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 min-h-screen text-white flex items-center justify-center p-4">
      <div className="w-full max-w-4xl mx-auto">
        <header className="text-center mb-8">
          <StaggeredTitle text="Cùng học nào !!!" />
          <p className="text-indigo-100 mt-2 text-lg animate-fade-in" style={{animationDelay: '0.8s'}}>Chơi mà học - Khám phá tri thức</p>
        </header>
        <main className={`bg-white/10 backdrop-blur-lg rounded-3xl shadow-2xl p-6 md:p-10 border border-white/20 transition-opacity duration-300 ${isExiting ? 'opacity-0' : 'opacity-100'}`}>
          {renderGameState()}
        </main>
      </div>
    </div>
  );
};

export default App;