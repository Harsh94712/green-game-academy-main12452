import { useState, useEffect } from 'react';
import { useGame } from '@/contexts/GameContext';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { useNavigate } from 'react-router-dom';
import { Shuffle, Home, RotateCcw } from 'lucide-react';

interface GameItem {
  id: string;
  name: string;
  emoji: string;
  category: 'recycle' | 'nature' | 'energy' | 'water';
  description: string;
}

const gameItems: GameItem[] = [
  { id: '1', name: 'Plastic Bottle', emoji: '🍼', category: 'recycle', description: 'Goes in recycling bin' },
  { id: '2', name: 'Tree', emoji: '🌳', category: 'nature', description: 'Gives us oxygen' },
  { id: '3', name: 'Solar Panel', emoji: '☀️', category: 'energy', description: 'Clean energy from sun' },
  { id: '4', name: 'Water Drop', emoji: '💧', category: 'water', description: 'Save water every day' },
  { id: '5', name: 'Paper', emoji: '📄', category: 'recycle', description: 'Can be recycled' },
  { id: '6', name: 'Flower', emoji: '🌸', category: 'nature', description: 'Beautiful nature' },
  { id: '7', name: 'Wind Turbine', emoji: '💨', category: 'energy', description: 'Wind makes electricity' },
  { id: '8', name: 'Fish', emoji: '🐟', category: 'water', description: 'Lives in clean water' },
];

const categories = [
  { id: 'recycle', name: 'Recycling', emoji: '♻️', color: 'bg-green-100 border-green-300' },
  { id: 'nature', name: 'Nature', emoji: '🌿', color: 'bg-emerald-100 border-emerald-300' },
  { id: 'energy', name: 'Clean Energy', emoji: '⚡', color: 'bg-yellow-100 border-yellow-300' },
  { id: 'water', name: 'Water', emoji: '🌊', color: 'bg-blue-100 border-blue-300' },
];

const PictureGame = () => {
  const { completeQuiz } = useGame();
  const navigate = useNavigate();
  const [gameMode, setGameMode] = useState<'menu' | 'matching' | 'quiz'>('menu');
  const [shuffledItems, setShuffledItems] = useState<GameItem[]>([]);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [currentCategory, setCurrentCategory] = useState<string>('');
  const [score, setScore] = useState(0);
  const [gameComplete, setGameComplete] = useState(false);
  const [quizMode, setQuizMode] = useState(false);
  const [currentQuizItem, setCurrentQuizItem] = useState<GameItem | null>(null);
  const [quizOptions, setQuizOptions] = useState<string[]>([]);
  const [quizScore, setQuizScore] = useState(0);
  const [quizQuestion, setQuizQuestion] = useState(0);

  const shuffleArray = (array: any[]) => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  const startMatchingGame = () => {
    setGameMode('matching');
    setShuffledItems(shuffleArray(gameItems));
    setSelectedItems([]);
    setScore(0);
    setGameComplete(false);
  };

  const startQuizGame = () => {
    setGameMode('quiz');
    setQuizMode(true);
    setQuizScore(0);
    setQuizQuestion(0);
    setGameComplete(false);
    generateQuizQuestion();
  };

  const generateQuizQuestion = () => {
    const randomItem = gameItems[Math.floor(Math.random() * gameItems.length)];
    setCurrentQuizItem(randomItem);
    
    const correctCategory = categories.find(c => c.id === randomItem.category)?.name || '';
    const wrongCategories = categories
      .filter(c => c.id !== randomItem.category)
      .map(c => c.name)
      .slice(0, 2);
    
    const options = shuffleArray([correctCategory, ...wrongCategories]);
    setQuizOptions(options);
  };

  const handleCategoryDrop = (categoryId: string, itemId: string) => {
    const item = gameItems.find(i => i.id === itemId);
    if (item && item.category === categoryId) {
      setScore(prev => prev + 1);
      setSelectedItems(prev => [...prev, itemId]);
      
      if (selectedItems.length + 1 === gameItems.length) {
        setGameComplete(true);
        completeQuiz(score + 1, gameItems.length, 'picture-matching');
      }
    }
  };

  const handleQuizAnswer = (selectedAnswer: string) => {
    if (!currentQuizItem) return;
    
    const correctCategory = categories.find(c => c.id === currentQuizItem.category)?.name || '';
    const isCorrect = selectedAnswer === correctCategory;
    
    if (isCorrect) {
      setQuizScore(prev => prev + 1);
    }
    
    if (quizQuestion + 1 >= 5) {
      setGameComplete(true);
      completeQuiz(quizScore + (isCorrect ? 1 : 0), 5, 'picture-quiz');
    } else {
      setQuizQuestion(prev => prev + 1);
      generateQuizQuestion();
    }
  };

  const resetGame = () => {
    setGameMode('menu');
    setGameComplete(false);
    setQuizMode(false);
    setScore(0);
    setQuizScore(0);
    setQuizQuestion(0);
    setSelectedItems([]);
  };

  if (gameMode === 'menu') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 p-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-4xl font-bold text-green-600 flex items-center">
              🎮 Picture Games for Kids
            </h1>
            <Button onClick={() => navigate('/dashboard')} variant="outline">
              <Home className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="hover:shadow-lg transition-all cursor-pointer transform hover:scale-105" onClick={startMatchingGame}>
              <CardHeader className="text-center">
                <div className="text-6xl mb-4">🎯</div>
                <CardTitle className="text-2xl text-green-600">Matching Game</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-gray-600 mb-4">
                  Drag and drop items into the correct environmental categories!
                </p>
                <Badge className="bg-green-100 text-green-800">8 Items to Match</Badge>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-all cursor-pointer transform hover:scale-105" onClick={startQuizGame}>
              <CardHeader className="text-center">
                <div className="text-6xl mb-4">🧠</div>
                <CardTitle className="text-2xl text-blue-600">Picture Quiz</CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <p className="text-gray-600 mb-4">
                  Look at pictures and choose the right environmental category!
                </p>
                <Badge className="bg-blue-100 text-blue-800">5 Questions</Badge>
              </CardContent>
            </Card>
          </div>

          <Card className="mt-8 bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-200">
            <CardContent className="p-6 text-center">
              <h3 className="text-xl font-semibold text-orange-600 mb-2">🌟 Learn While Playing!</h3>
              <p className="text-gray-700">
                These games teach kids about recycling, nature, clean energy, and water conservation through fun activities!
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (gameMode === 'matching') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 p-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold text-green-600">🎯 Matching Game</h1>
            <div className="flex items-center gap-4">
              <Badge variant="secondary" className="text-lg px-4 py-2">
                Score: {score}/{gameItems.length}
              </Badge>
              <Button onClick={resetGame} variant="outline">
                <Home className="h-4 w-4 mr-2" />
                Menu
              </Button>
            </div>
          </div>

          <Progress value={(score / gameItems.length) * 100} className="mb-6" />

          {gameComplete ? (
            <Card className="text-center p-8 bg-gradient-to-r from-green-100 to-blue-100">
              <div className="text-6xl mb-4">🎉</div>
              <h2 className="text-3xl font-bold text-green-600 mb-4">Congratulations!</h2>
              <p className="text-xl text-gray-700 mb-6">
                You matched all {gameItems.length} items correctly!
              </p>
              <div className="flex justify-center gap-4">
                <Button onClick={startMatchingGame} className="bg-green-500 hover:bg-green-600">
                  <Shuffle className="h-4 w-4 mr-2" />
                  Play Again
                </Button>
                <Button onClick={resetGame} variant="outline">
                  <Home className="h-4 w-4 mr-2" />
                  Back to Menu
                </Button>
              </div>
            </Card>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Categories */}
              <div>
                <h3 className="text-xl font-semibold mb-4 text-center">🗂️ Categories</h3>
                <div className="grid grid-cols-2 gap-4">
                  {categories.map(category => (
                    <Card 
                      key={category.id} 
                      className={`${category.color} min-h-32 transition-all hover:shadow-md`}
                      onDrop={(e) => {
                        e.preventDefault();
                        const itemId = e.dataTransfer.getData('text/plain');
                        handleCategoryDrop(category.id, itemId);
                      }}
                      onDragOver={(e) => e.preventDefault()}
                    >
                      <CardContent className="p-4 text-center">
                        <div className="text-3xl mb-2">{category.emoji}</div>
                        <h4 className="font-semibold">{category.name}</h4>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Items to Match */}
              <div>
                <h3 className="text-xl font-semibold mb-4 text-center">🎯 Drag Items Here</h3>
                <div className="grid grid-cols-2 gap-4">
                  {shuffledItems
                    .filter(item => !selectedItems.includes(item.id))
                    .map(item => (
                    <Card 
                      key={item.id}
                      className="cursor-move hover:shadow-lg transition-all bg-white border-2 border-dashed border-gray-300"
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData('text/plain', item.id);
                      }}
                    >
                      <CardContent className="p-4 text-center">
                        <div className="text-4xl mb-2">{item.emoji}</div>
                        <h4 className="font-medium text-sm">{item.name}</h4>
                        <p className="text-xs text-gray-600 mt-1">{item.description}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (gameMode === 'quiz') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-3xl font-bold text-blue-600">🧠 Picture Quiz</h1>
            <div className="flex items-center gap-4">
              <Badge variant="secondary" className="text-lg px-4 py-2">
                Question: {quizQuestion + 1}/5
              </Badge>
              <Badge variant="secondary" className="text-lg px-4 py-2">
                Score: {quizScore}
              </Badge>
              <Button onClick={resetGame} variant="outline">
                <Home className="h-4 w-4 mr-2" />
                Menu
              </Button>
            </div>
          </div>

          <Progress value={((quizQuestion + 1) / 5) * 100} className="mb-6" />

          {gameComplete ? (
            <Card className="text-center p-8 bg-gradient-to-r from-blue-100 to-purple-100">
              <div className="text-6xl mb-4">🎉</div>
              <h2 className="text-3xl font-bold text-blue-600 mb-4">Quiz Complete!</h2>
              <p className="text-xl text-gray-700 mb-6">
                You got {quizScore} out of 5 questions correct!
              </p>
              <div className="flex justify-center gap-4">
                <Button onClick={startQuizGame} className="bg-blue-500 hover:bg-blue-600">
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Try Again
                </Button>
                <Button onClick={resetGame} variant="outline">
                  <Home className="h-4 w-4 mr-2" />
                  Back to Menu
                </Button>
              </div>
            </Card>
          ) : currentQuizItem && (
            <Card className="p-8 text-center">
              <div className="text-8xl mb-6">{currentQuizItem.emoji}</div>
              <h2 className="text-2xl font-bold mb-4">Which category does this belong to?</h2>
              <p className="text-lg text-gray-600 mb-6">{currentQuizItem.name}</p>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-2xl mx-auto">
                {quizOptions.map((option, index) => (
                  <Button
                    key={index}
                    onClick={() => handleQuizAnswer(option)}
                    variant="outline"
                    className="p-6 text-lg hover:bg-blue-50 hover:border-blue-300"
                  >
                    {option}
                  </Button>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>
    );
  }

  return null;
};

export default PictureGame;