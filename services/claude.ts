import { DailyPlan } from '../app/context/AppContext';
import { PATHS, DIFFICULTIES } from '../constants/Paths';

const CLAUDE_API_URL = 'https://api.anthropic.com/v1/messages';
// In a real app, you'd want to proxy this through your own backend to hide the API key
// For this demo, we'll need the user to provide it or use a placeholder/mock if not available
const CLAUDE_API_KEY = process.env.EXPO_PUBLIC_CLAUDE_API_KEY || ''; 

export const generatePlan = async (
  pathId: string, 
  difficultyId: string, 
  goals: string[]
): Promise<DailyPlan[]> => {
  const path = PATHS.find(p => p.id === pathId);
  const difficulty = DIFFICULTIES.find(d => d.id === difficultyId);
  
  if (!CLAUDE_API_KEY) {
    console.warn('No Claude API key found. Using mock data.');
    return generateMockPlan(pathId, difficultyId);
  }

  const prompt = `
    You are an expert life coach and habit building assistant. 
    Create a 21-day transformation plan for a user.
    
    Path: ${path?.name} (${path?.description})
    Difficulty: ${difficulty?.name} (${difficulty?.description})
    Specific Goals: ${goals.join(', ')}
    
    Return ONLY a raw JSON array of 21 daily plans. Do not include markdown formatting, backticks, or any other text.
    The structure must exactly match this JSON format:
    [
      {
        "day": 1,
        "title": "Day 1 Theme/Title",
        "quote": "Motivational quote for the day",
        "missions": [
          { "id": "d1_m1", "text": "Specific actionable mission 1", "xp": 10, "completed": false },
          { "id": "d1_m2", "text": "Specific actionable mission 2", "xp": 15, "completed": false },
          { "id": "d1_m3", "text": "Specific actionable mission 3", "xp": 20, "completed": false }
        ]
      }
    ]
    
    Ensure missions are progressively challenging but achievable based on the difficulty. 
    Provide exactly 21 days.
  `;

  try {
    const response = await fetch(CLAUDE_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': CLAUDE_API_KEY,
        'anthropic-version': '2023-06-01',
        'anthropic-dangerously-allow-browser': 'true'
      },
      body: JSON.stringify({
        model: 'claude-3-haiku-20240307',
        max_tokens: 4000,
        messages: [
          { role: 'user', content: prompt }
        ]
      })
    });

    if (!response.ok) {
      throw new Error(`API returned ${response.status}: ${await response.text()}`);
    }

    const data = await response.json();
    const content = data.content[0].text;
    
    // Attempt to parse the JSON. Might need regex to extract if Claude wraps in backticks
    const jsonMatch = content.match(/\[\s*\{.*\}\s*\]/s);
    const jsonStr = jsonMatch ? jsonMatch[0] : content;
    
    return JSON.parse(jsonStr) as DailyPlan[];

  } catch (error) {
    console.error('Error generating plan with Claude:', error);
    // Fallback to mock data if API fails
    return generateMockPlan(pathId, difficultyId);
  }
};

const generateMockPlan = (pathId: string, difficultyId: string): DailyPlan[] => {
  const mockPlan: DailyPlan[] = [];
  const multiplier = difficultyId === 'hard' ? 2 : difficultyId === 'medium' ? 1.5 : 1;

  for (let i = 1; i <= 21; i++) {
    mockPlan.push({
      day: i,
      title: `${pathId.charAt(0).toUpperCase() + pathId.slice(1)} - Day ${i}`,
      quote: "The journey of a thousand miles begins with one step.",
      missions: [
        { id: `d${i}_m1`, text: `Morning Routine (${10 * multiplier} mins)`, xp: Math.round(10 * multiplier), completed: false },
        { id: `d${i}_m2`, text: `Core Activity (${20 * multiplier} mins)`, xp: Math.round(20 * multiplier), completed: false },
        { id: `d${i}_m3`, text: `Evening Reflection (${5 * multiplier} mins)`, xp: Math.round(5 * multiplier), completed: false },
      ]
    });
  }
  return mockPlan;
};
