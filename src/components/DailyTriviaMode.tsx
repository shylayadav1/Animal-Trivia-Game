import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Copy,
  Eye,
  Flame,
  RotateCcw,
  Sparkles,
  ThumbsDown,
  ThumbsUp,
  Trophy,
  X,
} from 'lucide-react';
import { getAllCreatures } from '../data/creatures';
import { ViewMode } from '../types/critter';
import { SoundKind } from '../utils/sound';
import { DailyTriviaSaveState, PromptFeedback } from '../utils/storage';
import {
  generateBonusFiveRound,
  generateDailyFiveRound,
  getLocalDateKey,
  TriviaRound,
} from '../utils/triviaEngine';

export interface DailyTriviaModeProps {
  viewMode: ViewMode;
  dailySave: DailyTriviaSaveState;
  promptRatings: Record<string, PromptFeedback>;
  onRatePrompt: (questionId: string, vote: 'up' | 'down', reason?: string) => void;
  onSaveDailyAnswers: (
    dateKey: string,
    selectedChoiceIds: Array<string | null>,
    completed: boolean
  ) => void;
  onIncrementBonusRounds: () => void;
  onUnlockCreature: (creatureId: string) => void;
  onPlaySound: (kind: SoundKind) => void;
}

const DOWNVOTE_REASONS = ['Confusing', 'Too easy', 'Wording'] as const;

export function DailyTriviaMode({
  viewMode,
  dailySave,
  promptRatings,
  onRatePrompt,
  onSaveDailyAnswers,
  onIncrementBonusRounds,
  onUnlockCreature,
  onPlaySound,
}: DailyTriviaModeProps) {
  const allCreatures = useMemo(() => getAllCreatures(), []);
  const todayKey = useMemo(() => getLocalDateKey(), []);

  const downvotedIds = useMemo(
    () =>
      Object.entries(promptRatings)
        .filter(([, fb]) => fb.vote === 'down')
        .map(([id]) => id),
    [promptRatings]
  );

  const dailyRound: TriviaRound = useMemo(
    () => generateDailyFiveRound(todayKey, allCreatures),
    [todayKey, allCreatures]
  );

  const [mode, setMode] = useState<'daily' | 'bonus'>('daily');
  const [bonusRoundNum, setBonusRoundNum] = useState(() =>
    Math.max(1, dailySave.bonusRoundsPlayed + 1)
  );
  const [bonusAnswers, setBonusAnswers] = useState<Array<string | null>>([
    null,
    null,
    null,
    null,
    null,
  ]);
  const [questionIndex, setQuestionIndex] = useState(() => {
    const firstUnanswered = dailySave.selectedChoiceIds.findIndex(
      (id) => id === null
    );
    return firstUnanswered === -1 ? 0 : firstUnanswered;
  });
  const [showingSummary, setShowingSummary] = useState(() =>
    dailySave.completed || dailySave.selectedChoiceIds.every((id) => id !== null)
  );
  const [copied, setCopied] = useState(false);

  const bonusRound: TriviaRound = useMemo(
    () => generateBonusFiveRound(bonusRoundNum, allCreatures, downvotedIds),
    [bonusRoundNum, allCreatures, downvotedIds]
  );

  const activeRound = mode === 'daily' ? dailyRound : bonusRound;
  const activeAnswers =
    mode === 'daily' ? dailySave.selectedChoiceIds : bonusAnswers;

  const isRoundComplete =
    mode === 'daily'
      ? dailySave.completed || activeAnswers.every((a) => a !== null)
      : activeAnswers.every((a) => a !== null);

  const currentQuestion = activeRound.questions[questionIndex];
  const selectedChoiceId = currentQuestion ? activeAnswers[questionIndex] : null;
  const isAnswered = selectedChoiceId !== null;
  const currentRating = currentQuestion ? promptRatings[currentQuestion.id] : undefined;

  const correctCount = useMemo(() => {
    return activeRound.questions.reduce((acc, q, idx) => {
      return acc + (activeAnswers[idx] === q.correctId ? 1 : 0);
    }, 0);
  }, [activeRound.questions, activeAnswers]);

  const emojiSummary = useMemo(() => {
    return activeRound.questions
      .map((q, idx) => {
        const ans = activeAnswers[idx];
        if (!ans) return '⬜';
        return ans === q.correctId ? '🟩' : '🟥';
      })
      .join('');
  }, [activeRound.questions, activeAnswers]);

  function handleSelectChoice(choiceId: string) {
    if (!currentQuestion || isAnswered) return;

    const isCorrect = choiceId === currentQuestion.correctId;
    const nextAnswers = [...activeAnswers];
    nextAnswers[questionIndex] = choiceId;

    if (isCorrect) {
      onUnlockCreature(currentQuestion.correctId);
      onPlaySound('win');
    } else {
      onPlaySound('hit');
    }

    const finishedNow = nextAnswers.every((a) => a !== null);

    if (mode === 'daily') {
      onSaveDailyAnswers(todayKey, nextAnswers, finishedNow);
    } else {
      setBonusAnswers(nextAnswers);
      if (finishedNow) {
        onIncrementBonusRounds();
      }
    }
  }

  function handleNextOrResults() {
    onPlaySound('tap');
    setCopied(false);
    if (questionIndex < activeRound.questions.length - 1) {
      setQuestionIndex((prev) => prev + 1);
    } else {
      setShowingSummary(true);
    }
  }

  function handleJumpToQuestion(idx: number) {
    onPlaySound('tap');
    setShowingSummary(false);
    setQuestionIndex(idx);
  }

  function handleReviewAnswers() {
    onPlaySound('tap');
    setShowingSummary(false);
    setQuestionIndex(0);
  }

  function handleStartBonusRound() {
    onPlaySound('tap');
    setCopied(false);
    setShowingSummary(false);
    setBonusRoundNum((prev) => (mode === 'bonus' ? prev + 1 : prev));
    setBonusAnswers([null, null, null, null, null]);
    setQuestionIndex(0);
    setMode('bonus');
  }

  function handleBackToDaily() {
    onPlaySound('tap');
    setCopied(false);
    setMode('daily');
    setQuestionIndex(0);
    setShowingSummary(
      dailySave.completed || dailySave.selectedChoiceIds.every((id) => id !== null)
    );
  }

  async function handleCopyShare() {
    onPlaySound('tap');
    const title =
      mode === 'daily'
        ? `Wildling · Daily 5 (${todayKey})`
        : `Wildling · Bonus Round #${bonusRoundNum}`;
    const text = `${title}\n${correctCount}/5 ${emojiSummary}`;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <div className="mx-auto max-w-[624px] space-y-5">
      {/* NYT-Style Header */}
      <section className="flex flex-col items-center gap-2 text-center">
        <div className="flex flex-wrap items-center justify-center gap-2">
          <h1 className="font-editorial text-2xl font-bold tracking-tight text-[#121212] sm:text-3xl">
            {mode === 'daily' ? 'Daily 5 Trivia' : `Bonus Round #${bonusRoundNum}`}
          </h1>
          {dailySave.streak > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#EFEFE6] px-2.5 py-0.5 text-xs font-semibold text-[#121212]">
              <Flame className="h-3.5 w-3.5 text-[#D97706]" />
              {dailySave.streak} day streak
            </span>
          )}
        </div>

        <p className="text-sm font-medium text-[#5A5A5A]">
          {mode === 'daily'
            ? `Today's 5 animal mysteries · ${todayKey}`
            : 'Fresh curated round — test your instincts!'}
        </p>

        {/* 5-Question Progress Strip */}
        <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
          <div
            className="flex items-center gap-2"
            role="tablist"
            aria-label="Question progress"
          >
            {activeRound.questions.map((q, idx) => {
              const ans = activeAnswers[idx];
              const right = ans !== null && ans === q.correctId;
              const wrong = ans !== null && ans !== q.correctId;
              const isCurrent = !showingSummary && idx === questionIndex;

              let pillStyle = 'bg-[#EFEFE6] text-[#5A594E] border-transparent';
              if (right) {
                pillStyle = 'bg-[#A0C35A] text-[#121212] border-[#121212]/10';
              } else if (wrong) {
                pillStyle = 'bg-[#E8B4B4] text-[#121212] border-[#121212]/10';
              }

              return (
                <button
                  key={q.id}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  aria-label={`Question ${idx + 1}`}
                  onClick={() => handleJumpToQuestion(idx)}
                  className={`flex h-8 w-8 items-center justify-center rounded-md border text-xs font-bold transition cursor-pointer ${pillStyle} ${
                    isCurrent ? 'ring-2 ring-[#121212] ring-offset-1' : ''
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>

          {isRoundComplete && !showingSummary && (
            <button
              type="button"
              onClick={() => {
                onPlaySound('tap');
                setShowingSummary(true);
              }}
              className="rounded-full border border-[#121212] bg-white px-3 py-1 text-xs font-semibold text-[#121212] hover:bg-[#F5F5F5] cursor-pointer"
            >
              Results
            </button>
          )}
        </div>
      </section>

      {/* Dedicated End-of-Round Summary View */}
      {showingSummary && isRoundComplete ? (
        <section
          aria-label="Round summary"
          className="animate-pop rounded-xl border border-[#DFDFDF] bg-white p-6 text-center space-y-5"
        >
          <div className="flex flex-col items-center gap-1.5">
            <Trophy className="h-8 w-8 text-[#D97706]" />
            <h2 className="font-editorial text-2xl font-bold text-[#121212] sm:text-3xl">
              {correctCount === 5
                ? 'Perfect 5/5!'
                : correctCount >= 3
                ? `Well Played! ${correctCount}/5`
                : `Round Complete: ${correctCount}/5`}
            </h2>
            <p className="text-xl tracking-widest" aria-label={`Score grid: ${emojiSummary}`}>
              {emojiSummary}
            </p>
            <p className="text-xs font-medium text-[#5A5A5A]">
              {correctCount > 0
                ? `You earned ${correctCount} animal ${
                    correctCount === 1 ? 'sticker' : 'stickers'
                  } in your Stickerbook.`
                : 'Answer correctly to unlock animal stickers for your Stickerbook.'}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={handleCopyShare}
              className="sticker-btn inline-flex items-center gap-1.5 rounded-full border border-[#121212] bg-white px-5 py-2.5 text-sm font-semibold text-[#121212] hover:bg-[#F5F5F5] cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-[#4D7C0F]" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" />
                  <span>Share Result</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleReviewAnswers}
              className="sticker-btn inline-flex items-center gap-1.5 rounded-full border border-[#D4D4D4] bg-white px-4 py-2.5 text-sm font-semibold text-[#121212] hover:border-[#121212] cursor-pointer"
            >
              <Eye className="h-4 w-4" />
              <span>Review Answers</span>
            </button>

            <button
              type="button"
              onClick={handleStartBonusRound}
              className="sticker-btn inline-flex items-center gap-1.5 rounded-full bg-[#121212] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#2E2E2E] cursor-pointer"
            >
              <Sparkles className="h-4 w-4 text-[#F9DF6D]" />
              <span>Play Bonus Round</span>
            </button>

            {mode === 'bonus' && (
              <button
                type="button"
                onClick={handleBackToDaily}
                className="sticker-btn inline-flex items-center gap-1.5 rounded-full border border-[#D4D4D4] bg-white px-4 py-2.5 text-sm font-semibold text-[#5A5A5A] hover:border-[#121212] hover:text-[#121212] cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Back to Today&apos;s 5</span>
              </button>
            )}
          </div>
        </section>
      ) : (
        /* Active Question View */
        currentQuestion && (
          <section className="space-y-4">
            <div className="rounded-xl border border-[#DFDFDF] bg-white p-5 text-center sm:p-6">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EFEFE6] px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#5A594E]">
                <span>
                  Question {questionIndex + 1} of {activeRound.questions.length}
                </span>
                <span>·</span>
                <span>{currentQuestion.badge}</span>
              </div>

              <h2 className="font-editorial mt-3 text-xl font-bold leading-snug text-[#121212] sm:text-2xl">
                {viewMode === 'scientist'
                  ? currentQuestion.scientistPrompt
                  : currentQuestion.prompt}
              </h2>
            </div>

            {/* 4-Tile NYT 2x2 Answer Grid */}
            <div className="grid grid-cols-2 gap-2.5">
              {currentQuestion.choices.map((choice) => {
                const isSelected = selectedChoiceId === choice.id;
                const isCorrectChoice = choice.id === currentQuestion.correctId;

                let tileClass =
                  'bg-[#EFEFE6] text-[#121212] hover:bg-[#E4E4DA] border-transparent';
                if (isAnswered) {
                  if (isCorrectChoice) {
                    tileClass =
                      'bg-[#A0C35A] text-[#121212] border-[#121212]/20';
                  } else if (isSelected) {
                    tileClass =
                      'bg-[#F5DADA] text-[#121212] border-[#C62828]';
                  } else {
                    tileClass =
                      'bg-[#F5F5F0] text-[#8C8C84] border-transparent opacity-70';
                  }
                }

                return (
                  <button
                    key={choice.id}
                    type="button"
                    onClick={() => handleSelectChoice(choice.id)}
                    disabled={isAnswered}
                    aria-pressed={isSelected}
                    className={`nyt-tile relative flex min-h-[104px] flex-col items-center justify-center rounded-lg border px-3 py-4 text-center sm:min-h-[116px] ${
                      isAnswered ? 'cursor-default' : 'cursor-pointer'
                    } ${tileClass}`}
                  >
                    {isAnswered && isCorrectChoice && (
                      <span className="absolute top-2 right-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#121212] text-white">
                        <Check className="h-3.5 w-3.5" />
                      </span>
                    )}
                    {isAnswered && isSelected && !isCorrectChoice && (
                      <span className="absolute top-2 right-2 flex h-5 w-5 items-center justify-center rounded-full bg-[#C62828] text-white">
                        <X className="h-3.5 w-3.5" />
                      </span>
                    )}

                    <span
                      className="text-3xl leading-none sm:text-4xl"
                      aria-hidden="true"
                    >
                      {choice.emoji}
                    </span>
                    <span className="mt-2 text-xs font-bold uppercase tracking-wide sm:text-sm">
                      {choice.commonName}
                    </span>
                    {viewMode === 'scientist' && (
                      <span className="mt-0.5 text-[11px] italic opacity-75">
                        {choice.scientist.scientificName}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Instant Explanation + Feedback Loop + Next/Results CTA */}
            {isAnswered && (
              <div className="animate-pop rounded-xl border border-[#DFDFDF] bg-[#FAFAFA] p-4 space-y-3">
                <div className="flex items-start gap-2.5">
                  <span
                    className={`mt-0.5 inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${
                      selectedChoiceId === currentQuestion.correctId
                        ? 'bg-[#A0C35A] text-[#121212]'
                        : 'bg-[#121212] text-white'
                    }`}
                  >
                    {selectedChoiceId === currentQuestion.correctId
                      ? 'Correct'
                      : 'Answer'}
                  </span>
                  <div className="space-y-1 text-left">
                    <p className="text-sm font-semibold text-[#121212]">
                      {currentQuestion.explanation}
                    </p>
                    {viewMode === 'scientist' && (
                      <p className="text-xs leading-relaxed text-[#5A5A5A]">
                        {currentQuestion.scientistNote}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EAEAEA] pt-3">
                  {/* Lightweight Prompt Feedback Loop */}
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-[#666666]">
                    <span>Prompt:</span>
                    <button
                      type="button"
                      onClick={() => {
                        onPlaySound('tap');
                        onRatePrompt(currentQuestion.id, 'up');
                      }}
                      aria-label="Rate prompt helpful"
                      aria-pressed={currentRating?.vote === 'up'}
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 transition cursor-pointer ${
                        currentRating?.vote === 'up'
                          ? 'border-[#121212] bg-[#A0C35A]/45 font-semibold text-[#121212]'
                          : 'border-[#D4D4D4] bg-white hover:border-[#121212]'
                      }`}
                    >
                      <ThumbsUp className="h-3 w-3" />
                      <span>Fun</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onPlaySound('tap');
                        onRatePrompt(currentQuestion.id, 'down');
                      }}
                      aria-label="Flag prompt weak"
                      aria-pressed={currentRating?.vote === 'down'}
                      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 transition cursor-pointer ${
                        currentRating?.vote === 'down'
                          ? 'border-[#121212] bg-[#F5DADA] font-semibold text-[#121212]'
                          : 'border-[#D4D4D4] bg-white hover:border-[#121212]'
                      }`}
                    >
                      <ThumbsDown className="h-3 w-3" />
                      <span>Meh</span>
                    </button>

                    {currentRating?.vote === 'down' && (
                      <div className="flex flex-wrap items-center gap-1">
                        {DOWNVOTE_REASONS.map((reason) => (
                          <button
                            key={reason}
                            type="button"
                            onClick={() => {
                              onPlaySound('tap');
                              onRatePrompt(currentQuestion.id, 'down', reason);
                            }}
                            className={`rounded-full px-2 py-0.5 text-[11px] transition cursor-pointer ${
                              currentRating.reason === reason
                                ? 'bg-[#121212] font-semibold text-white'
                                : 'bg-[#EFEFE6] text-[#5A594E] hover:bg-[#E2E2D6]'
                            }`}
                          >
                            {reason}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={handleNextOrResults}
                    className="sticker-btn inline-flex items-center gap-1.5 rounded-full bg-[#121212] px-5 py-2 text-xs font-semibold text-white hover:bg-[#2E2E2E] sm:text-sm cursor-pointer"
                  >
                    <span>
                      {questionIndex < activeRound.questions.length - 1
                        ? 'Next Question'
                        : 'See Results'}
                    </span>
                    <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}
          </section>
        )
      )}
    </div>
  );
}
