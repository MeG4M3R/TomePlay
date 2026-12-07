import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { topics, type Question } from "../../constants/questions";
import type { AppTheme } from "../../constants/theme";
import { useApp } from "../../context/AppContext";

type Round = {
  topic: string;
  questions: Question[];
};

const TOTAL_ROUNDS = 3;
const TOTAL_QUESTIONS = 6;
const POINTS_PER_ANSWER = 350;
const createRounds = (difficulty: string) => {
  const availableTopics = [...topics];
  const rounds: Round[] = [];

  for (let i = 0; i < TOTAL_ROUNDS; i++) {
    // Randomly choose a topic and remove it
    const topicIndex = Math.floor(Math.random() * availableTopics.length);
    const topic = availableTopics[topicIndex];
    availableTopics.splice(topicIndex, 1);
    // Choose the appropriate difficulty
    let availableQuestions = [...topic.questions];

    if (difficulty === "easy") {
      availableQuestions = topic.questions.slice(0, 4);
    } else if (difficulty === "medium") {
      availableQuestions = topic.questions.slice(1, 6);
    } else if (difficulty === "hard") {
      availableQuestions = topic.questions.slice(3, 7);
    }

    const selectedQuestions: Question[] = [];
    // Randomly select two different questions.
    for (let j = 0; j < 2; j++) {
      const questionIndex = Math.floor(
        Math.random() * availableQuestions.length,
      );

      selectedQuestions.push(availableQuestions[questionIndex]);
      availableQuestions.splice(questionIndex, 1);
    }

    rounds.push({
      topic: topic.name,
      questions: selectedQuestions,
    });
  }

  return rounds;
};

const Quiz = () => {
  const insets = useSafeAreaInsets();
  const { difficulty } = useLocalSearchParams<{
    difficulty?: string;
  }>();
  const { gameStats, recordGame, theme, darkMode } = useApp();
  const styles = createStyles(theme);
  const bestScore =
    gameStats.find((game) => game.id === "quiz")?.stats.bestScore ?? 0;
  const level = difficulty || "medium";
  const [rounds] = useState<Round[]>(() => createRounds(level));
  const [roundIndex, setRoundIndex] = useState(0);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [showTopic, setShowTopic] = useState(true);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [correct, setCorrect] = useState(0);
  const startTime = useRef(0);

  useEffect(() => {
    startTime.current = Date.now();
  }, []);
  const currentRound = rounds[roundIndex];
  const currentQuestion = currentRound.questions[questionIndex];
  const questionNumber = roundIndex * 2 + questionIndex + 1;
  const progress =
    ((questionNumber - 1 + (submitted ? 1 : 0)) / TOTAL_QUESTIONS) * 100;
  const selectAnswer = (answer: string) => {
    if (!submitted) {
      setSelectedAnswer(answer);
    }
  };
  const submitAnswer = () => {
    if (selectedAnswer === null || submitted) {
      return;
    }

    if (selectedAnswer === currentQuestion.answer) {
      setCorrect((current) => current + 1);
    }
    setSubmitted(true);
  };

  const nextQuestion = () => {
    if (!submitted) return;

    // Move to the second question
    if (questionIndex === 0) {
      setQuestionIndex(1);
    }
    // Move to next topic
    else if (roundIndex < TOTAL_ROUNDS - 1) {
      setRoundIndex((current) => current + 1);
      setQuestionIndex(0);
      setShowTopic(true);
    }

    // User answered all the questions
    else {
      finishGame();
      return;
    }

    setSelectedAnswer(null);
    setSubmitted(false);
  };

  const finishGame = () => {
    const score = correct * POINTS_PER_ANSWER;
    const won = correct >= 4;
    const duration = Math.max(
      1,
      Math.ceil((Date.now() - startTime.current) / 60000),
    );

    recordGame(score, won ? "win" : "loss", duration, "quiz", level, "bot");

    router.replace({
      pathname: "/game/game-over",
      params: {
        id: "quiz",
        outcome: won ? "win" : "loss",
        score: String(score),
        duration: String(duration),
        highScore: String(score > bestScore),
        difficulty: level,
        mode: "bot",
        correct: String(correct),
        total: String(TOTAL_QUESTIONS),
      },
    });
  };

  return (
    <View
      style={[
        styles.screen,
        {
          paddingTop: insets.top,
          paddingBottom: insets.bottom,
        },
      ]}
    >
      <StatusBar barStyle={darkMode ? "light-content" : "dark-content"} />

      <ScrollView contentContainerStyle={styles.content}>
        <Pressable onPress={() => router.back()}>
          <Text style={styles.back}>‹ Back</Text>
        </Pressable>
        <Text style={styles.title}>Quiz</Text>
        <Text style={styles.subtitle}>Difficulty: {level}</Text>

        <View style={styles.row}>
          <Text style={styles.label}>
            Topic {roundIndex + 1} of {TOTAL_ROUNDS}
          </Text>

          <Text style={styles.score}>
            Score: {correct}/{TOTAL_QUESTIONS}
          </Text>
        </View>

        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${progress}%` }]} />
        </View>

        {showTopic ? (
          <View style={styles.topicIntro}>
            <Text style={styles.topicNumber}>Topic {roundIndex + 1}!</Text>
            <Text style={styles.topicTitle}>{currentRound.topic}!</Text>
            <Text style={styles.hint}>2 questions</Text>

            <Pressable
              style={styles.button}
              onPress={() => setShowTopic(false)}
            >
              <Text style={styles.buttonText}>Start topic</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.questionContainer}>
            <Text style={styles.topic}>{currentRound.topic}</Text>
            <Text style={styles.questionNumber}>
              Question {questionNumber} of {TOTAL_QUESTIONS}
            </Text>
            <Text style={styles.question}>{currentQuestion.prompt}</Text>

            {currentQuestion.choices.map((choice) => {
              const isSelected = selectedAnswer === choice;

              const isCorrect = submitted && choice === currentQuestion.answer;

              const isIncorrect =
                submitted && isSelected && choice !== currentQuestion.answer;

              return (
                <Pressable
                  key={choice}
                  disabled={submitted}
                  onPress={() => selectAnswer(choice)}
                  style={[
                    styles.answer,
                    isSelected && styles.selectedAnswer,
                    isCorrect && styles.correctAnswer,
                    isIncorrect && styles.incorrectAnswer,
                  ]}
                >
                  <Text style={styles.answerText}>
                    {choice}
                    {isCorrect ? " ✔️" : ""}
                    {isIncorrect ? " ✖️" : ""}
                  </Text>
                </Pressable>
              );
            })}

            {submitted && (
              <Text
                style={[
                  styles.feedback,
                  {
                    color:
                      selectedAnswer === currentQuestion.answer
                        ? theme.green
                        : theme.danger,
                  },
                ]}
              >
                {selectedAnswer === currentQuestion.answer
                  ? "Correct!"
                  : "Incorrect!"}
              </Text>
            )}

            {!submitted ? (
              <Pressable
                disabled={selectedAnswer === null}
                onPress={submitAnswer}
                style={[
                  styles.button,
                  selectedAnswer === null && styles.disabledButton,
                ]}
              >
                <Text style={styles.buttonText}>Submit answer</Text>
              </Pressable>
            ) : (
              <Pressable style={styles.button} onPress={nextQuestion}>
                <Text style={styles.buttonText}>
                  {questionNumber === TOTAL_QUESTIONS
                    ? "See results"
                    : questionIndex === 1
                      ? "Next topic"
                      : "Next question"}
                </Text>
              </Pressable>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

export default Quiz;

const createStyles = (theme: AppTheme) =>
  StyleSheet.create({
    screen: {
      flex: 1,
      backgroundColor: theme.background,
    },
    content: {
      padding: 20,
      gap: 14,
    },
    back: {
      color: theme.accent,
      fontSize: 18,
    },
    title: {
      fontSize: 28,
      fontWeight: "bold",
      color: theme.text,
    },
    topicIntro: {
      paddingVertical: 70,
      gap: 20,
    },
    topicNumber: {
      fontSize: 26,
      color: theme.muted,
      textAlign: "center",
      fontWeight: "bold",
    },
    topicTitle: {
      fontSize: 36,
      color: theme.accent,
      textAlign: "center",
      fontWeight: "bold",
    },
    questionContainer: {
      gap: 16,
    },
    subtitle: {
      fontSize: 15,
      color: theme.muted,
      textTransform: "capitalize",
    },
    row: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    label: {
      fontSize: 14,
      color: theme.text,
    },
    score: {
      color: theme.accent,
      fontSize: 15,
      fontWeight: "bold",
    },
    progressBar: {
      height: 8,
      backgroundColor: theme.border,
      borderRadius: 4,
      overflow: "hidden",
    },
    progressFill: {
      height: "100%",
      backgroundColor: theme.accent,
    },
    topic: {
      color: theme.accent,
      fontSize: 25,
      fontWeight: "bold",
      textAlign: "center",
      marginTop: 12,
    },
    hint: {
      color: theme.muted,
      textAlign: "center",
      fontSize: 13,
    },
    questionCard: {
      flex: 1,
      minWidth: 0,
      padding: 10,
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 8,
      gap: 10,
    },
    question: {
      color: theme.text,
      fontSize: 24,
      fontWeight: "bold",
      marginVertical: 16,
    },
    questionNumber: {
      color: theme.muted,
      fontSize: 14,
      textAlign: "center",
    },
    answer: {
      minHeight: 60,
      justifyContent: "center",
      borderWidth: 1,
      borderColor: theme.border,
      borderRadius: 6,
      padding: 16,
      backgroundColor: theme.surface,
    },
    answerText: {
      color: theme.text,
      fontSize: 18,
      textAlign: "center",
    },
    selectedAnswer: {
      backgroundColor: theme.accentSoft,
      borderColor: theme.accent,
    },
    correctAnswer: {
      backgroundColor: theme.accentSoft,
      borderColor: theme.accent,
    },
    incorrectAnswer: {
      backgroundColor: theme.dangerSoft,
      borderColor: theme.danger,
    },
    feedback: {
      fontSize: 14,
      fontWeight: "bold",
      textAlign: "center",
    },
    button: {
      backgroundColor: theme.accent,
      padding: 18,
      borderRadius: 8,
      marginTop: 10,
    },
    disabledButton: {
      opacity: 0.4,
    },
    buttonText: {
      color: "#FFFFFF",
      fontSize: 18,
      fontWeight: "bold",
      textAlign: "center",
    },
    personalBest: {
      flexDirection: "row",
      justifyContent: "space-between",
      borderTopWidth: 1,
      borderColor: theme.border,
      paddingTop: 16,
      marginTop: 12,
    },
  });
