export const TYPE_META = {
  food: {
    icon: '🍽️',
    label: 'Food',
    color: '#e8895a',
    bg: '#fff8f4',
    placeholder: 'What did you eat or drink?',
  },
  activity: {
    icon: '🏃',
    label: 'Activity',
    color: '#5a9e8e',
    bg: '#f4fbf9',
    placeholder: 'What activity did you do?',
  },
  thought: {
    icon: '🧠',
    label: 'Thought',
    color: '#7a6eb8',
    bg: '#f9f8ff',
    placeholder: 'What are you thinking or feeling?',
  },
};

export const QUICK_CHIPS = {
  food: [
    'Rice','Chapati','Bread','Dal','Curry','Milk','Tea','Coffee',
    'Eggs','Fish','Chicken','Fruits','Nuts','Dairy','Wheat',
    'Snack','Spicy food','Street food','Processed food',
  ],
  activity: [
    'Walking','Running','Yoga','Gym','Housework','Gardening',
    'Outdoor time','Sun exposure','Desk work','Screen time',
    'Travel','Resting','Swimming','Cycling',
  ],
  thought: [
    '😌 Calm','😟 Anxious','😤 Stressed','😢 Sad','😡 Irritable',
    '😴 Tired','😊 Happy','😰 Overwhelmed','💤 Poor sleep',
    '😐 Neutral','💭 Overthinking',
  ],
};

export const SYMPTOM_TAGS = [
  'Itching','Rash','Hives','Redness','Sneezing','Runny nose',
  'Watery eyes','Swelling','Fatigue','Headache','Stomach ache',
  'Bloating','Shortness of breath','Skin burning','Dry skin','None today',
];

export const DEFAULT_MODEL_ANALYSIS = 'claude-opus-4-5';
export const DEFAULT_MODEL_CHAT    = 'claude-sonnet-4-5';
export const CLAUDE_API_URL = 'https://api.anthropic.com/v1/messages';
