import { useState } from 'react';

interface QuizOption {
  text: string;
  correct: boolean;
}

interface QuizQuestion {
  question: string;
  options: QuizOption[];
  explanation: string;
}

interface QuizProps {
  questions: QuizQuestion[];
  title?: string;
}

export default function Quiz({ questions, title = 'Quick Knowledge Check' }: QuizProps) {
  const [selected, setSelected] = useState<Record<number, number | null>>({});
  const [submitted, setSubmitted] = useState<Record<number, boolean>>({});

  const select = (qIndex: number, oIndex: number) => {
    if (submitted[qIndex]) return;
    setSelected((prev) => ({ ...prev, [qIndex]: oIndex }));
  };

  const submit = (qIndex: number) => {
    if (selected[qIndex] === undefined || selected[qIndex] === null) return;
    setSubmitted((prev) => ({ ...prev, [qIndex]: true }));
  };

  return (
    <div>
      <h2>{title}</h2>
      {questions.map((q, qIndex) => {
        const isSubmitted = submitted[qIndex];
        const chosen = selected[qIndex];
        const isCorrect = isSubmitted && chosen !== null && chosen !== undefined && q.options[chosen].correct;

        return (
          <div class="widget" key={qIndex}>
            <div class="widget-title">Question {qIndex + 1}</div>
            <p>{q.question}</p>
            <div class="quiz-options">
              {q.options.map((opt, oIndex) => {
                let cls = 'quiz-option';
                if (isSubmitted) {
                  if (opt.correct) cls += ' correct';
                  else if (oIndex === chosen) cls += ' incorrect';
                } else if (oIndex === chosen) cls += ' selected';
                return (
                  <button
                    type="button"
                    className={cls}
                    disabled={isSubmitted}
                    onClick={() => select(qIndex, oIndex)}
                    key={oIndex}
                  >
                    {opt.text}
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              class="quiz-btn"
              disabled={chosen === null || chosen === undefined || isSubmitted}
              onClick={() => submit(qIndex)}
            >
              Submit Answer
            </button>
            <div class={`quiz-feedback ${isSubmitted ? (isCorrect ? 'success' : 'error') : ''}`}>
              {isSubmitted ? (isCorrect ? 'Correct! ' : 'Incorrect. ') + q.explanation : ''}
            </div>
          </div>
        );
      })}
    </div>
  );
}