import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Subject, useGetQuestions, useSubmitScore } from "./hooks/useQueries";
import type { Question } from "./hooks/useQueries";

type Screen = "home" | "quiz" | "result";

const TIMER_SECONDS = 15;

const SUBJECT_CONFIG = {
  [Subject.math]: {
    label: "Mathematics",
    emoji: "🔢",
    color: "from-yellow-300 to-orange-300",
    bg: "bg-yellow-100",
    border: "border-yellow-400",
  },
  [Subject.gk]: {
    label: "General Knowledge",
    emoji: "🌍",
    color: "from-sky-300 to-blue-400",
    bg: "bg-sky-100",
    border: "border-sky-400",
  },
  [Subject.science]: {
    label: "Science",
    emoji: "🔬",
    color: "from-emerald-300 to-green-400",
    bg: "bg-emerald-100",
    border: "border-emerald-400",
  },
};

const FALLBACK_QUESTIONS: Record<Subject, Question[]> = {
  [Subject.math]: [
    {
      text: "What is 7 × 8?",
      options: ["54", "56", "63", "48"],
      correctAnswerIndex: BigInt(1),
    },
    {
      text: "What is the square root of 144?",
      options: ["10", "11", "12", "13"],
      correctAnswerIndex: BigInt(2),
    },
    {
      text: "If a triangle has angles 60°, 60°, what is the third angle?",
      options: ["30°", "60°", "90°", "45°"],
      correctAnswerIndex: BigInt(1),
    },
    {
      text: "What is 15% of 200?",
      options: ["25", "30", "35", "40"],
      correctAnswerIndex: BigInt(1),
    },
    {
      text: "What is 2 to the power of 10?",
      options: ["512", "1000", "1024", "256"],
      correctAnswerIndex: BigInt(2),
    },
    {
      text: "Solve: 3x = 21. What is x?",
      options: ["5", "6", "7", "8"],
      correctAnswerIndex: BigInt(2),
    },
    {
      text: "What is the area of a circle with radius 7? (use π ≈ 22/7)",
      options: ["154", "144", "132", "166"],
      correctAnswerIndex: BigInt(0),
    },
    {
      text: "What is 1001 - 356?",
      options: ["645", "655", "635", "665"],
      correctAnswerIndex: BigInt(0),
    },
    {
      text: "What is the LCM of 4 and 6?",
      options: ["12", "24", "8", "18"],
      correctAnswerIndex: BigInt(0),
    },
    {
      text: "How many sides does a hexagon have?",
      options: ["5", "6", "7", "8"],
      correctAnswerIndex: BigInt(1),
    },
  ],
  [Subject.gk]: [
    {
      text: "What is the capital of France?",
      options: ["London", "Berlin", "Paris", "Rome"],
      correctAnswerIndex: BigInt(2),
    },
    {
      text: "Who wrote Romeo and Juliet?",
      options: [
        "Charles Dickens",
        "William Shakespeare",
        "Mark Twain",
        "Leo Tolstoy",
      ],
      correctAnswerIndex: BigInt(1),
    },
    {
      text: "Which is the largest ocean on Earth?",
      options: ["Atlantic", "Indian", "Arctic", "Pacific"],
      correctAnswerIndex: BigInt(3),
    },
    {
      text: "How many continents are there on Earth?",
      options: ["5", "6", "7", "8"],
      correctAnswerIndex: BigInt(2),
    },
    {
      text: "What is the national sport of Japan?",
      options: ["Baseball", "Sumo", "Judo", "Karate"],
      correctAnswerIndex: BigInt(1),
    },
    {
      text: "Which planet is known as the Red Planet?",
      options: ["Venus", "Mars", "Jupiter", "Saturn"],
      correctAnswerIndex: BigInt(1),
    },
    {
      text: "Who invented the telephone?",
      options: [
        "Thomas Edison",
        "Nikola Tesla",
        "Alexander Graham Bell",
        "Guglielmo Marconi",
      ],
      correctAnswerIndex: BigInt(2),
    },
    {
      text: "Which is the longest river in the world?",
      options: ["Amazon", "Mississippi", "Nile", "Yangtze"],
      correctAnswerIndex: BigInt(2),
    },
    {
      text: "In which year did World War II end?",
      options: ["1943", "1944", "1945", "1946"],
      correctAnswerIndex: BigInt(2),
    },
    {
      text: "What is the currency of Japan?",
      options: ["Yuan", "Won", "Yen", "Ringgit"],
      correctAnswerIndex: BigInt(2),
    },
  ],
  [Subject.science]: [
    {
      text: "What gas do plants absorb from the atmosphere?",
      options: ["Oxygen", "Nitrogen", "Carbon Dioxide", "Hydrogen"],
      correctAnswerIndex: BigInt(2),
    },
    {
      text: "How many bones are in the adult human body?",
      options: ["196", "206", "216", "226"],
      correctAnswerIndex: BigInt(1),
    },
    {
      text: "What is the chemical symbol for water?",
      options: ["HO", "H2O", "H2O2", "OH"],
      correctAnswerIndex: BigInt(1),
    },
    {
      text: "Which planet is closest to the Sun?",
      options: ["Venus", "Earth", "Mercury", "Mars"],
      correctAnswerIndex: BigInt(2),
    },
    {
      text: "What force keeps us on the ground?",
      options: ["Magnetism", "Friction", "Gravity", "Tension"],
      correctAnswerIndex: BigInt(2),
    },
    {
      text: "What is the powerhouse of the cell?",
      options: ["Nucleus", "Ribosome", "Mitochondria", "Vacuole"],
      correctAnswerIndex: BigInt(2),
    },
    {
      text: "Which element has the atomic number 1?",
      options: ["Helium", "Hydrogen", "Lithium", "Oxygen"],
      correctAnswerIndex: BigInt(1),
    },
    {
      text: "How many chambers does the human heart have?",
      options: ["2", "3", "4", "5"],
      correctAnswerIndex: BigInt(2),
    },
    {
      text: "What is the speed of light in km/s?",
      options: ["100,000", "200,000", "300,000", "400,000"],
      correctAnswerIndex: BigInt(2),
    },
    {
      text: "Which vitamin do we get from sunlight?",
      options: ["Vitamin A", "Vitamin B", "Vitamin C", "Vitamin D"],
      correctAnswerIndex: BigInt(3),
    },
  ],
};

const OPTION_LABELS = ["A", "B", "C", "D"];
const STAR_ITEMS = ["⭐-0", "🌟-1", "✨-2", "🌟-3", "⭐-4"];

function BoyCharacter({
  mood,
}: { mood: "happy" | "thinking" | "sad" | "celebrate" }) {
  const moods: Record<string, string> = {
    happy: "😊",
    thinking: "🤔",
    sad: "😢",
    celebrate: "🥳",
  };
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="text-5xl md:text-6xl float-anim">{moods[mood]}</div>
      <div className="text-3xl">👦</div>
      <span className="text-xs font-semibold text-muted-foreground">Rohan</span>
    </div>
  );
}

function GirlCharacter({
  mood,
}: { mood: "happy" | "thinking" | "sad" | "celebrate" }) {
  const moods: Record<string, string> = {
    happy: "😄",
    thinking: "🧐",
    sad: "😭",
    celebrate: "🎉",
  };
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="text-5xl md:text-6xl float-anim-delay">{moods[mood]}</div>
      <div className="text-3xl">👧</div>
      <span className="text-xs font-semibold text-muted-foreground">Priya</span>
    </div>
  );
}

function HomeScreen({
  onSelectSubject,
}: { onSelectSubject: (s: Subject) => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -30 }}
      className="flex flex-col items-center gap-8 py-8 px-4 max-w-lg mx-auto"
    >
      <div className="text-center">
        <motion.div
          initial={{ scale: 0.8 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 12 }}
        >
          <h1 className="font-display text-4xl md:text-5xl font-bold text-foreground leading-tight">
            📚 Study Together
          </h1>
          <p className="text-muted-foreground mt-2 text-base font-body">
            Learn, play, and grow together!
          </p>
        </motion.div>
      </div>

      <div className="flex items-end justify-center gap-10 md:gap-16 w-full py-4">
        <BoyCharacter mood="happy" />
        <div className="text-3xl mb-4">💕</div>
        <GirlCharacter mood="happy" />
      </div>

      <div className="w-full">
        <h2 className="font-display text-xl font-semibold text-center mb-5">
          Choose a Subject
        </h2>
        <div className="grid grid-cols-1 gap-4">
          {Object.entries(SUBJECT_CONFIG).map(([subjectKey, config]) => (
            <motion.button
              key={subjectKey}
              whileHover={{ scale: 1.03, y: -2 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onSelectSubject(subjectKey as Subject)}
              data-ocid={`home.${subjectKey}.button`}
              className={`w-full flex items-center gap-4 p-5 rounded-2xl border-2 ${config.border} ${config.bg} shadow-card hover:shadow-glow transition-all font-body text-left`}
            >
              <span className="text-4xl">{config.emoji}</span>
              <div>
                <div className="font-display text-lg font-bold text-foreground">
                  {config.label}
                </div>
                <div className="text-sm text-muted-foreground">
                  10 questions • 15 sec each
                </div>
              </div>
              <span className="ml-auto text-2xl">→</span>
            </motion.button>
          ))}
        </div>
      </div>

      <div className="flex gap-3 text-2xl">
        {STAR_ITEMS.map((item, i) => (
          <span
            key={item}
            className="sparkle"
            style={{ animationDelay: `${i * 0.3}s` }}
          >
            {item.split("-")[0]}
          </span>
        ))}
      </div>
    </motion.div>
  );
}

function QuizScreen({
  subject,
  questions,
  onComplete,
}: {
  subject: Subject;
  questions: Question[];
  onComplete: (score: number) => void;
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(TIMER_SECONDS);
  const [isRevealed, setIsRevealed] = useState(false);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const advanceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Use refs to avoid stale closures in timer callback
  const isRevealedRef = useRef(false);
  const scoreRef = useRef(0);

  const config = SUBJECT_CONFIG[subject];
  const question = questions[currentIndex];
  const correctIndex = Number(question.correctAnswerIndex);
  const total = questions.length;

  const advance = useCallback(
    (currentIdx: number, currentScore: number) => {
      if (currentIdx + 1 >= total) {
        onComplete(currentScore);
      } else {
        setCurrentIndex((p) => p + 1);
        setSelectedAnswer(null);
        setIsRevealed(false);
        isRevealedRef.current = false;
        setTimeLeft(TIMER_SECONDS);
      }
    },
    [total, onComplete],
  );

  const handleAnswer = useCallback(
    (index: number) => {
      if (isRevealedRef.current) return;
      if (timerRef.current) clearInterval(timerRef.current);
      setSelectedAnswer(index);
      setIsRevealed(true);
      isRevealedRef.current = true;
      let newScore = scoreRef.current;
      if (index === correctIndex) {
        newScore = scoreRef.current + 1;
        setScore(newScore);
        scoreRef.current = newScore;
      }
      advanceRef.current = setTimeout(
        () => advance(currentIndex, newScore),
        1600,
      );
    },
    [correctIndex, advance, currentIndex],
  );

  // Timer — reset on question change
  useEffect(() => {
    isRevealedRef.current = false;
    setTimeLeft(TIMER_SECONDS);
    timerRef.current = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(timerRef.current!);
          if (!isRevealedRef.current) {
            isRevealedRef.current = true;
            setIsRevealed(true);
            setSelectedAnswer(-1);
            advanceRef.current = setTimeout(
              () => advance(currentIndex, scoreRef.current),
              1600,
            );
          }
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (advanceRef.current) clearTimeout(advanceRef.current);
    };
  }, [currentIndex, advance]);

  const timerPercent = (timeLeft / TIMER_SECONDS) * 100;
  const timerColor =
    timeLeft > 10
      ? "bg-emerald-400"
      : timeLeft > 5
        ? "bg-yellow-400"
        : "bg-red-400";

  function getAnswerClass(idx: number) {
    if (!isRevealed)
      return "bg-white border-border hover:border-secondary hover:bg-sky-50";
    if (idx === correctIndex) return "bg-correct text-white border-correct";
    if (idx === selectedAnswer && idx !== correctIndex)
      return "bg-wrong text-white border-wrong";
    return "bg-white border-border opacity-60";
  }

  const characterMood = !isRevealed
    ? "thinking"
    : selectedAnswer === correctIndex
      ? "celebrate"
      : "sad";

  return (
    <motion.div
      initial={{ opacity: 0, x: 40 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -40 }}
      className="flex flex-col gap-5 max-w-xl mx-auto px-4 py-6"
    >
      {/* Header */}
      <div className="flex items-center justify-between">
        <div
          className={`px-3 py-1.5 rounded-full text-sm font-semibold border-2 ${config.border} ${config.bg}`}
        >
          {config.emoji} {config.label}
        </div>
        <div className="flex items-center gap-2 bg-yellow-100 border-2 border-yellow-400 px-3 py-1.5 rounded-full">
          <span className="text-sm font-bold">⭐ {score}</span>
        </div>
      </div>

      {/* Progress */}
      <div className="flex items-center gap-3">
        <span className="text-sm font-semibold text-muted-foreground whitespace-nowrap">
          Q {currentIndex + 1}/{total}
        </span>
        <div className="flex-1 h-2.5 bg-muted rounded-full overflow-hidden">
          <motion.div
            className="h-full bg-secondary rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${((currentIndex + 1) / total) * 100}%` }}
            transition={{ duration: 0.4 }}
          />
        </div>
      </div>

      {/* Timer bar */}
      <div
        data-ocid="quiz.timer"
        className="relative h-4 bg-muted rounded-full overflow-hidden border border-border"
      >
        <motion.div
          key={currentIndex}
          className={`h-full rounded-full transition-colors ${timerColor}`}
          initial={{ width: "100%" }}
          animate={{ width: `${timerPercent}%` }}
          transition={{ duration: 0.5 }}
        />
        <span className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-bold text-foreground">
          {timeLeft}s
        </span>
      </div>

      {/* Characters */}
      <div className="flex justify-between items-end px-4">
        <div className="scale-75 origin-bottom-left">
          <BoyCharacter mood={characterMood} />
        </div>
        <div className="scale-75 origin-bottom-right">
          <GirlCharacter mood={characterMood} />
        </div>
      </div>

      {/* Question card */}
      <motion.div
        key={`q-${currentIndex}`}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white rounded-3xl p-6 shadow-card border border-border"
      >
        <p className="font-display text-lg md:text-xl font-bold text-foreground leading-snug">
          {question.text}
        </p>
      </motion.div>

      {/* Answer options */}
      <div className="grid grid-cols-1 gap-3">
        {question.options.map((option, idx) => (
          <motion.button
            key={`opt-${option}`}
            whileHover={!isRevealed ? { scale: 1.02 } : {}}
            whileTap={!isRevealed ? { scale: 0.98 } : {}}
            onClick={() => handleAnswer(idx)}
            disabled={isRevealed}
            data-ocid={`quiz.answer.button.${idx + 1}`}
            className={`flex items-center gap-3 w-full p-4 rounded-2xl border-2 text-left transition-all font-body font-medium ${getAnswerClass(idx)}`}
          >
            <span
              className={`w-8 h-8 flex items-center justify-center rounded-full text-sm font-bold shrink-0 ${
                !isRevealed
                  ? "bg-muted text-muted-foreground"
                  : idx === correctIndex
                    ? "bg-white/30 text-white"
                    : idx === selectedAnswer
                      ? "bg-white/30 text-white"
                      : "bg-muted text-muted-foreground"
              }`}
            >
              {OPTION_LABELS[idx]}
            </span>
            <span>{option}</span>
            {isRevealed && idx === correctIndex && (
              <span className="ml-auto">✅</span>
            )}
            {isRevealed && idx === selectedAnswer && idx !== correctIndex && (
              <span className="ml-auto">❌</span>
            )}
          </motion.button>
        ))}
      </div>

      {isRevealed && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className={`text-center py-2 rounded-xl font-display font-bold text-base ${
            selectedAnswer === correctIndex
              ? "text-emerald-600"
              : "text-red-500"
          }`}
        >
          {selectedAnswer === -1
            ? "⏰ Time's up!"
            : selectedAnswer === correctIndex
              ? "🎉 Correct!"
              : "😅 Oops, wrong answer!"}
        </motion.div>
      )}
    </motion.div>
  );
}

function ResultScreen({
  score,
  total,
  subject,
  onPlayAgain,
}: {
  score: number;
  total: number;
  subject: Subject;
  onPlayAgain: () => void;
}) {
  const percent = total > 0 ? score / total : 0;
  let message: string;
  let characterMood: "celebrate" | "happy" | "sad";

  if (percent >= 0.8) {
    message = "🏆 Outstanding! You're a genius!";
    characterMood = "celebrate";
  } else if (percent >= 0.5) {
    message = "👍 Good job! Keep it up!";
    characterMood = "happy";
  } else {
    message = "💪 Don't give up! Practice more!";
    characterMood = "sad";
  }

  const stars = Math.round(percent * 5);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0 }}
      className="flex flex-col items-center gap-6 max-w-md mx-auto px-4 py-8"
    >
      <div className="w-full bg-white rounded-3xl shadow-card border border-border p-8 text-center">
        <h2 className="font-display text-2xl font-bold mb-4">
          Quiz Complete! 🎊
        </h2>

        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{
            type: "spring",
            stiffness: 180,
            damping: 12,
            delay: 0.2,
          }}
          className="w-32 h-32 rounded-full bg-gradient-to-br from-yellow-300 to-orange-400 flex flex-col items-center justify-center mx-auto mb-5 shadow-glow"
        >
          <span className="font-display text-3xl font-bold text-white">
            {score}/{total}
          </span>
          <span className="text-white/80 text-xs">score</span>
        </motion.div>

        <div className="flex justify-center gap-1 mb-4">
          {(["s1", "s2", "s3", "s4", "s5"] as const).map((id, i) => (
            <motion.span
              key={id}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + i * 0.1 }}
              className={`text-2xl ${i < stars ? "" : "grayscale opacity-30"}`}
            >
              ⭐
            </motion.span>
          ))}
        </div>

        <p className="font-display text-lg font-semibold text-foreground">
          {message}
        </p>
      </div>

      <div className="flex items-end justify-center gap-10 w-full">
        <BoyCharacter mood={characterMood} />
        <div className="text-3xl mb-4">
          {characterMood === "celebrate"
            ? "🎉"
            : characterMood === "happy"
              ? "💪"
              : "📖"}
        </div>
        <GirlCharacter mood={characterMood} />
      </div>

      <motion.button
        whileHover={{ scale: 1.05, y: -2 }}
        whileTap={{ scale: 0.95 }}
        onClick={onPlayAgain}
        data-ocid="result.play_again.button"
        className="w-full py-4 px-8 rounded-2xl bg-gradient-to-r from-yellow-400 to-orange-400 text-white font-display text-lg font-bold shadow-card hover:shadow-glow transition-all"
      >
        🔄 Play Again
      </motion.button>

      <p className="text-xs text-muted-foreground text-center">
        Subject: {SUBJECT_CONFIG[subject].emoji} {SUBJECT_CONFIG[subject].label}
      </p>
    </motion.div>
  );
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("home");
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [finalScore, setFinalScore] = useState(0);
  const [questionList, setQuestionList] = useState<Question[]>([]);

  const { data: fetchedQuestions, isLoading } =
    useGetQuestions(selectedSubject);
  const submitScore = useSubmitScore();

  const handleSelectSubject = (subject: Subject) => {
    setSelectedSubject(subject);
    setScreen("quiz");
  };

  useEffect(() => {
    if (selectedSubject && screen === "quiz") {
      if (fetchedQuestions && fetchedQuestions.length > 0) {
        setQuestionList(fetchedQuestions);
      } else if (!isLoading) {
        setQuestionList(FALLBACK_QUESTIONS[selectedSubject]);
      }
    }
  }, [fetchedQuestions, isLoading, selectedSubject, screen]);

  const handleQuizComplete = (score: number) => {
    setFinalScore(score);
    if (selectedSubject) {
      submitScore.mutate({
        subject: selectedSubject,
        score,
        totalQuestions: questionList.length,
      });
    }
    setScreen("result");
  };

  const handlePlayAgain = () => {
    setSelectedSubject(null);
    setQuestionList([]);
    setFinalScore(0);
    setScreen("home");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-50 via-sky-50 to-emerald-50 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-64 h-64 rounded-full bg-yellow-200/40 blur-3xl -translate-x-1/2 -translate-y-1/2 pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-80 h-80 rounded-full bg-sky-200/40 blur-3xl translate-x-1/4 translate-y-1/4 pointer-events-none" />
      <div className="absolute top-1/2 left-1/4 w-48 h-48 rounded-full bg-emerald-200/30 blur-2xl pointer-events-none" />

      <div className="h-2 w-full bg-gradient-to-r from-yellow-400 via-sky-400 to-emerald-400" />

      <main className="relative z-10 max-w-2xl mx-auto pb-16">
        <AnimatePresence mode="wait">
          {screen === "home" && (
            <HomeScreen key="home" onSelectSubject={handleSelectSubject} />
          )}

          {screen === "quiz" && selectedSubject && questionList.length > 0 && (
            <QuizScreen
              key="quiz"
              subject={selectedSubject}
              questions={questionList}
              onComplete={handleQuizComplete}
            />
          )}

          {screen === "quiz" &&
            selectedSubject &&
            questionList.length === 0 && (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center min-h-[60vh] gap-4"
                data-ocid="quiz.loading_state"
              >
                <div className="text-6xl animate-spin">📚</div>
                <p className="font-display text-xl font-bold text-foreground">
                  Loading questions...
                </p>
              </motion.div>
            )}

          {screen === "result" && selectedSubject && (
            <ResultScreen
              key="result"
              score={finalScore}
              total={questionList.length}
              subject={selectedSubject}
              onPlayAgain={handlePlayAgain}
            />
          )}
        </AnimatePresence>
      </main>

      <footer className="fixed bottom-0 left-0 right-0 text-center py-2 bg-white/70 backdrop-blur-sm border-t border-border text-xs text-muted-foreground z-20">
        © {new Date().getFullYear()}. Built with{" "}
        <span className="text-red-400">♥</span> using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="font-semibold hover:underline"
        >
          caffeine.ai
        </a>
      </footer>
    </div>
  );
}
