import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Gradients, Typography } from '../../constants/Colors';
import { PATHS, DIFFICULTIES, GOALS } from '../../constants/Paths';
import { useAppContext } from '../context/AppContext';
import { generatePlan } from '../../services/claude';
import * as Haptics from 'expo-haptics';

const { width } = Dimensions.get('window');

export default function OnboardingScreen() {
  const router = useRouter();
  const { completeOnboarding } = useAppContext();
  
  const [step, setStep] = useState(1);
  const [selectedPath, setSelectedPath] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState('');
  const [selectedGoals, setSelectedGoals] = useState<string[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const handleNext = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (step < 3) {
      setStep(step + 1);
    } else {
      finishOnboarding();
    }
  };

  const finishOnboarding = async () => {
    setIsGenerating(true);
    try {
      const plan = await generatePlan(selectedPath, selectedDifficulty, selectedGoals);
      await completeOnboarding(
        {
          pathId: selectedPath,
          difficulty: selectedDifficulty,
          goals: selectedGoals,
        },
        plan
      );
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      router.replace('/(tabs)');
    } catch (error) {
      console.error(error);
      setIsGenerating(false);
      alert('Failed to generate plan. Please try again.');
    }
  };

  const toggleGoal = (goalId: string) => {
    Haptics.selectionAsync();
    if (selectedGoals.includes(goalId)) {
      setSelectedGoals(selectedGoals.filter(g => g !== goalId));
    } else {
      if (selectedGoals.length < 3) {
        setSelectedGoals([...selectedGoals, goalId]);
      }
    }
  };

  if (isGenerating) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={[styles.generatingText, { fontFamily: Typography.headline }]}>Generating your Kinetic Plan...</Text>
        <Text style={[styles.generatingSubtext, { fontFamily: Typography.body }]}>Building your 21-day trajectory</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.stepText, { fontFamily: Typography.label }]}>PHASE {step} / 3</Text>
        <View style={styles.progressBar}>
          <View style={[styles.progressFill, { width: `${(step / 3) * 100}%` }]} />
        </View>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {step === 1 && (
          <View>
            <Text style={[styles.title, { fontFamily: Typography.headlineBold }]}>Choose Your Path</Text>
            <Text style={[styles.subtitle, { fontFamily: Typography.body }]}>What area of your life needs kinetic energy?</Text>
            
            {PATHS.map((path) => (
              <TouchableOpacity
                key={path.id}
                onPress={() => {
                  Haptics.selectionAsync();
                  setSelectedPath(path.id);
                }}
                style={styles.cardContainer}
              >
                <View style={[
                  styles.card, 
                  selectedPath === path.id && { borderColor: Colors.primary, backgroundColor: 'rgba(204, 255, 0, 0.1)' }
                ]}>
                  <Text style={styles.icon}>{path.icon}</Text>
                  <View style={styles.cardContent}>
                    <Text style={[styles.cardTitle, { fontFamily: Typography.headline }]}>{path.name}</Text>
                    <Text style={[styles.cardDesc, { fontFamily: Typography.body }]}>{path.description}</Text>
                  </View>
                  {selectedPath === path.id && <View style={styles.radioActive} />}
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {step === 2 && (
          <View>
            <Text style={[styles.title, { fontFamily: Typography.headlineBold }]}>Set Intensity</Text>
            <Text style={[styles.subtitle, { fontFamily: Typography.body }]}>How hard do you want to level up?</Text>
            
            {DIFFICULTIES.map((diff) => (
              <TouchableOpacity
                key={diff.id}
                onPress={() => {
                  Haptics.selectionAsync();
                  setSelectedDifficulty(diff.id);
                }}
                style={styles.cardContainer}
              >
                <View style={[
                  styles.card, 
                  selectedDifficulty === diff.id && { borderColor: Colors.secondary, backgroundColor: 'rgba(0, 240, 255, 0.1)' }
                ]}>
                  <Text style={styles.icon}>{diff.icon}</Text>
                  <View style={styles.cardContent}>
                    <Text style={[styles.cardTitle, { fontFamily: Typography.headline }]}>{diff.name}</Text>
                    <Text style={[styles.cardDesc, { fontFamily: Typography.body }]}>{diff.description}</Text>
                  </View>
                  {selectedDifficulty === diff.id && <View style={[styles.radioActive, { backgroundColor: Colors.secondary }]} />}
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {step === 3 && (
          <View>
            <Text style={[styles.title, { fontFamily: Typography.headlineBold }]}>Define Goals</Text>
            <Text style={[styles.subtitle, { fontFamily: Typography.body }]}>Select up to 3 markers of success.</Text>
            
            <View style={styles.grid}>
              {GOALS.map((goal) => {
                const isSelected = selectedGoals.includes(goal.id);
                return (
                  <TouchableOpacity
                    key={goal.id}
                    onPress={() => toggleGoal(goal.id)}
                    style={[styles.goalPill, isSelected && styles.goalPillSelected]}
                  >
                    <Text style={styles.goalIcon}>{goal.icon}</Text>
                    <Text style={[styles.goalText, isSelected && styles.goalTextSelected, { fontFamily: Typography.label }]}>
                      {goal.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
        )}
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity 
          style={[
            styles.button, 
            (!selectedPath && step === 1) || 
            (!selectedDifficulty && step === 2) || 
            (selectedGoals.length === 0 && step === 3) ? styles.buttonDisabled : null
          ]}
          disabled={
            (!selectedPath && step === 1) || 
            (!selectedDifficulty && step === 2) || 
            (selectedGoals.length === 0 && step === 3)
          }
          onPress={handleNext}
        >
          <LinearGradient
            colors={Gradients.primary as [string, string]}
            style={styles.buttonGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
          >
            <Text style={[styles.buttonText, { fontFamily: Typography.headline }]}>
              {step === 3 ? 'INITIATE TRANSFORMATION' : 'CONTINUE'}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
    paddingTop: 60,
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  header: {
    paddingHorizontal: 24,
    marginBottom: 40,
  },
  stepText: {
    color: Colors.primary,
    fontSize: 12,
    letterSpacing: 2,
    marginBottom: 12,
  },
  progressBar: {
    height: 2,
    backgroundColor: Colors.surfaceLight,
    borderRadius: 1,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: Colors.primary,
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
  },
  title: {
    color: Colors.textPrimary,
    fontSize: 36,
    marginBottom: 8,
    letterSpacing: -1,
  },
  subtitle: {
    color: Colors.textSecondary,
    fontSize: 16,
    marginBottom: 40,
    lineHeight: 24,
  },
  cardContainer: {
    marginBottom: 12,
  },
  card: {
    flexDirection: 'row',
    padding: 24,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
    backgroundColor: Colors.surface,
  },
  radioActive: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: Colors.primary,
    boxShadow: '0px 0px 10px rgba(204, 255, 0, 0.8)',
  },
  icon: {
    fontSize: 32,
    marginRight: 20,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    color: Colors.textPrimary,
    fontSize: 18,
    marginBottom: 4,
  },
  cardDesc: {
    color: Colors.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  goalPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 99,
  },
  goalPillSelected: {
    backgroundColor: 'rgba(204, 255, 0, 0.1)',
    borderColor: Colors.primary,
  },
  goalIcon: {
    marginRight: 10,
    fontSize: 16,
  },
  goalText: {
    color: Colors.textSecondary,
    fontSize: 14,
    textTransform: 'uppercase',
  },
  goalTextSelected: {
    color: Colors.primary,
  },
  footer: {
    padding: 24,
    paddingBottom: 50,
  },
  button: {
    borderRadius: 99,
    overflow: 'hidden',
  },
  buttonDisabled: {
    opacity: 0.3,
  },
  buttonGradient: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  buttonText: {
    color: '#000',
    fontSize: 16,
    letterSpacing: 1,
  },
  generatingText: {
    color: Colors.textPrimary,
    fontSize: 20,
    marginTop: 24,
    textAlign: 'center',
  },
  generatingSubtext: {
    color: Colors.textSecondary,
    fontSize: 14,
    marginTop: 8,
  },
});
