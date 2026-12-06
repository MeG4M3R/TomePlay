import { useState } from "react";
import { Pressable, Text, View } from "react-native";
import { router } from "expo-router";
import { useApp } from "@/context/AppContext";
import { ActionButton, Eyebrow, Page, Surface, TopBar } from "@/components/ui";

const questions = [
  { prompt: "Which planet has the most moons?", choices: ["Mars", "Saturn", "Venus", "Mercury"], answer: 1 },
  { prompt: "What is the only mammal that can truly fly?", choices: ["Flying squirrel", "Sugar glider", "Bat", "Colugo"], answer: 2 },
  { prompt: "How many sides does a dodecagon have?", choices: ["10", "11", "12", "14"], answer: 2 },
  { prompt: "Which ocean is the largest?", choices: ["Atlantic", "Indian", "Arctic", "Pacific"], answer: 3 },
  { prompt: "What is the chemical symbol for gold?", choices: ["Ag", "Au", "Gd", "Go"], answer: 1 },
];

export default function QuizScreen() {
  const { theme, stats, recordGame } = useApp();
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);
  const question = questions[questionIndex];
  const currentScore = correct * 350;

  const nextQuestion = () => {
    const nextCorrect = correct + (selected === question.answer ? 1 : 0);
    if (questionIndex === questions.length - 1) {
      const score = nextCorrect * 350;
      const won = nextCorrect >= 3;
      recordGame(score, won, 3);
      router.replace({
        pathname: "/game/game-over",
        params: {
          id: "quiz",
          outcome: won ? "win" : "loss",
          score: String(score),
          duration: "3",
          highScore: String(score > stats.bestScore),
        },
      });
      return;
    }
    setCorrect(nextCorrect);
    setQuestionIndex((index) => index + 1);
    setSelected(null);
  };

  return (
    <Page scroll>
      <TopBar title="Quick Quiz" eyebrow="A little trivia break" back />
      <View style={{ paddingHorizontal: 20, paddingBottom: 26, gap: 18 }}>
        <View style={{ flexDirection: "row", gap: 6 }}>
          {questions.map((item, index) => (
            <View
              key={item.prompt}
              style={{
                height: 5,
                flex: 1,
                borderRadius: 5,
                backgroundColor: index <= questionIndex ? theme.accent : theme.surfaceRaised,
              }}
            />
          ))}
        </View>
        <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
          <Eyebrow>Question {questionIndex + 1} of {questions.length}</Eyebrow>
          <Text style={{ color: theme.muted, fontSize: 12, fontWeight: "700" }}>✦ {currentScore} pts</Text>
        </View>
        <Surface style={{ minHeight: 145, justifyContent: "center", gap: 9 }}>
          <Text style={{ fontSize: 27 }}>💡</Text>
          <Text style={{ color: theme.text, fontSize: 22, lineHeight: 29, fontWeight: "900" }}>{question.prompt}</Text>
        </Surface>
        <View style={{ gap: 10 }}>
          {question.choices.map((choice, index) => {
            const isSelected = selected === index;
            const isCorrect = selected !== null && index === question.answer;
            return (
              <Pressable
                accessibilityRole="button"
                key={choice}
                onPress={() => selected === null && setSelected(index)}
                style={{
                  minHeight: 58,
                  paddingHorizontal: 15,
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 12,
                  borderRadius: 16,
                  backgroundColor: isCorrect ? theme.green + "20" : isSelected ? theme.accentSoft : theme.surface,
                  borderWidth: 1,
                  borderColor: isCorrect ? theme.green : isSelected ? theme.accent : theme.border,
                }}
              >
                <View style={{ width: 30, height: 30, borderRadius: 10, alignItems: "center", justifyContent: "center", backgroundColor: theme.surfaceRaised }}>
                  <Text style={{ color: theme.muted, fontSize: 12, fontWeight: "900" }}>{String.fromCharCode(65 + index)}</Text>
                </View>
                <Text style={{ flex: 1, color: theme.text, fontSize: 14, fontWeight: "700" }}>{choice}</Text>
                {isCorrect ? <Text style={{ color: theme.green, fontWeight: "900" }}>✓</Text> : null}
                {isSelected && !isCorrect ? <Text style={{ color: theme.accent, fontWeight: "900" }}>×</Text> : null}
              </Pressable>
            );
          })}
        </View>
        {selected !== null ? (
          <Surface style={{ gap: 9 }}>
            <Eyebrow>{selected === question.answer ? "That's right!" : "Not quite"}</Eyebrow>
            <Text style={{ color: theme.muted, fontSize: 13, lineHeight: 20 }}>
              {selected === question.answer
                ? "Nice one. Keep that streak alive."
                : `The answer was ${question.choices[question.answer]}. There's always the next one.`}
            </Text>
          </Surface>
        ) : null}
        <ActionButton
          title={questionIndex === questions.length - 1 ? "See my score  →" : "Next question  →"}
          onPress={selected === null ? undefined : nextQuestion}
          style={{ opacity: selected === null ? 0.45 : 1 }}
        />
      </View>
    </Page>
  );
}