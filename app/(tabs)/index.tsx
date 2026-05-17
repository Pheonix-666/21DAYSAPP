import React, { useEffect } from 'react';
import { StyleSheet, View, Text, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { FontAwesome } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';

import { Colors, Gradients, Typography } from '@/constants/Colors';
import { useAppContext } from '../context/AppContext';
import { PATHS } from '@/constants/Paths';

const { width } = Dimensions.get('window');

export default function DashboardScreen() {
  const router = useRouter();
  const { isFirstLaunch, user, plan, completeMission, isLoading } = useAppContext();

  useEffect(() => {
    if (!isLoading && isFirstLaunch) {
      router.replace('/onboarding');
    }
  }, [isLoading, isFirstLaunch]);

  if (isLoading || isFirstLaunch) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="small" color={Colors.primary} />
      </View>
    );
  }

  const todayPlan = plan.find(p => p.day === user.currentDay);
  const pathDetails = PATHS.find(p => p.id === user.pathId);
  const xpProgress = (user.xp % 100) / 100;

  const handleMissionComplete = (missionId: string, isAlreadyCompleted: boolean) => {
    if (isAlreadyCompleted) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    completeMission(user.currentDay, missionId);
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header Section */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.greeting, { fontFamily: Typography.label }]}>DAY {user.currentDay} / 21</Text>
            <Text style={[styles.title, { fontFamily: Typography.headlineBold }]}>{pathDetails?.name}</Text>
          </View>
          <View style={styles.streakBadge}>
            <FontAwesome name="bolt" size={16} color={Colors.streak} />
            <Text style={[styles.streakText, { fontFamily: Typography.headline }]}>{user.streak}</Text>
          </View>
        </View>

        {/* Level & XP Card - Glassmorphism */}
        <View style={styles.statsCard}>
          <View style={styles.statsHeader}>
            <View style={styles.levelBadge}>
              <Text style={[styles.levelText, { fontFamily: Typography.label }]}>LEVEL {user.level}</Text>
            </View>
            <Text style={[styles.xpText, { fontFamily: Typography.body }]}>
              {user.xp % 100} / 100 <Text style={{ color: Colors.textMuted }}>XP</Text>
            </Text>
          </View>
          <View style={styles.xpBarContainer}>
            <LinearGradient
              colors={Gradients.primary as [string, string]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.xpBarFill, { width: `${xpProgress * 100}%` }]}
            />
          </View>
          {/* Subtle glow at the tip of the bar */}
          <View style={[styles.xpGlow, { left: `${xpProgress * 100}%` }]} />
        </View>

        {/* Today's Theme */}
        {todayPlan && (
          <View style={styles.themeSection}>
            <Text style={[styles.themeTitle, { fontFamily: Typography.headline }]}>{todayPlan.title}</Text>
            <View style={styles.quoteCard}>
              <Text style={[styles.quoteText, { fontFamily: Typography.body }]}>"{todayPlan.quote}"</Text>
            </View>
          </View>
        )}

        {/* Daily Missions */}
        <View style={styles.missionsSection}>
          <Text style={[styles.sectionTitle, { fontFamily: Typography.label }]}>KINETIC MISSIONS</Text>
          
          {todayPlan?.missions.map((mission) => (
            <TouchableOpacity
              key={mission.id}
              activeOpacity={0.8}
              onPress={() => handleMissionComplete(mission.id, mission.completed)}
              style={[
                styles.missionCard,
                mission.completed && styles.missionCardCompleted
              ]}
            >
              <View style={[
                styles.checkbox,
                mission.completed && styles.checkboxCompleted
              ]}>
                {mission.completed && <FontAwesome name="check" size={12} color={Colors.background} />}
              </View>
              
              <View style={styles.missionContent}>
                <Text style={[
                  styles.missionText,
                  { fontFamily: Typography.bodyBold },
                  mission.completed && styles.missionTextCompleted
                ]}>
                  {mission.text}
                </Text>
              </View>
              
              <View style={styles.xpBadge}>
                <Text style={[styles.xpBadgeText, { fontFamily: Typography.label }]}>+{mission.xp}</Text>
              </View>
            </TouchableOpacity>
          ))}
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
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 24,
    paddingTop: 20,
  },
  greeting: {
    color: Colors.primary,
    fontSize: 12,
    letterSpacing: 2,
    marginBottom: 4,
  },
  title: {
    color: Colors.textPrimary,
    fontSize: 32,
    letterSpacing: -1,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 92, 0, 0.1)',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 99,
    gap: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 92, 0, 0.2)',
  },
  streakText: {
    color: Colors.streak,
    fontSize: 20,
  },
  statsCard: {
    marginHorizontal: 24,
    padding: 24,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 32,
    position: 'relative',
  },
  statsHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  levelBadge: {
    backgroundColor: 'rgba(204, 255, 0, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(204, 255, 0, 0.3)',
  },
  levelText: {
    color: Colors.primary,
    fontSize: 12,
  },
  xpText: {
    color: Colors.textPrimary,
    fontSize: 14,
  },
  xpBarContainer: {
    height: 6,
    backgroundColor: Colors.xpBarBg,
    borderRadius: 3,
    overflow: 'hidden',
  },
  xpBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  xpGlow: {
    position: 'absolute',
    bottom: 24,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: Colors.primary,
    opacity: 0.3,
    transform: [{ translateX: -10 }, { translateY: 7 }],
    boxShadow: '0px 0px 15px rgba(204, 255, 0, 0.8)',
  },
  themeSection: {
    paddingHorizontal: 24,
    marginBottom: 32,
  },
  themeTitle: {
    color: Colors.textPrimary,
    fontSize: 22,
    marginBottom: 16,
    letterSpacing: -0.5,
  },
  quoteCard: {
    backgroundColor: 'rgba(0, 240, 255, 0.05)',
    padding: 24,
    borderRadius: 20,
    borderLeftWidth: 2,
    borderLeftColor: Colors.secondary,
  },
  quoteText: {
    color: Colors.textSecondary,
    fontSize: 16,
    lineHeight: 26,
    fontStyle: 'italic',
  },
  missionsSection: {
    paddingHorizontal: 24,
  },
  sectionTitle: {
    color: Colors.textMuted,
    fontSize: 12,
    letterSpacing: 2,
    marginBottom: 20,
  },
  missionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    padding: 20,
    borderRadius: 20,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  missionCardCompleted: {
    backgroundColor: 'rgba(204, 255, 0, 0.03)',
    borderColor: 'rgba(204, 255, 0, 0.2)',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.2)',
    marginRight: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxCompleted: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  missionContent: {
    flex: 1,
  },
  missionText: {
    color: Colors.textPrimary,
    fontSize: 16,
  },
  missionTextCompleted: {
    color: Colors.textMuted,
    textDecorationLine: 'line-through',
  },
  xpBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  xpBadgeText: {
    color: Colors.secondary,
    fontSize: 12,
  },
});
