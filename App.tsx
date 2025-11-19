
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { 
  Zap, Brain, Code2, Gamepad2, Terminal, CheckCircle2, XCircle, 
  Sparkles, GraduationCap, Play, Palette, ArrowLeft, ArrowRight, 
  ArrowDown, RotateCw, RotateCcw 
} from 'lucide-react';

// ==========================================
// 1. TYPES (기존 types.ts)
// ==========================================

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
}

export enum TetrisBlockType {
  I = 'I', J = 'J', L = 'L', O = 'O', S = 'S', T = 'T', Z = 'Z'
}

// ==========================================
// 2. CONSTANTS (기존 constants.ts)
// ==========================================

export const QUIZ_DATA: QuizQuestion[] = [
  {
    id: 1,
    question: "바이브 코딩(Vibe Coding)의 핵심 철학은 무엇인가요?",
    options: [
      "완벽한 문법과 세미콜론을 준수하는 것",
      "AI에게 나의 '느낌'과 '의도'를 자연어로 전달하는 것",
      "기계어를 0과 1로 직접 입력하는 것",
      "컴퓨터 본체에 좋은 바이브를 보내는 것"
    ],
    correctAnswer: 1,
    explanation: "바이브 코딩은 복잡한 문법 대신 자연어와 직관(Vibe)을 통해 AI와 협업하는 방식입니다."
  },
  {
    id: 2,
    question: "다음 중 바이브 코딩 시대의 진정한 '디버깅' 방법은?",
    options: [
      "스택 오버플로우를 3시간 동안 검색한다",
      "모니터를 껐다 켠다",
      "AI에게 '야, 이거 분위기가 좀 아닌데? 다시 해봐'라고 말한다",
      "코드를 종이에 인쇄해서 빨간 펜으로 수정한다"
    ],
    correctAnswer: 2,
    explanation: "이제는 에러 로그를 분석하기보다, AI에게 문맥을 다시 설명하고 수정을 요청하는 것이 더 빠릅니다."
  },
  {
    id: 3,
    question: "안드레이 카패시(Andrej Karpathy)가 말한 'Software 2.0'과 가장 관련 깊은 것은?",
    options: [
      "사람이 직접 작성하는 코드",
      "데이터와 신경망으로 만들어지는 프로그램",
      "윈도우 95 업데이트",
      "블록체인 기술"
    ],
    correctAnswer: 1,
    explanation: "바이브 코딩의 시초격인 Software 2.0은 사람이 명시적으로 코딩하는 대신, 데이터와 목표를 주면 AI가 로직을 채우는 개념입니다."
  }
];

export const TETRIS_SHAPES = {
  [TetrisBlockType.I]: { shape: [[1, 1, 1, 1]], color: 'bg-cyan-400' },
  [TetrisBlockType.J]: { shape: [[1, 0, 0], [1, 1, 1]], color: 'bg-blue-500' },
  [TetrisBlockType.L]: { shape: [[0, 0, 1], [1, 1, 1]], color: 'bg-orange-500' },
  [TetrisBlockType.O]: { shape: [[1, 1], [1, 1]], color: 'bg-yellow-400' },
  [TetrisBlockType.S]: { shape: [[0, 1, 1], [1, 1, 0]], color: 'bg-green-500' },
  [TetrisBlockType.T]: { shape: [[0, 1, 0], [1, 1, 1]], color: 'bg-purple-500' },
  [TetrisBlockType.Z]: { shape: [[1, 1, 0], [0, 1, 1]], color: 'bg-red-500' },
};

export const GRID_ROWS = 20;
export const GRID_COLS = 10;

// ==========================================
// 3. COMPONENTS (기존 TetrisGame.tsx)
// ==========================================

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

const TetrisGame: React.FC = () => {
  const [grid, setGrid] = useState<(string | null)[][]>(createEmptyGrid());
  const [activeBlock, setActiveBlock] = useState<any>(null);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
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
    if (!checkCollision(newBlock, 0, 0)) {
      setActiveBlock(newBlock);
    }
  };

  const moveBlock = useCallback((dx: number, dy: number) => {
    if (!activeBlock || gameOver || !isPlaying) return;
    if (!checkCollision(activeBlock, dx, dy)) {
      setActiveBlock((prev: any) => ({ ...prev, x: prev.x + dx, y: prev.y + dy }));
    } else if (dy > 0) {
      lockBlock();
    }
  }, [activeBlock, gameOver, isPlaying, grid]);

  const lockBlock = () => {
    if (!activeBlock) return;
    const newGrid = [...grid];
    let isGameOver = false;

    activeBlock.shape.forEach((row: any[], y: number) => {
      row.forEach((value: any, x: number) => {
        if (value) {
          const gridY = activeBlock.y + y;
          const gridX = activeBlock.x + x;
          if (gridY < 0) isGameOver = true;
          else newGrid[gridY][gridX] = activeBlock.color;
        }
      });
    });

    if (isGameOver) {
      setGameOver(true);
      setIsPlaying(false);
      if (gameLoopRef.current) clearInterval(gameLoopRef.current);
    } else {
      let linesCleared = 0;
      for (let y = GRID_ROWS - 1; y >= 0; y--) {
        if (newGrid[y].every(cell => cell !== null)) {
          newGrid.splice(y, 1);
          newGrid.unshift(Array(GRID_COLS).fill(null));
          linesCleared++;
          y++;
        }
      }
      setScore(prev => prev + (linesCleared * 100));
      setGrid(newGrid);
      setActiveBlock(getRandomBlock());
    }
  };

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

  useEffect(() => {
    if (isPlaying && !gameOver) {
      gameLoopRef.current = window.setInterval(() => moveBlock(0, 1), 800);
    } else if (gameLoopRef.current) {
      clearInterval(gameLoopRef.current);
    }
    return () => { if (gameLoopRef.current) clearInterval(gameLoopRef.current); };
  }, [isPlaying, gameOver, moveBlock]);

  const getCellColor = (x: number, y: number) => {
    if (activeBlock) {
      const blockY = y - activeBlock.y;
      const blockX = x - activeBlock.x;
      if (blockY >= 0 && blockY < activeBlock.shape.length &&
          blockX >= 0 && blockX < activeBlock.shape[0].length &&
          activeBlock.shape[blockY][blockX]) {
        return activeBlock.color;
      }
    }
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
            <button onClick={startGame} className="px-6 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-full font-bold transition-all flex items-center gap-2">
              <RotateCcw size={18} /> Retry
            </button>
          </div>
        )}
        {!isPlaying && !gameOver && (
          <div className="absolute inset-0 z-10 bg-black/60 flex flex-col items-center justify-center">
            <button onClick={startGame} className="px-8 py-3 bg-cyan-600 hover:bg-cyan-500 text-white rounded-full font-bold text-xl transition-all flex items-center gap-2 shadow-[0_0_20px_rgba(8,145,178,0.6)]">
              <Play size={24} /> Start Vibe
            </button>
          </div>
        )}
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${GRID_COLS}, 1fr)`, gap: '1px', backgroundColor: '#1f2937' }} className="w-64 h-96 sm:w-72 sm:h-[28rem]">
          {grid.map((row, y) => row.map((_, x) => (
            <div key={`${x}-${y}`} className={`w-full h-full ${getCellColor(x, y)} transition-colors duration-75`} />
          )))}
        </div>
      </div>
      <div className="flex gap-4 mt-6 sm:hidden">
        <button className="p-4 bg-gray-800 rounded-full active:bg-gray-700" onClick={() => moveBlock(-1, 0)}><ArrowLeft /></button>
        <button className="p-4 bg-gray-800 rounded-full active:bg-gray-700" onClick={() => rotateBlock()}><RotateCw /></button>
        <button className="p-4 bg-gray-800 rounded-full active:bg-gray-700" onClick={() => moveBlock(0, 1)}><ArrowDown /></button>
        <button className="p-4 bg-gray-800 rounded-full active:bg-gray-700" onClick={() => moveBlock(1, 0)}><ArrowRight /></button>
      </div>
      <p className="mt-4 text-xs text-gray-500 text-center hidden sm:block">Use Arrow Keys to Move & Rotate</p>
    </div>
  );
};

// ==========================================
// 4. MAIN APP COMPONENT
// ==========================================

const App: React.FC = () => {
  const [activeSection, setActiveSection] = useState('hero');
  const [quizAnswers, setQuizAnswers] = useState<{[key: number]: number}>({});
  const [quizScore, setQuizScore] = useState<number | null>(null);
  
  // Simulator State
  const [simInput, setSimInput] = useState('');
  const [simState, setSimState] = useState({ color: 'bg-gray-600', shape: 'rounded-2xl', animation: 'none', text: 'Box' });
  const [simLog, setSimLog] = useState<string[]>([]);

  const scrollToSection = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
      setActiveSection(id);
    }
  };

  const handleQuizSelect = (questionId: number, optionIndex: number) => {
    setQuizAnswers(prev => ({ ...prev, [questionId]: optionIndex }));
  };

  const submitQuiz = () => {
    let score = 0;
    QUIZ_DATA.forEach(q => {
      if (quizAnswers[q.id] === q.correctAnswer) score++;
    });
    setQuizScore(score);
  };

  const handleSimulate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!simInput.trim()) return;
    const input = simInput.toLowerCase();
    const updates: any = {};
    const logs: string[] = [];
    let understood = false;

    if (input.match(/핑크|분홍|pink/)) { updates.color = 'bg-pink-500 shadow-[0_0_30px_#ec4899]'; logs.push('Color -> Pink'); understood = true; }
    else if (input.match(/블루|파랑|blue/)) { updates.color = 'bg-blue-500 shadow-[0_0_30px_#3b82f6]'; logs.push('Color -> Blue'); understood = true; }
    else if (input.match(/그린|초록|green/)) { updates.color = 'bg-green-500 shadow-[0_0_30px_#22c55e]'; logs.push('Color -> Green'); understood = true; }
    else if (input.match(/레드|빨강|red/)) { updates.color = 'bg-red-500 shadow-[0_0_30px_#ef4444]'; logs.push('Color -> Red'); understood = true; }
    else if (input.match(/옐로우|노랑|yellow/)) { updates.color = 'bg-yellow-400 shadow-[0_0_30px_#facc15]'; logs.push('Color -> Yellow'); understood = true; }
    else if (input.match(/퍼플|보라|purple/)) { updates.color = 'bg-purple-600 shadow-[0_0_30px_#9333ea]'; logs.push('Color -> Purple'); understood = true; }
    else if (input.match(/화이트|하얀|흰|white/)) { updates.color = 'bg-white shadow-[0_0_30px_#ffffff] text-black'; logs.push('Color -> White'); understood = true; }

    if (input.match(/원|동그라미|circle|round/)) { updates.shape = 'rounded-full'; logs.push('Shape -> Circle'); understood = true; }
    else if (input.match(/네모|상자|박스|square|box/)) { updates.shape = 'rounded-2xl'; logs.push('Shape -> Square'); understood = true; }

    if (input.match(/회전|돌아|spin|rotate/)) { updates.animation = 'animate-spin'; logs.push('Action -> Spin'); understood = true; }
    else if (input.match(/통통|점프|뛰어|bounce|jump/)) { updates.animation = 'animate-bounce'; logs.push('Action -> Bounce'); understood = true; }
    else if (input.match(/두근|심장|펄스|pulse|heart/)) { updates.animation = 'animate-pulse'; logs.push('Action -> Pulse'); understood = true; }
    else if (input.match(/멈춰|정지|스톱|stop/)) { updates.animation = 'none'; logs.push('Action -> Stop'); understood = true; }

    if (!understood) logs.push("⚠️ AI: 엥? 무슨 말인지 모르겠어요. 더 쉬운 말로(색상, 모양) 부탁해요!");
    else setSimState(prev => ({ ...prev, ...updates }));
    
    setSimLog(logs);
    setSimInput('');
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white selection:bg-cyan-500 selection:text-black pb-20 font-sans overflow-x-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 glass-panel border-b border-white/5 px-4 md:px-8 py-4 flex justify-between items-center backdrop-blur-xl">
        <div className="flex items-center gap-2 cursor-pointer group" onClick={() => scrollToSection('hero')}>
          <div className="relative">
            <Zap className="text-yellow-400 fill-yellow-400 group-hover:scale-110 transition-transform" size={32} />
            <div className="absolute inset-0 bg-yellow-400 blur-lg opacity-50 animate-pulse"></div>
          </div>
          <span className="text-2xl md:text-3xl font-orbitron font-black tracking-widest bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-white to-purple-500">
            VIBE.CODE
          </span>
        </div>
        <div className="hidden md:flex gap-10 font-bold text-lg text-gray-400">
          {[
            { id: 'concept', label: '1. 개념 (Concept)' },
            { id: 'quiz', label: '2. 퀴즈 (Quiz)' },
            { id: 'lab', label: '3. 실습 (Lab)' },
            { id: 'create', label: '4. 창작 (Create)' }
          ].map((item) => (
            <button key={item.id} onClick={() => scrollToSection(item.id)} className="hover:text-cyan-400 hover:neon-text transition-all uppercase tracking-wider font-orbitron relative group">
              {item.label}
              <span className="absolute -bottom-2 left-0 w-0 h-0.5 bg-cyan-400 transition-all group-hover:w-full"></span>
            </button>
          ))}
        </div>
      </nav>

      {/* Hero Section */}
      <section id="hero" className="min-h-screen flex flex-col items-center justify-center text-center px-4 relative pt-20">
        <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_50%_50%,_rgba(76,29,149,0.15),_rgba(0,0,0,1))] -z-10"></div>
        <div className="absolute w-[800px] h-[800px] bg-cyan-500/10 rounded-full blur-[150px] top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -z-10 animate-pulse" style={{animationDuration: '4s'}}></div>
        
        <div className="mb-8 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/5 border border-white/10 backdrop-blur-md text-cyan-300 font-bold tracking-wider animate-bounce shadow-[0_0_20px_rgba(8,145,178,0.3)]">
          <Sparkles size={20} /> <span>Software 3.0 Era is Here</span>
        </div>

        <h1 className="text-7xl md:text-[10rem] font-black mb-6 tracking-tighter leading-none select-none">
          <span className="block bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 neon-text">VIBE</span>
          <span className="block text-white drop-shadow-[0_0_15px_rgba(255,255,255,0.5)]">CODING</span>
        </h1>
        
        <p className="text-gray-300 max-w-4xl text-2xl md:text-3xl mb-16 leading-relaxed font-light px-4">
          "복잡한 문법은 <strong className="text-purple-400 font-black">AI</strong>에게 맡기고,<br className="md:hidden"/> 너는 오직 <strong className="text-cyan-400 font-black">지휘(Directing)</strong>만 해."
        </p>

        <button onClick={() => scrollToSection('concept')} className="group relative px-14 py-6 bg-white text-black rounded-full font-black text-2xl hover:scale-110 transition-all duration-300 shadow-[0_0_50px_rgba(255,255,255,0.3)] flex items-center gap-4 overflow-hidden">
          <span className="relative z-10 flex items-center gap-2">START JOURNEY <Play size={28} fill="black" /></span>
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-purple-500 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
        </button>
      </section>

      {/* 1. Concept Section */}
      <section id="concept" className="py-40 px-6 max-w-7xl mx-auto">
        <div className="text-center mb-24">
          <h2 className="text-6xl md:text-7xl font-black mb-8 text-transparent bg-clip-text bg-gradient-to-b from-white to-gray-500 font-orbitron">1. CONCEPT & HISTORY</h2>
          <p className="text-2xl md:text-3xl text-gray-400 max-w-4xl mx-auto leading-relaxed">
            바이브 코딩(Vibe Coding)은 코드를 직접 짜는 게 아니야.<br/><strong className="text-white">"무엇을 만들고 싶은지"</strong>를 AI에게 명확하게 설명하는 능력이지.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-16 mb-32">
          <div className="glass-panel p-12 rounded-[2rem] border border-red-500/20 relative overflow-hidden group hover:border-red-500/50 transition-all">
            <div className="absolute -right-12 -top-12 text-red-500/5 transform rotate-12 group-hover:text-red-500/10 transition-colors"><Code2 size={300} /></div>
            <h3 className="text-4xl font-bold mb-8 text-red-400 flex items-center gap-3"><Terminal size={40}/> Old Vibe (코딩 노가다)</h3>
            <ul className="space-y-6 text-xl text-gray-400 font-medium">
              <li className="flex gap-4 items-start"><XCircle className="text-red-500 shrink-0 mt-1" size={28}/> <span>세미콜론(;) 하나 빠지면 프로그램 폭발함</span></li>
              <li className="flex gap-4 items-start"><XCircle className="text-red-500 shrink-0 mt-1" size={28}/> <span>영어 단어, 문법, 함수 이름을 다 외워야 함</span></li>
              <li className="flex gap-4 items-start"><XCircle className="text-red-500 shrink-0 mt-1" size={28}/> <span>기계어(0과 1)에 가깝게 사고해야 함</span></li>
            </ul>
          </div>

          <div className="glass-panel p-12 rounded-[2rem] border border-green-500/20 relative overflow-hidden group hover:border-green-500/50 transition-all shadow-[0_0_40px_rgba(34,197,94,0.1)]">
            <div className="absolute -right-12 -top-12 text-green-500/5 transform rotate-12 group-hover:text-green-500/10 transition-colors"><Sparkles size={300} /></div>
            <h3 className="text-4xl font-bold mb-8 text-green-400 flex items-center gap-3"><Brain size={40}/> New Vibe (AI 지휘)</h3>
            <ul className="space-y-6 text-xl text-gray-300 font-medium">
              <li className="flex gap-4 items-start"><CheckCircle2 className="text-green-400 shrink-0 mt-1" size={28}/> <span>"한국어"로 설명하면 AI가 알아서 코딩함</span></li>
              <li className="flex gap-4 items-start"><CheckCircle2 className="text-green-400 shrink-0 mt-1" size={28}/> <span>문법 몰라도 됨. <strong>"논리와 의도"</strong>가 중요</span></li>
              <li className="flex gap-4 items-start"><CheckCircle2 className="text-green-400 shrink-0 mt-1" size={28}/> <span>영화 감독처럼 <strong>"분위기(Vibe)"</strong>를 지시하면 끝</span></li>
            </ul>
          </div>
        </div>

        <div className="relative border-l-4 border-gray-800 ml-6 md:ml-10 space-y-16 py-4">
          {[
            { ver: "1.0", title: "Software 1.0 (Manual)", desc: "사람이 직접 규칙(Code)을 한 줄 한 줄 작성하던 시대. (C, Java, Python...)", icon: <Terminal size={24} /> },
            { ver: "2.0", title: "Software 2.0 (Deep Learning)", desc: "안드레이 카패시가 말했지. '사람이 코드를 짜지 말고, 데이터를 줘서 AI가 코드를 찾게 하자.'", icon: <Brain size={24} /> },
            { ver: "3.0", title: "Software 3.0 (Vibe Coding)", desc: "현재! 데이터 수집도 필요 없어. 그냥 LLM(AI)한테 '말로' 하면 앱이 뚝딱 나오는 시대.", icon: <Zap size={24} />, current: true }
          ].map((item, idx) => (
            <div key={idx} className="relative pl-12 md:pl-16 group">
              <div className={`absolute -left-[1.2rem] top-0 w-10 h-10 rounded-full border-4 flex items-center justify-center bg-[#050505] transition-all ${item.current ? 'border-cyan-400 shadow-[0_0_20px_cyan] scale-125' : 'border-gray-700 group-hover:border-gray-500'}`}>
                <div className={item.current ? 'text-cyan-400' : 'text-gray-500'}>{item.icon}</div>
              </div>
              <h4 className={`text-3xl md:text-4xl font-bold mb-3 font-orbitron ${item.current ? 'text-cyan-400' : 'text-gray-500'}`}>{item.title}</h4>
              <p className={`text-xl md:text-2xl leading-relaxed ${item.current ? 'text-white' : 'text-gray-500'}`}>{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Quiz Section */}
      <section id="quiz" className="py-40 px-6 bg-white/5">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-6xl md:text-7xl font-black mb-20 text-center text-yellow-400 font-orbitron flex justify-center items-center gap-4"><GraduationCap size={64}/> 2. QUIZ TIME</h2>
          <div className="grid gap-10">
            {QUIZ_DATA.map((q) => (
              <div key={q.id} className="glass-panel p-10 rounded-[2rem] border border-white/10 hover:border-yellow-400/50 transition-all">
                <h3 className="text-2xl md:text-3xl font-bold mb-8 leading-snug text-white"><span className="text-yellow-400 font-orbitron mr-3">Q{q.id}.</span> {q.question}</h3>
                <div className="space-y-4">
                  {q.options.map((opt, idx) => (
                    <button key={idx} onClick={() => quizScore === null && handleQuizSelect(q.id, idx)} disabled={quizScore !== null}
                      className={`w-full text-left p-6 rounded-xl text-xl font-medium transition-all flex items-center justify-between border ${
                        quizAnswers[q.id] === idx
                          ? 'bg-purple-600/50 border-purple-500 text-white shadow-[0_0_20px_rgba(147,51,234,0.3)]'
                          : 'bg-black/40 border-white/5 text-gray-400 hover:bg-white/10 hover:pl-8 hover:text-white'
                      } ${quizScore !== null && idx === q.correctAnswer ? '!bg-green-600 !border-green-400 !text-white' : ''} 
                         ${quizScore !== null && quizAnswers[q.id] === idx && idx !== q.correctAnswer ? '!bg-red-600 !border-red-400 !text-white' : ''}`}>
                      <span>{opt}</span>
                      {quizScore !== null && idx === q.correctAnswer && <CheckCircle2 className="animate-bounce" />}
                    </button>
                  ))}
                </div>
                <div className={`grid transition-all duration-500 ease-in-out ${quizScore !== null ? 'grid-rows-[1fr] mt-8 opacity-100' : 'grid-rows-[0fr] opacity-0'}`}>
                  <div className="overflow-hidden">
                    <div className={`p-6 rounded-xl border ${quizAnswers[q.id] === q.correctAnswer ? 'bg-green-900/20 border-green-500/30' : 'bg-red-900/20 border-red-500/30'}`}>
                      <p className="text-xl text-gray-200 leading-relaxed flex gap-3"><span className="text-2xl">💡</span> {q.explanation}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-20 text-center">
            {quizScore === null ? (
              <button onClick={submitQuiz} disabled={Object.keys(quizAnswers).length < QUIZ_DATA.length} className="px-16 py-6 bg-gradient-to-r from-yellow-400 to-orange-500 text-black font-black text-2xl rounded-full disabled:opacity-30 disabled:cursor-not-allowed hover:scale-105 transition-transform shadow-[0_0_40px_rgba(250,204,21,0.4)]">
                정답 확인 (Check)
              </button>
            ) : (
              <div className="inline-block p-8 rounded-3xl bg-gray-900 border border-white/20 animate-bounce">
                <div className="text-5xl font-bold text-white mb-2">점수: <span className="text-cyan-400">{Math.round(quizScore * 100 / QUIZ_DATA.length)}</span>점</div>
                <div className="text-2xl text-gray-400">{quizScore === QUIZ_DATA.length ? "완벽해! 넌 바이브가 있어. 😎" : "조금 더 느껴봐! 🎵"}</div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 3. Lab Section (Tetris) */}
      <section id="lab" className="py-40 px-6 flex flex-col items-center bg-[#0a0a0a] relative overflow-hidden">
         <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:50px_50px] [mask-image:radial-gradient(ellipse_at_center,black,transparent)]"></div>
         <div className="relative z-10 text-center mb-16">
           <h2 className="text-6xl md:text-7xl font-black text-white flex items-center justify-center gap-6 font-orbitron mb-6"><Gamepad2 size={64} className="text-pink-500" /> 3. LAB (Logic)</h2>
            <p className="text-2xl text-gray-400 max-w-3xl mx-auto leading-relaxed">바이브 코딩도 최소한의 논리력(Logic)은 필요해.<br/>복잡한 생각은 비우고, 블록의 흐름을 타면서 뇌를 말랑말랑하게 만들어보자!</p>
         </div>
          <div className="transform hover:scale-105 transition-transform duration-500 relative z-10">
            <div className="absolute -inset-10 bg-gradient-to-r from-pink-600 to-purple-600 rounded-full blur-3xl opacity-20 animate-pulse"></div>
            <TetrisGame />
          </div>
      </section>

      {/* 4. Create Section (Vibe Prompt Simulator) */}
      <section id="create" className="py-40 px-4 max-w-6xl mx-auto min-h-screen flex flex-col justify-center">
        <div className="text-center mb-16">
          <h2 className="text-6xl md:text-7xl font-black mb-6 text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500 font-orbitron flex justify-center gap-5 items-center"><Terminal size={72} className="text-cyan-400"/> 4. 창작 (Create)</h2>
          <p className="text-3xl text-white font-bold mb-4"><span className="text-purple-400 font-orbitron">Vibe Prompt Simulator</span></p>
          <p className="text-xl text-gray-400 max-w-3xl mx-auto">AI는 마법사가 아닙니다. 정확한 "Vibe"를 설명해야 합니다.<br/>아래 상자(Box)를 말로 바꿔보세요. (예: 핑크색, 동그라미, 회전)</p>
        </div>
        <div className="bg-[#0f1117] rounded-3xl border border-gray-700 shadow-2xl overflow-hidden flex flex-col md:flex-row h-auto md:h-[800px]">
          <div className="w-full md:w-1/2 bg-[radial-gradient(circle_at_center,#1e293b,#0f172a)] p-10 flex flex-col items-center justify-center relative border-b md:border-b-0 md:border-r border-gray-700">
            <div className="absolute top-6 left-6 text-gray-500 font-mono text-sm flex items-center gap-2">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
              PREVIEW STAGE
            </div>
            <div className={`w-48 h-48 md:w-64 md:h-64 flex items-center justify-center text-2xl font-bold transition-all duration-500 border-4 border-white/20 backdrop-blur-sm ${simState.color} ${simState.shape} ${simState.animation}`}>
              {simState.text}
            </div>
            <div className="mt-12 text-gray-500 font-mono text-center text-lg">
              Current Vibe:<br/>
              <span className="text-cyan-400">{simState.color.split(' ')[0]} + {simState.shape} + {simState.animation === 'none' ? 'static' : 'active'}</span>
            </div>
          </div>
          <div className="w-full md:w-1/2 flex flex-col bg-[#0d0d0d]">
            <div className="flex-1 p-8 font-mono text-lg overflow-y-auto custom-scrollbar space-y-2">
              <div className="text-gray-500 mb-4">Welcome to VibeOS v3.0... System Ready.</div>
              {simLog.map((log, i) => (
                <div key={i} className="animate-fade-in">
                  <span className="text-green-500 mr-2">➜</span>
                  <span className={log.includes('⚠️') ? 'text-yellow-400' : 'text-gray-200'}>{log}</span>
                </div>
              ))}
              {simLog.length === 0 && <div className="text-gray-600 italic">Waiting for command... (Try "Pink box spin")</div>}
            </div>
            <div className="p-6 bg-[#1a1a1a] border-t border-gray-700">
              <div className="flex items-center gap-2 text-green-500 font-mono mb-2 text-lg">user@vibe-coding:~$ <span className="text-gray-400 text-sm">(AI에게 명령 내리기)</span></div>
              <form onSubmit={handleSimulate} className="flex gap-4">
                <input type="text" value={simInput} onChange={(e) => setSimInput(e.target.value)} placeholder="박스를 그린색으로 바꾸고 통통 튀게해줘" className="flex-1 bg-black border border-gray-600 rounded-xl px-6 py-4 text-white focus:outline-none focus:border-green-500 focus:ring-1 focus:ring-green-500 text-xl font-mono" />
                <button type="submit" className="px-8 py-4 bg-green-600 hover:bg-green-500 text-white font-bold rounded-xl transition-colors text-lg whitespace-nowrap">실행 (Run)</button>
              </form>
            </div>
            <div className="p-6 bg-[#111] border-t border-gray-800">
              <h4 className="text-gray-400 font-bold mb-4 flex items-center gap-2 text-lg"><Palette size={20}/> 가능한 명령어 (Cheat Sheet)</h4>
              <div className="grid grid-cols-2 gap-6 text-base text-gray-300">
                <div><strong className="block text-cyan-400 mb-1 text-lg">🎨 색상 (Color)</strong>핑크(Pink), 블루(Blue), 그린(Green), 레드(Red), 옐로우(Yellow), 보라(Purple), 화이트(White)</div>
                <div><strong className="block text-pink-400 mb-1 text-lg">✨ 동작/모양 (Action)</strong>원(Circle), 네모(Square), 회전(Spin), 통통(Bounce), 두근두근(Pulse), 멈춰(Stop)</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="text-center py-20 bg-black text-gray-500 font-orbitron border-t border-white/10">
        <div className="flex justify-center gap-4 mb-6">
          <div className="w-12 h-1 bg-cyan-500 rounded-full"></div>
          <div className="w-12 h-1 bg-purple-500 rounded-full"></div>
        </div>
        <p className="text-lg">© 2024 VIBE CODING ACADEMY. DESIGNED FOR FUTURE CREATORS.</p>
      </footer>
    </div>
  );
};

export default App;
