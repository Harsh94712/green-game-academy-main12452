import { useState, useEffect, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

const RunnerGame = () => {
  const navigate = useNavigate();
  const [gameState, setGameState] = useState<'waiting' | 'playing' | 'gameOver'>('waiting');
  const [score, setScore] = useState(0);
  const [playerY, setPlayerY] = useState(0);
  const [isJumping, setIsJumping] = useState(false);
  const [trees, setTrees] = useState<Array<{ x: number; id: number }>>([]);
  const [gameSpeed, setGameSpeed] = useState(6);

  const GROUND_HEIGHT = 50;
  const PLAYER_HEIGHT = 40;
  const TREE_WIDTH = 30;
  const TREE_HEIGHT = 60;
  const JUMP_HEIGHT = 80;
  const GAME_WIDTH = 800;
  const GAME_HEIGHT = 300;

  const jump = useCallback(() => {
    if (gameState === 'playing' && !isJumping) {
      setIsJumping(true);
      setPlayerY(JUMP_HEIGHT);
      setTimeout(() => {
        setPlayerY(0);
        setIsJumping(false);
      }, 350);
    }
  }, [gameState, isJumping]);

  const startGame = () => {
    setGameState('playing');
    setScore(0);
    setTrees([]);
    setGameSpeed(6);
    setPlayerY(0);
    setIsJumping(false);
  };

  const gameOver = () => {
    setGameState('gameOver');
  };

  // Handle keyboard input
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault();
        if (gameState === 'waiting' || gameState === 'gameOver') {
          startGame();
        } else {
          jump();
        }
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [gameState, jump]);

  // Game loop
  useEffect(() => {
    if (gameState !== 'playing') return;

    const gameLoop = setInterval(() => {
      // Move trees
      setTrees(prevTrees => {
        const newTrees = prevTrees
          .map(tree => ({ ...tree, x: tree.x - gameSpeed }))
          .filter(tree => tree.x > -TREE_WIDTH);

        // Add new tree
        if (newTrees.length === 0 || newTrees[newTrees.length - 1].x < GAME_WIDTH - 200) {
          newTrees.push({
            x: GAME_WIDTH,
            id: Date.now()
          });
        }

        return newTrees;
      });

      // Increase score and speed
      setScore(prevScore => {
        const newScore = prevScore + 1;
        if (newScore % 30 === 0) {
          setGameSpeed(prevSpeed => Math.min(prevSpeed + 1, 12));
        }
        return newScore;
      });
    }, 20);

    return () => clearInterval(gameLoop);
  }, [gameState, gameSpeed]);

  // Collision detection
  useEffect(() => {
    if (gameState !== 'playing') return;

    const playerX = 100;
    const playerBottom = GROUND_HEIGHT + playerY;
    const playerTop = playerBottom + PLAYER_HEIGHT;

    trees.forEach(tree => {
      const treeLeft = tree.x;
      const treeRight = tree.x + TREE_WIDTH;
      const treeTop = GROUND_HEIGHT + TREE_HEIGHT;

      // Check collision
      if (
        playerX + 30 > treeLeft &&
        playerX < treeRight &&
        playerTop > GROUND_HEIGHT &&
        playerBottom < treeTop
      ) {
        gameOver();
      }
    });
  }, [trees, playerY, gameState]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-sky-200 to-green-100 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <Button
            onClick={() => navigate('/dashboard')}
            variant="outline"
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Dashboard
          </Button>
          <h1 className="text-2xl font-bold text-green-700">🌲 Eco Runner</h1>
          <div className="text-lg font-semibold">Score: {score}</div>
        </div>

        {/* Game Area */}
        <Card className="mx-auto" style={{ width: GAME_WIDTH, height: GAME_HEIGHT + 100 }}>
          <CardContent className="p-0 relative overflow-hidden" style={{ height: GAME_HEIGHT }}>
            {/* Sky background */}
            <div className="absolute inset-0 bg-gradient-to-b from-blue-200 to-green-200" />
            
            {/* Ground */}
            <div 
              className="absolute bottom-0 w-full bg-green-400"
              style={{ height: GROUND_HEIGHT }}
            />

            {/* Player */}
            <div
              className="absolute transition-all duration-200 ease-out flex items-center justify-center text-3xl"
              style={{
                left: 100,
                bottom: GROUND_HEIGHT + playerY,
                width: 40,
                height: PLAYER_HEIGHT,
                transform: isJumping ? 'scale(1.2)' : 'scale(1)'
              }}
            >
              👨🪓
            </div>

            {/* Trees */}
            {trees.map(tree => (
              <div
                key={tree.id}
                className="absolute flex items-center justify-center text-4xl"
                style={{
                  left: tree.x,
                  bottom: GROUND_HEIGHT,
                  width: TREE_WIDTH,
                  height: TREE_HEIGHT
                }}
              >
                🌲
              </div>
            ))}

            {/* Game Over Overlay */}
            {gameState === 'gameOver' && (
              <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                <div className="bg-white p-6 rounded-lg text-center">
                  <h2 className="text-2xl font-bold text-red-600 mb-2">Game Over!</h2>
                  <p className="text-lg mb-2">You hit a tree! 🌲</p>
                  <p className="text-lg mb-4">Final Score: {score}</p>
                  <Button onClick={startGame} className="mr-2">
                    Play Again
                  </Button>
                  <Button onClick={() => navigate('/dashboard')} variant="outline">
                    Back to Dashboard
                  </Button>
                </div>
              </div>
            )}

            {/* Start Screen */}
            {gameState === 'waiting' && (
              <div className="absolute inset-0 bg-black bg-opacity-30 flex items-center justify-center">
                <div className="bg-white p-6 rounded-lg text-center">
                  <h2 className="text-2xl font-bold text-green-600 mb-4">🌲 Eco Runner</h2>
                  <p className="mb-2">Run and jump over trees to protect them!</p>
                  <p className="mb-4 text-sm text-gray-600">Press SPACE or ↑ to jump</p>
                  <Button onClick={startGame}>
                    Start Game
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Instructions */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>How to Play</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <div className="text-center">
                <div className="text-2xl mb-2">👨🪓</div>
                <p><strong>Character:</strong> Man with axe</p>
              </div>
              <div className="text-center">
                <div className="text-2xl mb-2">🌲</div>
                <p><strong>Obstacle:</strong> Trees to jump over</p>
              </div>
              <div className="text-center">
                <div className="text-2xl mb-2">⌨️</div>
                <p><strong>Controls:</strong> SPACE or ↑ to jump</p>
              </div>
            </div>
            <div className="mt-4 p-3 bg-green-50 rounded-lg">
              <p className="text-center text-green-700">
                <strong>Goal:</strong> Jump over trees to protect them! Each successful jump earns you 1 point. 
                Avoid hitting trees - we must preserve nature! 🌱
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default RunnerGame;