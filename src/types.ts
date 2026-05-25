export interface EnergyDataPoint {
  time: string;
  actualDemand: number;
  predictedDemand: number; // Forecast line
  hvacDemand: number;
  lightingDemand: number;
  serverDemand: number; // or appliances
  solarGen: number;
  temperature: number;
}

export interface RoomZone {
  id: string;
  name: string;
  floor: number;
  temperature: number;
  targetTemp: number;
  energyStatus: "high" | "medium" | "low";
  predictedLoad: number; // in kW
  occupancy: number; // as percentage
}

export interface SmartSensor {
  id: string;
  name: string;
  type: "temperature" | "lighting" | "power" | "hvac" | "humidity";
  location: string;
  status: "online" | "offline";
  currentReading: number;
  unit: string;
  batteryLevel: number;
}

export interface PeakUsageAlert {
  id: string;
  timestamp: string;
  message: string;
  severity: "critical" | "warning" | "info";
  zone: string;
  value: string;
  read: boolean;
}

export interface BudgetStatus {
  targetMonthlyBudget: number;
  spentSoFar: number;
  projectedBill: number;
  savingsThisMonth: number;
}

export interface WeatherForecast {
  time: string;
  temp: number;
  condition: "sunny" | "cloudy" | "storm" | "hot" | "windy";
  solarIrradiance: number; // in %
}

export interface Suggestion {
  title: string;
  description: string;
  costSaving: number;
  impact: "High" | "Medium" | "Low";
}

export interface Anomaly {
  roomOrDevice: string;
  issue: string;
  severity: string;
  remedy: string;
}

export interface ForecastAnalysis {
  forecastSummary: string;
  anomalies: Anomaly[];
  suggestions: Suggestion[];
  projectedSavings: number;
  efficiencyRating: number;
  simulated?: boolean;
}
