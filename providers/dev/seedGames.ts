/**
 * Synthetic development dataset (MASTER PROMPT §43).
 *
 * Every record here is `isSimulated: true`. RTP/volatility/hit-frequency
 * figures are illustrative placeholders in the general public range for
 * each category — they are NOT sourced from any operator or provider and
 * must never be presented as measured/live data. The UI is responsible for
 * rendering the "DEMO DATA" badge wherever these flow through.
 */
import type { GameSummary } from '@/types/domain';

const now = () => new Date().toISOString();

export const DEV_GAMES: GameSummary[] = [
  {
    gameId: 'sweet-bonanza',
    gameName: 'Sweet Bonanza',
    provider: 'Pragmatic Play',
    category: 'SLOT',
    roundModel: { hitFrequency: 0.31, theoreticalRtp: 0.9651, volatility: 'HIGH' },
    dataQuality: 'LOW',
    dataSource: 'dev-synthetic',
    dataTimestamp: now(),
    isSimulated: true,
  },
  {
    gameId: 'gates-of-olympus',
    gameName: 'Gates of Olympus',
    provider: 'Pragmatic Play',
    category: 'SLOT',
    roundModel: { hitFrequency: 0.28, theoreticalRtp: 0.9693, volatility: 'VERY_HIGH' },
    dataQuality: 'LOW',
    dataSource: 'dev-synthetic',
    dataTimestamp: now(),
    isSimulated: true,
  },
  {
    gameId: 'sugar-rush',
    gameName: 'Sugar Rush',
    provider: 'Pragmatic Play',
    category: 'SLOT',
    roundModel: { hitFrequency: 0.33, theoreticalRtp: 0.9718, volatility: 'HIGH' },
    dataQuality: 'LOW',
    dataSource: 'dev-synthetic',
    dataTimestamp: now(),
    isSimulated: true,
  },
  {
    gameId: 'big-bass-bonanza',
    gameName: 'Big Bass Bonanza',
    provider: 'Pragmatic Play',
    category: 'SLOT',
    roundModel: { hitFrequency: 0.34, theoreticalRtp: 0.9671, volatility: 'MEDIUM' },
    dataQuality: 'MODERATE',
    dataSource: 'dev-synthetic',
    dataTimestamp: now(),
    isSimulated: true,
  },
  {
    gameId: 'aviator',
    gameName: 'Aviator',
    provider: 'Spribe',
    category: 'CRASH',
    roundModel: { hitFrequency: 0.5, theoreticalRtp: 0.97, volatility: 'HIGH' },
    dataQuality: 'MODERATE',
    dataSource: 'dev-synthetic',
    dataTimestamp: now(),
    isSimulated: true,
  },
  {
    gameId: 'lightning-roulette',
    gameName: 'Lightning Roulette',
    provider: 'Evolution',
    category: 'LIVE_CASINO',
    roundModel: { hitFrequency: 0.486, theoreticalRtp: 0.9727, volatility: 'MEDIUM' },
    dataQuality: 'HIGH',
    dataSource: 'dev-synthetic',
    dataTimestamp: now(),
    isSimulated: true,
  },
  {
    gameId: 'european-blackjack',
    gameName: 'European Blackjack',
    provider: 'Evolution',
    category: 'BLACKJACK',
    roundModel: { hitFrequency: 0.44, theoreticalRtp: 0.9946, volatility: 'LOW' },
    dataQuality: 'HIGH',
    dataSource: 'dev-synthetic',
    dataTimestamp: now(),
    isSimulated: true,
  },
];
