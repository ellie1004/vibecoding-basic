import React, { useState, useEffect, useCallback, useRef } from 'react';
import { TETRIS_SHAPES, GRID_ROWS, GRID_COLS } from '../constants';
import { TetrisBlockType } from '../types';
import { Play, RotateCcw, ArrowDown, ArrowLeft, ArrowRight, RotateCw } from 'lucide-react';

const createEmptyGrid = () => Array.from({ length: GRID_ROWS }, () => Array(GRID_COLS).fill(null));

const getRandomBlock = () => {
  const types = Object.values(TetrisBlockType);
  const type = types[Math.floor(Math.random() * types.length)];
  return {
    type,
    shape: TETRIS_SHAPES[type].shape,
    color: TETRIS_SHAPES[type].color,
    x: Math.floor(GRID_COLS / 2) - 1,
    y: 0
  };
};

export const TetrisGame: React.FC = () => {
  const [grid, setGrid] = useState<(string | null)[][]>(createEmptyGrid());
  const [activeBlock, setActiveBlock] = useState<any>(null);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  
  // Use ref for interval to avoid closure staleness
  const gameLoopRef = useRef<number | null>(null);

  const startGame = () => {
    setGrid(createEmptyGrid());
    setScore(0);
    setGameOver(false);
    setIsPlaying(true);
    setActiveBlock(getRandomBlock());
  };

  const checkCollision = (block: any, moveX: number, moveY: number) => {
    for (let y = 0; y < block.shape.length; y++) {
      for (let x = 0; x < block.shape[y].length; x++) {
        if (block.shape[y][x]) {
          const newX = block.x + x + moveX;
          const newY = block.y + y + moveY;
          
          if (newX < 0 || newX >= GRID_COLS || newY >= GRID_ROWS) return true;
          if (newY >= 0 && grid[newY][newX]) return true;
        }
      }
    }
    return false;
  };

  const rotateBlock = () => {
    if (!activeBlock || gameOver || !isPlaying) return;
    const rotatedShape = activeBlock.shape[0].map((_: any, index: number) =>
      activeBlock.shape.map((row: any[]) => row[index]).reverse()
    );
    
    const newBlock = { ...activeBlock, shape: rotatedShape };
    // Basic wall kick (prevent rotating into walls)
    if (!checkCollision(newBlock, 0, 0)) {
      setActiveBlock(newBlock);
    }
  };

  const moveBlock = useCallback((dx: number, dy: number) => {
    if (!activeBlock || gameOver || !isPlaying) return;
    
    if (!checkCollision(activeBlock, dx, dy)) {
      setActiveBlock((prev: any) => ({ ...prev, x: prev.x + dx, y: prev.y + dy }));
    } else if (dy > 0) {
      // Hit bottom or another block
      lockBlock();
    }
  }, [activeBlock, gameOver, isPlaying, grid]);

  const lockBlock = () => {
    if (!activeBlock) return;

    const newGrid = [...grid];
    let isGameOver = false;

    activeBlock.shape.forEach((row: any[], y: number) => {
      row.forEach((value, x) => {
        if (value) {
          const gridY = activeBlock.y + y;
          const gridX = activeBlock.x + x;
          if (gridY < 0) {
            isGameOver = true;
          } else {
            newGrid[gridY][gridX] = activeBlock.color;
          }
        }
      });
    });

    if (isGameOver) {
      setGameOver(true);
      setIsPlaying(false);
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    } else {
      // Clear lines
      let linesCleared = 0;
      for (let y = GRID_ROWS - 1; y >= 0; y--) {
        if (newGrid[y].every(cell => cell !== null)) {
          newGrid.splice(y, 1);
          newGrid.unshift(Array(GRID_COLS).fill(null));
          linesCleared++;
          y++; // Check same row again
        }
      }
      
      setScore(prev => prev + (linesCleared * 100));
      setGrid(newGrid);
      setActiveBlock(getRandomBlock());
    }
  };

  // Input handling
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isPlaying) return;
      switch (e.key) {
        case 'ArrowLeft': moveBlock(-1, 0); break;
        case 'ArrowRight': moveBlock(1, 0); break;
        case 'ArrowDown': moveBlock(0, 1); break;
        case 'ArrowUp': rotateBlock(); break;
        default: break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isPlaying, moveBlock]);

  // Game Loop
  useEffect(() => {
    if (isPlaying && !gameOver) {
      gameLoopRef.current = window.setInterval(() => {
        moveBlock(0, 1);
      }, 800); // Speed
    } else if (gameLoopRef.current) {
      clearInterval(gameLoopRef.current);
    }
    return () => {
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    };
  }, [isPlaying, gameOver, moveBlock]);

  // Render Grid Helpers
  const getCellColor = (x: number, y: number) => {
    // Check active block
    if (activeBlock) {
      const blockY = y - activeBlock.y;
      const blockX = x - activeBlock.x;
      if (
        blockY >= 0 && blockY < activeBlock.shape.length &&
        blockX >= 0 && blockX < activeBlock.shape[0].length &&
        activeBlock.shape[blockY][blockX]
      ) {
        return activeBlock.color;
      }
    }
    // Check locked grid
    return grid[y][x] || 'bg-gray-900/50';
  };

  return (
    <div className="flex flex-col items-center w-full max-w-md mx-auto p-4 glass-panel rounded-xl border border-purple-500/30 shadow-2xl shadow-purple-900/20">
      <div className="flex justify-between w-full mb-4 px-2">
        <div className="text-2xl font-orbitron text-cyan-400 font-bold">SCORE: {score}</div>
        <div className="text-sm text-gray-400 flex items-center gap-1">
          <span className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></span>
          VIBE_ENGINE_V1
        </div>
      </div>

      <div className="relative border-2 border-gray-700 bg-black rounded-lg overflow-hidden shadow-[0_0_15px_rgba(0,0,0,0.8)]">
        {gameOver && (
          <div className="absolute inset-0 z-10 bg-black/80 flex flex-col items-center justify-center">
            <h3 className="text-4xl font-bold text-red-500 font-orbitron mb-2">GAME OVER</h3>
            <p className="text-gray-300 mb-4">Your Vibe: {score}</p>
            <button 
              onClick={startGame}
              className="px-6 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-full font-bold transition-all flex items-center gap-2"
            >
              <RotateCcw size={18} /> Retry
            </button>
          </div>
        )}
        
        {!isPlaying && !gameOver && (
          <div className="absolute inset-0 z-10 bg-black/60 flex flex-col items-center justify-center">
            <button 
              onClick={startGame}
              className="px-8 py-3 bg-cyan-600 hover:bg-cyan-500 text-white rounded-full font-bold text-xl transition-all flex items-center gap-2 shadow-[0_0_20px_rgba(8,145,178,0.6)]"
            >
              <Play size={24} /> Start Vibe
            </button>
          </div>
        )}

        <div 
          style={{ 
            display: 'grid', 
            gridTemplateColumns: `repeat(${GRID_COLS}, 1fr)`,
            gap: '1px',
            backgroundColor: '#1f2937'
          }}
          className="w-64 h-96 sm:w-72 sm:h-[28rem]"
        >
          {grid.map((row, y) => (
            row.map((_, x) => (
              <div 
                key={`${x}-${y}`} 
                className={`w-full h-full ${getCellColor(x, y)} transition-colors duration-75`}
              />
            ))
          ))}
        </div>
      </div>

      {/* Mobile Controls */}
      <div className="flex gap-4 mt-6 sm:hidden">
        <button className="p-4 bg-gray-800 rounded-full active:bg-gray-700" onClick={() => moveBlock(-1, 0)}><ArrowLeft /></button>
        <button className="p-4 bg-gray-800 rounded-full active:bg-gray-700" onClick={() => rotateBlock()}><RotateCw /></button>
        <button className="p-4 bg-gray-800 rounded-full active:bg-gray-700" onClick={() => moveBlock(0, 1)}><ArrowDown /></button>
        <button className="p-4 bg-gray-800 rounded-full active:bg-gray-700" onClick={() => moveBlock(1, 0)}><ArrowRight /></button>
      </div>

      <p className="mt-4 text-xs text-gray-500 text-center hidden sm:block">
        Use Arrow Keys to Move & Rotate
      </p>
    </div>
  );
};
