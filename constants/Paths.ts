export interface TransformationPath {
  id: string;
  name: string;
  icon: string;
  description: string;
  color: string;
  gradient: [string, string];
  benefits: string[];
}

export const PATHS: TransformationPath[] = [
  {
    id: 'fitness',
    name: 'Fitness',
    icon: '💪',
    description: 'Build strength, endurance, and a body you\'re proud of',
    color: '#EF4444',
    gradient: ['#EF4444', '#DC2626'],
    benefits: ['Increased energy', 'Better sleep', 'Stronger body', 'Mental clarity'],
  },
  {
    id: 'mindfulness',
    name: 'Mindfulness',
    icon: '🧘',
    description: 'Cultivate inner peace, focus, and emotional balance',
    color: '#8B5CF6',
    gradient: ['#8B5CF6', '#7C3AED'],
    benefits: ['Reduced stress', 'Better focus', 'Emotional balance', 'Self-awareness'],
  },
  {
    id: 'productivity',
    name: 'Productivity',
    icon: '🚀',
    description: 'Master your time, build systems, and achieve more',
    color: '#3B82F6',
    gradient: ['#3B82F6', '#2563EB'],
    benefits: ['Better habits', 'Time mastery', 'Goal achievement', 'Deep work'],
  },
  {
    id: 'creativity',
    name: 'Creativity',
    icon: '🎨',
    description: 'Unlock your creative potential and express yourself',
    color: '#F59E0B',
    gradient: ['#F59E0B', '#D97706'],
    benefits: ['New skills', 'Self-expression', 'Innovation', 'Confidence'],
  },
  {
    id: 'wellness',
    name: 'Wellness',
    icon: '🌿',
    description: 'Holistic health — nutrition, sleep, and self-care',
    color: '#10B981',
    gradient: ['#10B981', '#059669'],
    benefits: ['Better nutrition', 'Quality sleep', 'Self-care routine', 'Vitality'],
  },
];

export const DIFFICULTIES = [
  {
    id: 'easy',
    name: 'Beginner',
    icon: '🌱',
    description: '15-20 min/day • Gentle start',
    multiplier: 1,
  },
  {
    id: 'medium',
    name: 'Intermediate',
    icon: '⚡',
    description: '30-45 min/day • Steady growth',
    multiplier: 1.5,
  },
  {
    id: 'hard',
    name: 'Advanced',
    icon: '🔥',
    description: '60+ min/day • Intense transformation',
    multiplier: 2,
  },
];

export const GOALS = [
  { id: 'build_habit', label: 'Build a lasting habit', icon: '🔄' },
  { id: 'self_improvement', label: 'Self improvement', icon: '📈' },
  { id: 'stress_relief', label: 'Reduce stress', icon: '😌' },
  { id: 'confidence', label: 'Boost confidence', icon: '💎' },
  { id: 'discipline', label: 'Build discipline', icon: '⚔️' },
  { id: 'health', label: 'Improve health', icon: '❤️' },
  { id: 'focus', label: 'Sharpen focus', icon: '🎯' },
  { id: 'energy', label: 'More energy', icon: '⚡' },
];
