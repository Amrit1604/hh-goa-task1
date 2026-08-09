type PoolEntry = {
  match: RegExp[];
  titles: string[];
};

const pools: PoolEntry[] = [
  {
    match: [/react/i, /frontend/i, /ui/i, /design/i, /tailwind/i, /css/i],
    titles: [
      'Pixel Whisperer',
      'Interface Alchemist',
      'Layout Sorcerer',
      'Glow Stack Captain',
      'Motion Curator',
      'Design Storm Rider',
      'Component Bard',
      'Pixel Poet',
      'Theme Tactician',
      'Visual Spellcaster'
    ]
  },
  {
    match: [/backend/i, /api/i, /database/i, /server/i, /node/i, /sql/i],
    titles: [
      'API Trailblazer',
      'Latency Hunter',
      'Schema Shepherd',
      'Route Architect',
      'Payload Pilot',
      'Cache Whisperer',
      'Server Forge Captain',
      'Request Wrangler',
      'Endpoint Nomad',
      'Infra Wizard'
    ]
  },
  {
    match: [/ai/i, /ml/i, /machine/i, /model/i, /prompt/i, /gpt/i],
    titles: [
      'Prompt Sorcerer',
      'Model Juggler',
      'Chaos Engineer',
      'Inference Alchemist',
      'Neural Dreamer',
      'Signal Summoner',
      'Token Tamer',
      'Ghost in the Dataset',
      'Hallucination Wrangler',
      'Future Tuner'
    ]
  },
  {
    match: [/product/i, /startup/i, /pitch/i, /growth/i],
    titles: [
      'Pitch Conductor',
      'Vision Sharpshooter',
      'Launch Maven',
      'Momentum Driver',
      'Impact Builder',
      'Story Catalyst',
      'North Star Keeper',
      'Sprint Prophet',
      'Value Magnet',
      'Ship It Strategist'
    ]
  },
  {
    match: [/security/i, /auth/i, /privacy/i, /crypto/i],
    titles: [
      'Trust Guardian',
      'Token Sentinel',
      'Zero-Drama Defender',
      'Vault Operator',
      'Access Ranger',
      'Threat Hunter',
      'Shield Engineer',
      'Key Whisperer',
      'Risk Reducer',
      'Boundary Keeper'
    ]
  }
];

const general = [
  'Merge Conflict Slayer',
  'Midnight Shipper',
  'Tab Closing Chaos',
  'Bug Exorcist',
  'Stack Juggler',
  'Sprint Survivor',
  'Build Whisperer',
  'Ship-Mode Operator',
  'Neon Debugger',
  'Deadline Ninja',
  'Console Prophet',
  'Feature Flamekeeper'
];

const suffixes = ['of Goa', 'of the Monsoon', 'from the Neon Coast', 'of Hack Mode', 'on Night Shift'];

export function buildBuilderTitle(name: string, stack: string) {
  const normalized = `${name} ${stack}`;
  const pool = pools.find((entry) => entry.match.some((matcher) => matcher.test(normalized)));
  const list = pool ? pool.titles : general;
  const index = Math.abs(hashString(normalized)) % list.length;
  const suffixIndex = Math.abs(hashString(stack || name)) % suffixes.length;
  const title = list[index];
  return `${title} ${suffixes[suffixIndex]}`;
}

function hashString(input: string) {
  let hash = 0;
  for (let index = 0; index < input.length; index += 1) {
    hash = (hash << 5) - hash + input.charCodeAt(index);
    hash |= 0;
  }
  return hash;
}
