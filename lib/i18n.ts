/**
 * Minimal i18n scaffold — English, Portuguese, Spanish (MASTER PROMPT §40).
 * Not a full i18n framework integration (e.g. next-intl) yet; this gives the
 * app a single source of truth for copy so swapping in a full framework
 * later is a mechanical move, not a rewrite.
 */

export type Locale = 'en' | 'pt' | 'es';

export const SUPPORTED_LOCALES: Locale[] = ['en', 'pt', 'es'];
export const DEFAULT_LOCALE: Locale = 'pt';

type Dictionary = Record<string, string>;

const en: Dictionary = {
  'nav.home': 'Home',
  'nav.planner': 'Play Planner',
  'nav.casino': 'Casino',
  'nav.live': 'Live',
  'nav.strategyLab': 'Strategy Lab',
  'nav.simulator': 'Simulator',
  'nav.riskGuard': 'Risk Guard',
  'nav.learn': 'Learn',
  'nav.profile': 'Profile',
  'brand.tagline': 'See the game from the other side.',
  'brand.sub': 'Know their edge. Protect yours.',
  'rg.notInvesting': 'Betting is not investing. No strategy can guarantee profit.',
  'rg.noPlay': 'NO PLAY — insufficient mathematical edge.',
  'rg.noEdge': 'No reliable predictive edge detected.',
  'rg.noOpportunity': 'No suitable opportunity found. Protect your bankroll.',
  'data.demo': 'DEMO DATA',
  'data.notConfigured': 'DATA SOURCE NOT CONFIGURED',
};

const pt: Dictionary = {
  'nav.home': 'Início',
  'nav.planner': 'Planejador de Jogadas',
  'nav.casino': 'Cassino',
  'nav.live': 'Ao Vivo',
  'nav.strategyLab': 'Laboratório de Estratégias',
  'nav.simulator': 'Simulador',
  'nav.riskGuard': 'Guarda de Risco',
  'nav.learn': 'Aprender',
  'nav.profile': 'Perfil',
  'brand.tagline': 'Veja o jogo do outro lado.',
  'brand.sub': 'Conheça a vantagem deles. Proteja a sua.',
  'rg.notInvesting': 'Apostar não é investir. Nenhuma estratégia garante lucro.',
  'rg.noPlay': 'NÃO JOGAR — vantagem matemática insuficiente.',
  'rg.noEdge': 'Nenhuma vantagem preditiva confiável detectada.',
  'rg.noOpportunity': 'Nenhuma oportunidade adequada encontrada. Proteja sua banca.',
  'data.demo': 'DADOS DE DEMONSTRAÇÃO',
  'data.notConfigured': 'FONTE DE DADOS NÃO CONFIGURADA',
};

const es: Dictionary = {
  'nav.home': 'Inicio',
  'nav.planner': 'Planificador de Jugadas',
  'nav.casino': 'Casino',
  'nav.live': 'En Vivo',
  'nav.strategyLab': 'Laboratorio de Estrategias',
  'nav.simulator': 'Simulador',
  'nav.riskGuard': 'Guardia de Riesgo',
  'nav.learn': 'Aprender',
  'nav.profile': 'Perfil',
  'brand.tagline': 'Mira el juego desde el otro lado.',
  'brand.sub': 'Conoce su ventaja. Protege la tuya.',
  'rg.notInvesting': 'Apostar no es invertir. Ninguna estrategia garantiza ganancias.',
  'rg.noPlay': 'NO JUGAR — ventaja matemática insuficiente.',
  'rg.noEdge': 'No se detectó una ventaja predictiva confiable.',
  'rg.noOpportunity': 'No se encontró una oportunidad adecuada. Protege tu banca.',
  'data.demo': 'DATOS DE DEMOSTRACIÓN',
  'data.notConfigured': 'FUENTE DE DATOS NO CONFIGURADA',
};

const dictionaries: Record<Locale, Dictionary> = { en, pt, es };

export function t(key: string, locale: Locale = DEFAULT_LOCALE): string {
  return dictionaries[locale]?.[key] ?? dictionaries.en[key] ?? key;
}
