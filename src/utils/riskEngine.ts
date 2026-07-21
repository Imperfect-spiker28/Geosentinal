import type {
  SensorReading,
  RiskScore,
  RiskContributions,
  RiskCategory,
  TrendDirection,
  IRiskEngine,
} from '../data/types';
import { RISK_COLORS } from '../data/mockNodes';

/**
 * Weighted risk calculation engine.
 * Implements IRiskEngine so a future ML model can replace it without UI changes.
 *
 * Weights are tuned for Western Ghats landslide conditions:
 *   Rainfall (25%) + Soil Moisture (25%) + Tilt (20%) + Acceleration (15%) + Temperature (5%) + Historical (10%)
 */

const WEIGHTS = {
  rainfall:      0.25,
  soilMoisture:  0.25,
  tiltX:         0.10,
  tiltY:         0.10,
  accelerationX: 0.08,
  accelerationY: 0.07,
  temperature:   0.05,
  historical:    0.10,
} as const;

/** Normalize a raw sensor value to a 0–100 risk contribution */
function normalize(value: number, safeMax: number, criticalMax: number): number {
  if (value <= 0) return 0;
  if (value >= criticalMax) return 100;
  if (value <= safeMax) return (value / safeMax) * 30;
  return 30 + ((value - safeMax) / (criticalMax - safeMax)) * 70;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function getRiskCategory(score: number): RiskCategory {
  if (score <= 20) return 'safe';
  if (score <= 30) return 'low';
  if (score <= 60) return 'moderate';
  if (score <= 80) return 'high';
  return 'critical';
}

function getRiskColor(category: RiskCategory): string {
  return RISK_COLORS[category];
}

function getTrend(history: number[]): TrendDirection {
  if (history.length < 3) return 'stable';
  const recent = history.slice(-5);
  const first = recent[0];
  const last = recent[recent.length - 1];
  const diff = last - first;
  if (diff > 3) return 'rising';
  if (diff < -3) return 'falling';
  return 'stable';
}

class RuleBasedRiskEngine implements IRiskEngine {
  calculate(reading: SensorReading, history: SensorReading[]): RiskScore {
    const contributions = this.getContributions(reading);
    const confidence = this.getConfidence(history.length);

    const overall = clamp(
      Math.round(
        contributions.rainfall * WEIGHTS.rainfall +
        contributions.soilMoisture * WEIGHTS.soilMoisture +
        contributions.tiltX * WEIGHTS.tiltX +
        contributions.tiltY * WEIGHTS.tiltY +
        contributions.accelerationX * WEIGHTS.accelerationX +
        contributions.accelerationY * WEIGHTS.accelerationY +
        contributions.temperature * WEIGHTS.temperature +
        contributions.historical * WEIGHTS.historical
      ),
      0,
      100
    );

    const category = getRiskCategory(overall);
    const historyScores = history.map((h) => {
      const c = this.getContributions(h);
      return Math.round(
        c.rainfall * WEIGHTS.rainfall +
        c.soilMoisture * WEIGHTS.soilMoisture +
        c.tiltX * WEIGHTS.tiltX +
        c.tiltY * WEIGHTS.tiltY +
        c.accelerationX * WEIGHTS.accelerationX +
        c.accelerationY * WEIGHTS.accelerationY +
        c.temperature * WEIGHTS.temperature +
        c.historical * WEIGHTS.historical
      );
    });

    return {
      overall,
      category,
      color: getRiskColor(category),
      confidence,
      predictionWindow: 60,
      lastCalculated: Date.now(),
      contributions,
      trend: getTrend(historyScores),
    };
  }

  getContributions(reading: SensorReading): RiskContributions {
    return {
      rainfall:      normalize(reading.rainfall, 30, 120),
      soilMoisture:  normalize(reading.soilMoisture, 50, 90),
      tiltX:         normalize(reading.tiltX, 5, 20),
      tiltY:         normalize(reading.tiltY, 5, 20),
      accelerationX: normalize(reading.accelerationX, 0.3, 1.5),
      accelerationY: normalize(reading.accelerationY, 0.3, 1.5),
      temperature:   normalize(Math.abs(reading.temperature - 27), 5, 12),
      historical:    0, // filled from history context
    };
  }

  getConfidence(historyLength: number): number {
    // Confidence grows with data — 60% baseline, +1% per reading up to 95%
    return clamp(60 + historyLength * 0.5, 60, 95);
  }
}

/** Singleton risk engine instance — swap this for ML model in future */
export const riskEngine: IRiskEngine = new RuleBasedRiskEngine();
