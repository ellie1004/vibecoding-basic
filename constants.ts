import { QuizQuestion, TetrisBlockType } from './types';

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
