// ─── Sensor Node ───────────────────────────────────────────────────────────

export interface GpsCoordinates {
  lat: number;
  lng: number;
}

export interface SensorNode {
  id: string;
  name: string;
  location: string;
  gps: GpsCoordinates;
  status: NodeStatus;
  battery: number;           // 25–100 %
  voltage: number;           // ~3.3–4.2V
  signalRssi: number;       // -120 to -40 dBm
  signalSnr: number;        // -20 to +10 dB
  firmware: string;
  lastSync: number;          // timestamp ms
  transmissionInterval: number; // seconds
  solarCharging: boolean;
  nodeTemperature: number;   // internal temp °C
  deployedDate: string;      // ISO date
  healthScore: number;       // 0–100
  packetLoss: number;        // 0–100 %
  uptime: number;            // hours
}

export type NodeStatus = 'online' | 'offline' | 'warning' | 'critical' | 'maintenance';

// ─── Sensor Reading ────────────────────────────────────────────────────────

export interface SensorReading {
  timestamp: number;
  nodeId: string;
  temperature: number;      // 18–36 °C
  humidity: number;          // 35–100 %
  rainfall: number;          // 0–150 mm
  soilMoisture: number;      // 5–100 %
  tiltX: number;             // 0–25 °
  tiltY: number;             // 0–25 °
  accelerationX: number;     // 0–2 g
  accelerationY: number;     // 0–2 g
}

export interface SensorStats {
  current: number;
  min: number;
  max: number;
  avg: number;
  history: number[];         // rolling buffer
  lastUpdated: number;
  health: SensorHealth;
}

export type SensorHealth = 'good' | 'warning' | 'critical' | 'offline';

export type SensorKey = keyof Omit<SensorReading, 'timestamp' | 'nodeId'>;

// ─── Risk ──────────────────────────────────────────────────────────────────

export interface RiskScore {
  overall: number;           // 0–100
  category: RiskCategory;
  color: string;
  confidence: number;        // 0–100 %
  predictionWindow: number;  // minutes
  lastCalculated: number;    // timestamp
  contributions: RiskContributions;
  trend: TrendDirection;
}

export interface RiskContributions {
  rainfall: number;
  soilMoisture: number;
  tiltX: number;
  tiltY: number;
  accelerationX: number;
  accelerationY: number;
  temperature: number;
  historical: number;
}

export type RiskCategory = 'safe' | 'low' | 'moderate' | 'high' | 'critical';
export type TrendDirection = 'rising' | 'falling' | 'stable';

// ─── Risk Engine Interface (future ML swap) ────────────────────────────────

export interface IRiskEngine {
  calculate(reading: SensorReading, history: SensorReading[]): RiskScore;
  getContributions(reading: SensorReading): RiskContributions;
  getConfidence(historyLength: number): number;
}

// ─── Alerts ────────────────────────────────────────────────────────────────

export interface Alert {
  id: string;
  timestamp: number;
  nodeId: string;
  nodeName: string;
  location: string;
  severity: AlertSeverity;
  category: string;
  reason: string;
  riskScore: number;
  sensorValues: Partial<SensorReading>;
  actionsTaken: string;
  acknowledgedBy: string | null;
  acknowledgedAt: number | null;
  resolvedAt: number | null;
  resolved: boolean;
  assignedTo: string | null;
  escalatedFrom: AlertSeverity | null;
  cooldownUntil: number;     // timestamp — no repeat before this
}

export type AlertSeverity = 'information' | 'warning' | 'high' | 'critical' | 'emergency';

// ─── Settings ──────────────────────────────────────────────────────────────

export interface AppSettings {
  theme: 'light' | 'dark' | 'system';
  language: string;
  timezone: string;
  refreshRate: number;        // ms
  riskThresholds: RiskThresholds;
  notifications: NotificationSettings;
  api: ApiSettings;
}

export interface RiskThresholds {
  safe: number;               // 0–20
  low: number;                // 21–30
  moderate: number;           // 31–60
  high: number;               // 61–80
  critical: number;           // 81–100
}

export interface NotificationSettings {
  email: boolean;
  sms: boolean;
  whatsapp: boolean;
  telegram: boolean;
  desktop: boolean;
  browser: boolean;
  soundEnabled: boolean;
}

export interface ApiSettings {
  fastApiUrl: string;
  websocketUrl: string;
  supabaseUrl: string;
  supabaseKey: string;
  useMockData: boolean;
}

// ─── User & Auth ───────────────────────────────────────────────────────────

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar: string;
  lastLogin: number;
  active: boolean;
}

export type UserRole = 'admin' | 'operator' | 'viewer';

export interface AuditLogEntry {
  id: string;
  timestamp: number;
  userId: string;
  userName: string;
  action: string;
  target: string;
  details: string;
}

// ─── Maintenance ───────────────────────────────────────────────────────────

export interface MaintenanceLog {
  id: string;
  nodeId: string;
  timestamp: number;
  type: MaintenanceType;
  technician: string;
  description: string;
  partsReplaced: string[];
  nextScheduled: number | null;
}

export type MaintenanceType = 'calibration' | 'inspection' | 'repair' | 'firmware_update' | 'replacement';

// ─── Weather ───────────────────────────────────────────────────────────────

export interface WeatherData {
  temperature: number;
  humidity: number;
  pressure: number;          // hPa
  windSpeed: number;         // km/h
  windDirection: string;
  rainProbability: number;   // 0–100 %
  condition: string;
  forecast: WeatherForecast[];
}

export interface WeatherForecast {
  date: string;
  high: number;
  low: number;
  condition: string;
  rainProbability: number;
}

// ─── Communication ─────────────────────────────────────────────────────────

export interface CommunicationStats {
  rssi: number;
  snr: number;
  packetLoss: number;
  latency: number;           // ms
  transmissionRate: number;  // packets/min
  gatewayStatus: NodeStatus;
  connectedNodes: number;
  avgResponseTime: number;   // ms
  errors: number;
}

// ─── Chart Data ────────────────────────────────────────────────────────────

export interface TimeSeriesPoint {
  timestamp: number;
  value: number;
}

export interface MultiSeriesPoint {
  timestamp: number;
  [key: string]: number;
}
