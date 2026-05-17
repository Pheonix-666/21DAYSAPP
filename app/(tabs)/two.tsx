import React from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity, Alert, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { FontAwesome } from '@expo/vector-icons';
import { Colors, Gradients, Typography } from '@/constants/Colors';
import { useAppContext } from '../context/AppContext';
import { useRouter } from 'expo-router';

const { width } = Dimensions.get('window');

export default function ProgressScreen() {
  const { user, plan, resetProgress } = useAppContext();
  const router = useRouter();

  // Create a 21-day grid
  const days = Array.from({ length: 21 }, (_, i) => i + 1);

  const getDayStatus = (day: number) => {
    if (day > user.currentDay) return 'future';
    const dayPlan = plan.find(p => p.day === day);
    if (!dayPlan) return 'missed';
    const completedCount = dayPlan.missions.filter(m => m.completed).length;
    const totalCount = dayPlan.missions.length;
    if (completedCount === totalCount) return 'perfect';
    if (completedCount > 0) return 'partial';
    return 'missed';
  };

  const handleReset = () => {
    Alert.alert(
      "Reset Trajectory?",
      "All kinetic progress will be purged. Are you sure?",
      [
        { text: "ABORT", style: "cancel" },
        { 
          text: "CONFIRM RESET", 
          style: "destructive",
          onPress: async () => {
            await resetProgress();
            router.replace('/onboarding');
          }
        }
      ]
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Text style={[styles.title, { fontFamily: Typography.headlineBold }]}>Kinetic Stats</Text>
          <Text style={[styles.subtitle, { fontFamily: Typography.body }]}>Your 21-day transformation trajectory.</Text>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={[styles.statValue, { fontFamily: Typography.headlineBold }]}>{user.currentDay}</Text>
            <Text style={[styles.statLabel, { fontFamily: Typography.label }]}>CURRENT DAY</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={[styles.statValue, { fontFamily: Typography.headlineBold, color: Colors.streak }]}>{user.streak}</Text>
            <Text style={[styles.statLabel, { fontFamily: Typography.label }]}>STREAK</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={[styles.statValue, { fontFamily: Typography.headlineBold, color: Colors.secondary }]}>{user.level}</Text>
            <Text style={[styles.statLabel, { fontFamily: Typography.label }]}>LEVEL</Text>
          </View>
        </View>

        {/* 21 Day Heatmap */}
        <View style={styles.heatmapSection}>
          <Text style={[styles.sectionTitle, { fontFamily: Typography.label }]}>21-DAY TRAJECTORY</Text>
          <View style={styles.grid}>
            {days.map((day) => {
              const status = getDayStatus(day);
              let bgColor = Colors.surface;
              let borderColor = Colors.border;
              let textColor = Colors.textMuted;

              if (status === 'perfect') {
                bgColor = 'rgba(204, 255, 0, 0.2)';
                borderColor = Colors.primary;
                textColor = Colors.primary;
              } else if (status === 'partial') {
                bgColor = 'rgba(0, 240, 255, 0.1)';
                borderColor = Colors.secondary;
                textColor = Colors.secondary;
              } else if (status === 'missed' && day < user.currentDay) {
                bgColor = 'rgba(255, 180, 171, 0.1)';
                borderColor = '#FFB4AB';
                textColor = '#FFB4AB';
              }

              return (
                <View 
                  key={day} 
                  style={[
                    styles.gridItem, 
                    { backgroundColor: bgColor, borderColor },
                    day === user.currentDay && styles.currentDayItem
                  ]}
                >
                  <Text style={[styles.gridText, { color: textColor, fontFamily: Typography.label }]}>{day}</Text>
                  {day === user.currentDay && <View style={styles.currentIndicator} />}
                </View>
              );
            })}
          </View>
        </View>

        {/* Badges Section */}
        <View style={styles.badgesSection}>
          <Text style={[styles.sectionTitle, { fontFamily: Typography.label }]}>ACHIEVEMENTS</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.badgeContainer}>
            <View style={styles.badgeWrapper}>
              <LinearGradient colors={Gradients.primary as [string, string]} style={styles.badge}>
                <FontAwesome name="bolt" size={24} color="#000" />
              </LinearGradient>
              <Text style={[styles.badgeLabel, { fontFamily: Typography.label }]}>INITIATED</Text>
            </View>
            <View style={styles.badgeWrapper}>
              <View style={[styles.badge, styles.badgeLocked]}>
                <FontAwesome name="lock" size={24} color="rgba(255,255,255,0.2)" />
              </View>
              <Text style={[styles.badgeLabel, { fontFamily: Typography.label, opacity: 0.3 }]}>ELITE</Text>
            </View>
            <View style={styles.badgeWrapper}>
              <View style={[styles.badge, styles.badgeLocked]}>
                <FontAwesome name="lock" size={24} color="rgba(255,255,255,0.2)" />
              </View>
              <Text style={[styles.badgeLabel, { fontFamily: Typography.label, opacity: 0.3 }]}>STREAK+5</Text>
            </View>
          </ScrollView>
        </View>

        {/* Actions */}
        <View style={styles.actionsSection}>
          <TouchableOpacity style={styles.dangerButton} onPress={handleReset}>
            <Text style={[styles.dangerButtonText, { fontFamily: Typography.label }]}>PURGE ALL PROGRESS</Text>
          </TouchableOpacity>
        </View>
        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  header: {
    padding: 24,
    paddingTop: 20,
  },
  title: {
    color: Colors.textPrimary,
    fontSize: 32,
    letterSpacing: -1,
  },
  subtitle: {
    color: Colors.textSecondary,
    fontSize: 16,
    marginTop: 8,
    lineHeight: 22,
  },
  statsRow: {
    flexDirection: 'row',
    paddingHorizontal: 24,
    gap: 12,
    marginBottom: 40,
  },
  statBox: {
    flex: 1,
    backgroundColor: Colors.surface,
    padding: 20,
    borderRadius: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statValue: {
    color: Colors.textPrimary,
    fontSize: 28,
    marginBottom: 4,
  },
  statLabel: {
    color: Colors.textMuted,
    fontSize: 10,
    letterSpacing: 1,
  },
  heatmapSection: {
    paddingHorizontal: 24,
    marginBottom: 40,
  },
  sectionTitle: {
    color: Colors.textMuted,
    fontSize: 12,
    letterSpacing: 2,
    marginBottom: 20,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  gridItem: {
    width: (width - 48 - 60) / 7,
    aspectRatio: 1,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    backgroundColor: Colors.surface,
  },
  currentDayItem: {
    borderColor: Colors.primary,
    backgroundColor: 'rgba(204, 255, 0, 0.05)',
  },
  currentIndicator: {
    position: 'absolute',
    bottom: 4,
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.primary,
  },
  gridText: {
    fontSize: 14,
  },
  badgesSection: {
    marginBottom: 40,
  },
  badgeContainer: {
    paddingHorizontal: 24,
    gap: 20,
  },
  badgeWrapper: {
    alignItems: 'center',
    gap: 10,
  },
  badge: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: 'center',
    alignItems: 'center',
  },
  badgeLocked: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  badgeLabel: {
    color: Colors.textPrimary,
    fontSize: 10,
    letterSpacing: 1,
  },
  actionsSection: {
    paddingHorizontal: 24,
  },
  dangerButton: {
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 180, 171, 0.2)',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 180, 171, 0.05)',
  },
  dangerButtonText: {
    color: '#FFB4AB',
    fontSize: 12,
    letterSpacing: 1,
  },
});
