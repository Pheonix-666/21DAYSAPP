import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface UserProfile {
  name: string;
  pathId: string;
  difficulty: string;
  goals: string[];
  startDate: string | null;
  currentDay: number;
  xp: number;
  level: number;
  streak: number;
  longestStreak: number;
}

export interface Mission {
  id: string;
  text: string;
  xp: number;
  completed: boolean;
}

export interface DailyPlan {
  day: number;
  title: string;
  quote: string;
  missions: Mission[];
}

export interface AppState {
  isFirstLaunch: boolean;
  user: UserProfile;
  plan: DailyPlan[];
  completionLog: Record<string, { missionsCompleted: number; totalMissions: number; xpEarned: number }>;
}

interface AppContextType extends AppState {
  completeOnboarding: (user: Partial<UserProfile>, generatedPlan: DailyPlan[]) => Promise<void>;
  completeMission: (day: number, missionId: string) => Promise<void>;
  resetProgress: () => Promise<void>;
  isLoading: boolean;
}

const defaultUser: UserProfile = {
  name: '',
  pathId: '',
  difficulty: '',
  goals: [],
  startDate: null,
  currentDay: 1,
  xp: 0,
  level: 1,
  streak: 0,
  longestStreak: 0,
};

const initialState: AppState = {
  isFirstLaunch: true,
  user: defaultUser,
  plan: [],
  completionLog: {},
};

const AppContext = createContext<AppContextType | undefined>(undefined);

const STORAGE_KEY = '@21days_app_state';

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<AppState>(initialState);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadState();
  }, []);

  const loadState = async () => {
    try {
      const storedState = await AsyncStorage.getItem(STORAGE_KEY);
      if (storedState) {
        setState(JSON.parse(storedState));
      }
    } catch (e) {
      console.error('Failed to load state', e);
    } finally {
      setIsLoading(false);
    }
  };

  const saveState = async (newState: AppState) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newState));
      setState(newState);
    } catch (e) {
      console.error('Failed to save state', e);
    }
  };

  const completeOnboarding = async (userData: Partial<UserProfile>, generatedPlan: DailyPlan[]) => {
    const newState: AppState = {
      ...state,
      isFirstLaunch: false,
      user: {
        ...state.user,
        ...userData,
        startDate: new Date().toISOString(),
        currentDay: 1,
      },
      plan: generatedPlan,
    };
    await saveState(newState);
  };

  const completeMission = async (day: number, missionId: string) => {
    const newPlan = [...state.plan];
    const dayPlan = newPlan.find(p => p.day === day);
    
    if (!dayPlan) return;
    
    const mission = dayPlan.missions.find(m => m.id === missionId);
    if (!mission || mission.completed) return;
    
    mission.completed = true;
    
    // Calculate XP
    let newXp = state.user.xp + mission.xp;
    let newLevel = state.user.level;
    
    // Simple leveling logic: 100 XP per level
    if (newXp >= newLevel * 100) {
      newLevel += 1;
      // You can add level up animation/logic here
    }
    
    // Check if day is fully completed to update streak
    const allCompleted = dayPlan.missions.every(m => m.completed);
    let newStreak = state.user.streak;
    let newLongestStreak = state.user.longestStreak;
    
    if (allCompleted) {
       newStreak += 1;
       newLongestStreak = Math.max(newStreak, newLongestStreak);
    }

    const newState: AppState = {
      ...state,
      user: {
        ...state.user,
        xp: newXp,
        level: newLevel,
        streak: newStreak,
        longestStreak: newLongestStreak,
      },
      plan: newPlan,
    };
    
    // Update completion log
    const dateStr = new Date().toISOString().split('T')[0];
    newState.completionLog[dateStr] = {
      missionsCompleted: dayPlan.missions.filter(m => m.completed).length,
      totalMissions: dayPlan.missions.length,
      xpEarned: newState.completionLog[dateStr]?.xpEarned ? newState.completionLog[dateStr].xpEarned + mission.xp : mission.xp
    };

    await saveState(newState);
  };

  const resetProgress = async () => {
    await saveState(initialState);
  };

  return (
    <AppContext.Provider value={{ ...state, completeOnboarding, completeMission, resetProgress, isLoading }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};
