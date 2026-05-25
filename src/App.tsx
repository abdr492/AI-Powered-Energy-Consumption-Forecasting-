import React, { useState, useEffect, useRef } from "react";
import { 
  Zap, 
  Thermometer, 
  Lightbulb, 
  Cpu, 
  TrendingUp, 
  Sun, 
  Battery, 
  AlertTriangle, 
  Download, 
  Sparkles, 
  RefreshCw, 
  Send, 
  Building2, 
  Home, 
  DollarSign, 
  X, 
  Bell, 
  CheckCircle, 
  TrendingDown, 
  Info,
  Sliders,
  Play,
  HelpCircle,
  FileSpreadsheet,
  FileText
} from "lucide-react";
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend,
  BarChart,
  Bar,
  LineChart,
  Line
} from "recharts";
import { RoomZone, SmartSensor, PeakUsageAlert, BudgetStatus, WeatherForecast, Suggestion, Anomaly, ForecastAnalysis, EnergyDataPoint } from "./types";
import DigitalTwin from "./components/DigitalTwin";

// Mock Predefined Data Points
const initialRooms: RoomZone[] = [
  { id: "r1", name: "Level 3: HPC Server Room", floor: 3, temperature: 67, targetTemp: 68, energyStatus: "high", predictedLoad: 18.2, occupancy: 10 },
  { id: "r2", name: "Level 3: DeepMind Dev Lab", floor: 3, temperature: 70, targetTemp: 70, energyStatus: "medium", predictedLoad: 5.4, occupancy: 45 },
  { id: "r3", name: "Level 2: Open Collaboration East", floor: 2, temperature: 72, targetTemp: 71, energyStatus: "medium", predictedLoad: 8.8, occupancy: 85 },
  { id: "r4", name: "Level 2: Executive Boardrooms", floor: 2, temperature: 69, targetTemp: 72, energyStatus: "low", predictedLoad: 4.2, occupancy: 15 },
  { id: "r5", name: "Level 1: Grand Lobby Reception", floor: 1, temperature: 73, targetTemp: 72, energyStatus: "medium", predictedLoad: 3.1, occupancy: 30 },
  { id: "r6", name: "Level 1: Smart Lounge & Cafe", floor: 1, temperature: 71, targetTemp: 73, energyStatus: "low", predictedLoad: 2.8, occupancy: 40 },
];

const initialSensors: SmartSensor[] = [
  { id: "s1", name: "HPC Inlet Thermistor", type: "temperature", location: "Level 3: HPC Server Room", status: "online", currentReading: 66.8, unit: "°F", batteryLevel: 98 },
  { id: "s2", name: "Core Rack Amperage Meter", type: "power", location: "Level 3: HPC Server Room", status: "online", currentReading: 12.4, unit: "kW", batteryLevel: 100 },
  { id: "s3", name: "Collaborative Lux Sensor", type: "lighting", location: "Level 2: Open Collaboration East", status: "online", currentReading: 380, unit: "lux", batteryLevel: 15 },
  { id: "s4", name: "Lobby AHU Volumetric Flow", type: "hvac", location: "Level 1: Grand Lobby Reception", status: "online", currentReading: 950, unit: "CFM", batteryLevel: 91 },
  { id: "s5", name: "Rooftop Pyranometer", type: "power", location: "Rooftop Solar Rig", status: "online", currentReading: 820, unit: "W/m²", batteryLevel: 100 },
];

const initialResidentialSensors: SmartSensor[] = [
  { id: "rs1", name: "Smart Heat Pump Tstat", type: "temperature", location: "Living Lounge", status: "online", currentReading: 71.5, unit: "°F", batteryLevel: 95 },
  { id: "rs2", name: "Level 2 EV Smart Charger", type: "power", location: "Garage Port", status: "online", currentReading: 7.2, unit: "kW", batteryLevel: 100 },
  { id: "rs3", name: "Kitchen Power Sub-Meter", type: "power", location: "Kitchen Range", status: "online", currentReading: 1.8, unit: "kW", batteryLevel: 99 },
  { id: "rs4", name: "Tesla Solar Powerwall", type: "power", location: "Utility Room", status: "online", currentReading: 4.5, unit: "kW", batteryLevel: 92 },
  { id: "rs5", name: "Ambient Light Sensor", type: "lighting", location: "Patio Overhang", status: "online", currentReading: 510, unit: "lux", batteryLevel: 12 }
];

const initialAlerts: PeakUsageAlert[] = [
  { id: "a1", timestamp: "12:30", message: "Peak grid rate warning active between 5 PM - 8 PM.", severity: "warning", zone: "Regional Utility Grid", value: "$0.48 / kWh", read: false },
  { id: "a2", timestamp: "11:15", message: "HPC server ambient cooling load spike.", severity: "critical", zone: "HPC Server Room", value: "18.2 kW", read: false },
  { id: "a3", timestamp: "09:00", message: "Solar battery reserve fully saturated (100%). Ready for load shift.", severity: "info", zone: "Rooftop Solar Array", value: "24 kWh", read: true }
];

// 24 Hour Historical and Forecast Graph Points
const generate24hData = (): EnergyDataPoint[] => {
  const data: EnergyDataPoint[] = [];
  const baseTime = 8; // start at 8 AM
  for (let i = 0; i < 24; i++) {
    const hour = (baseTime + i) % 24;
    const hourStr = `${hour.toString().padStart(2, "0")}:00`;
    
    // Higher load in afternoon
    const isPeak = hour >= 14 && hour <= 19;
    const baseActual = isPeak ? 36 + Math.random() * 6 : 22 + Math.random() * 4;
    const basePredicted = isPeak ? 38 + Math.random() * 2 : 21 + Math.random() * 2;
    
    // HVAC, Light, Server proportions
    const hvac = isPeak ? 15 + Math.random() * 3 : 8 + Math.random() * 2;
    const light = hour >= 7 && hour <= 21 ? 6 + Math.random() * 2 : 1 + Math.random() * 0.5;
    const server = 12 + Math.random() * 1.5;

    // Solar peak around noon to 4 PM
    const solar = (hour >= 7 && hour <= 18) ? Math.max(0, 18 * Math.sin(Math.PI * (hour - 7) / 11)) : 0;
    const temp = 68 + 12 * Math.sin(Math.PI * (hour - 6) / 12) + (Math.random() - 0.5) * 2;

    data.push({
      time: hourStr,
      actualDemand: parseFloat(baseActual.toFixed(1)),
      predictedDemand: parseFloat(basePredicted.toFixed(1)),
      hvacDemand: parseFloat(hvac.toFixed(1)),
      lightingDemand: parseFloat(light.toFixed(1)),
      serverDemand: parseFloat(server.toFixed(1)),
      solarGen: parseFloat(solar.toFixed(1)),
      temperature: parseFloat(temp.toFixed(1))
    });
  }
  return data;
};

const initial24hData = generate24hData();

// Daily, Weekly, and Monthly aggregations for interactive analytics selection
const weeklyData = [
  { day: "Mon", actual: 540, predicted: 560, solar: 120, spent: 81 },
  { day: "Tue", actual: 580, predicted: 575, solar: 135, spent: 87 },
  { day: "Wed", actual: 610, predicted: 590, solar: 140, spent: 91 },
  { day: "Thu", actual: 520, predicted: 550, solar: 110, spent: 78 },
  { day: "Fri", actual: 480, predicted: 512, solar: 95, spent: 72 },
  { day: "Sat", actual: 310, predicted: 320, solar: 160, spent: 46 },
  { day: "Sun", actual: 290, predicted: 300, solar: 155, spent: 43 },
];

const monthlyData = [
  { month: "Jan", actual: 18400, predicted: 19000, solar: 1200, spent: 2760 },
  { month: "Feb", actual: 16500, predicted: 17200, solar: 1500, spent: 2470 },
  { month: "Mar", actual: 15200, predicted: 16000, solar: 2400, spent: 2280 },
  { month: "Apr", actual: 14100, predicted: 14500, solar: 3200, spent: 2110 },
  { month: "May", actual: 13200, predicted: 13800, solar: 4100, spent: 1980 },
  { month: "Jun", actual: 15800, predicted: 15200, solar: 4800, spent: 2370 },
];

export default function App() {
  const [currentViewTab, setCurrentViewTab] = useState<"twin" | "analytics" | "sensors" | "pricing" | "advisor">("twin");
  const [sensorFilterTag, setSensorFilterTag] = useState<string>("all");
  const [selectedSensorForTrend, setSelectedSensorForTrend] = useState<SmartSensor | null>(null);

  // States for the interactive Pricing Tab load-shifter simulation
  const [calcDevice, setCalcDevice] = useState<"ev_charger" | "hvac_unit" | "server_rack">("ev_charger");
  const [calcPeakHours, setCalcPeakHours] = useState<number>(1);
  const [calcOffPeakHours, setCalcOffPeakHours] = useState<number>(4);

  // Preset configuration when device changes in load shift calculator
  useEffect(() => {
    if (calcDevice === "ev_charger") {
      setCalcPeakHours(1);
      setCalcOffPeakHours(4);
    } else if (calcDevice === "hvac_unit") {
      setCalcPeakHours(4);
      setCalcOffPeakHours(4);
    } else if (calcDevice === "server_rack") {
      setCalcPeakHours(3);
      setCalcOffPeakHours(9);
    }
  }, [calcDevice]);

  // Helper to generate realistic 24 hours of trend data for a clicked sensor
  const generateSensorTrendData = (sensor: SmartSensor) => {
    const data = [];
    const baseHour = 8; // starts at 8 AM
    const readingVal = sensor.currentReading;
    
    for (let i = 0; i < 24; i++) {
      const hour = (baseHour + i) % 24;
      const hourStr = `${hour.toString().padStart(2, "0")}:00`;
      
      // Calculate smooth variation matching the sensor type
      let delta = 0;
      if (sensor.type === "temperature") {
        delta = 3.5 * Math.sin(Math.PI * (hour - 6) / 12);
      } else if (sensor.type === "lighting") {
        const sun = (hour >= 6 && hour <= 18) ? Math.sin(Math.PI * (hour - 6) / 12) : 0;
        delta = (sun - 0.5) * readingVal * 0.7;
      } else if (sensor.type === "power") {
        const isPeak = hour >= 14 && hour <= 20;
        delta = isPeak ? readingVal * 0.25 : -readingVal * 0.15;
        delta += (Math.random() - 0.5) * readingVal * 0.1;
      } else {
        // hvac or ventilation
        const isWorking = hour >= 8 && hour <= 18;
        delta = isWorking ? readingVal * 0.2 : -readingVal * 0.3;
        delta += (Math.random() - 0.5) * readingVal * 0.15;
      }

      let val = readingVal + delta;
      // Clamp values
      if (sensor.type === "lighting") val = Math.max(0, val);
      else if (sensor.type === "power") val = Math.max(0.1, val);
      else if (sensor.type === "temperature") val = Math.max(50, Math.min(100, val));
      else val = Math.max(0, val);

      data.push({
        time: hourStr,
        value: parseFloat(val.toFixed(1)),
        target: parseFloat((readingVal * 1.05).toFixed(1))
      });
    }
    return data;
  };

  const handleExportSensorCSV = (sensor: SmartSensor, trendData: any[]) => {
    const headers = "Timestamp,Sensor Name,Location,Type,ReadingValue,Unit,BatteryLevel\n";
    const rows = trendData.map(d => 
      `"${d.time}","${sensor.name}","${sensor.location}","${sensor.type}",${d.value},"${sensor.unit}",${sensor.batteryLevel}`
    ).join("\n");
    const blob = new Blob([headers + rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `${sensor.name.replace(/\s+/g, '_')}_24h_trend.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const [activeTab, setActiveTab] = useState<"commercial" | "residential">("commercial");
  const [timeFilter, setTimeFilter] = useState<"24h" | "weekly" | "monthly">("24h");
  const [rooms, setRooms] = useState<RoomZone[]>(initialRooms);
  const [sensors, setSensors] = useState<SmartSensor[]>(initialSensors);
  const [residentialSensors, setResidentialSensors] = useState<SmartSensor[]>(initialResidentialSensors);
  const [alerts, setAlerts] = useState<PeakUsageAlert[]>(initialAlerts);
  const [showAlertMenu, setShowAlertMenu] = useState<boolean>(false);
  const [budget, setBudget] = useState<BudgetStatus>({
    targetMonthlyBudget: 2500,
    spentSoFar: 1240,
    projectedBill: 2180,
    savingsThisMonth: 320
  });

  const [weather, setWeather] = useState<WeatherForecast>({
    time: "12:45 PM",
    temp: 78,
    condition: "sunny",
    solarIrradiance: 84
  });

  // New telemetry addition form
  const [showAddSensorModal, setShowAddSensorModal] = useState<boolean>(false);
  const [newSensor, setNewSensor] = useState<{ name: string; type: SmartSensor["type"]; reading: number; unit: string; location: string }>({
    name: "",
    type: "power",
    reading: 1.0,
    unit: "kW",
    location: "Level 1: Grand Lobby Reception"
  });

  // AI forecasting analysis state - derived or fetched from express server
  const [aiAnalysis, setAiAnalysis] = useState<ForecastAnalysis>({
    forecastSummary: "Synthesizing dynamic multi-floor heat models. High temperature vectors on Tier 3 servers are mitigated by solar storage reserves. Peak efficiency optimal.",
    anomalies: [
      {
        roomOrDevice: "Level 3: HPC Server Room",
        issue: "Peak thermistor reading 24.5°C under active task arrays.",
        severity: "High",
        remedy: "Engage backup refrigeration units and delay non-urgent compiles."
      }
    ],
    suggestions: [
      {
        title: "Shift 20% of Server Compiling",
        description: "Postpone background continuous integration build cascades to 3 PM to align with local photostatic active solar yield.",
        costSaving: 78.50,
        impact: "High"
      },
      {
        title: "Workspace Setback Dimming",
        description: "Dim perimeter high bays around Level 2 glazed window facade between 1 PM - 4 PM to leverage direct sunshine.",
        costSaving: 32.20,
        impact: "Medium"
      }
    ],
    projectedSavings: 222.70,
    efficiencyRating: 84,
    simulated: true
  });

  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [isKeyInvalid, setIsKeyInvalid] = useState<boolean>(false);

  // AI Copilot Chat state
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [chatMessage, setChatMessage] = useState<string>("");
  const [chatMessages, setChatMessages] = useState<Array<{ role: "user" | "model"; content: string }>>([
    { role: "model", content: "Greetings! I am the Nexus Smart Grid Forecasting Advisor. Ask me anything about multi-floor HVAC curves, solar integration, peak alert schedules, or cost-saving tasks." }
  ]);
  const [isTyping, setIsTyping] = useState<boolean>(false);

  // Toast status/push notification setup
  const [toast, setToast] = useState<{ show: boolean; title: string; message: string; type: "info" | "warning" | "success" }>({
    show: false,
    title: "",
    message: "",
    type: "info"
  });

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Trigger push alert demonstration
  const triggerPushAlert = () => {
    const alertList = [
      {
        msg: "Utility grid reports state-wide capacity constraint. Virtual power plant reserves triggered.",
        val: "+$1.85 premium credit",
        sev: "warning" as const
      },
      {
        msg: "Anomalous temperature detected in living area. Recommending smart dimmer closure.",
        val: "76.4°F ambient",
        sev: "critical" as const
      },
      {
        msg: "Solar threshold exceeding household usage! EV charger authorized to auto-accelerate.",
        val: "8.5 kW surplus",
        sev: "info" as const
      }
    ];
    const picked = alertList[Math.floor(Math.random() * alertList.length)];
    const newAlert: PeakUsageAlert = {
      id: `a-${Date.now()}`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      message: picked.msg,
      severity: picked.sev,
      zone: activeTab === "commercial" ? "Corporate Hub Zone B" : "Home Living Lounge",
      value: picked.val,
      read: false
    };

    setAlerts(prev => [newAlert, ...prev]);
    showToast(
      picked.sev === "critical" ? "CRITICAL ALERT" : "PEAK ALERT SYSTEM",
      picked.msg,
      picked.sev === "critical" ? "warning" : "info"
    );
  };

  const showToast = (title: string, message: string, type: "info" | "warning" | "success") => {
    setToast({ show: true, title, message, type });
    setTimeout(() => {
      setToast(prev => ({ ...prev, show: false }));
    }, 4500);
  };

  const markAllAlertsRead = () => {
    setAlerts(prev => prev.map(a => ({ ...a, read: true })));
  };

  const clearAlerts = () => {
    setAlerts([]);
  };

  // Synchronize dynamic values based on active mode (Commercial vs Residential Home)
  useEffect(() => {
    if (activeTab === "commercial") {
      setBudget({
        targetMonthlyBudget: 2500,
        spentSoFar: 1420,
        projectedBill: 2180,
        savingsThisMonth: 440
      });
      // Run auto-forecast query
      triggerForecastUpdate();
    } else {
      setBudget({
        targetMonthlyBudget: 180,
        spentSoFar: 84,
        projectedBill: 135,
        savingsThisMonth: 42
      });
      triggerForecastUpdate();
    }
  }, [activeTab]);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [chatMessages]);

  // Request actual analyzed insights from server API OR fallback simulation
  const triggerForecastUpdate = async () => {
    setIsAnalyzing(true);
    try {
      const activeSensors = activeTab === "commercial" ? sensors : residentialSensors;
      const res = await fetch("/api/forecast/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode: activeTab,
          sensors: activeSensors,
          weather: weather,
          targetBudget: budget.targetMonthlyBudget
        })
      });
      const data = await res.json();
      if (data.success) {
        setAiAnalysis(data);
        if (data.keyError === "leaked_or_invalid") {
          setIsKeyInvalid(true);
          showToast(
            "Sandbox Simulator Active",
            "The model key was flagged as restricted/leaked. System has auto-initiated high-fidelity offline forecasts.",
            "warning"
          );
        } else if (data.efficiencyRating) {
          showToast(
            "Forecast Synchronized",
            `AI evaluated ${activeTab === "commercial" ? 'building' : 'home'} grid. Resource rating is calculated at ${data.efficiencyRating}% efficiency.`,
            "success"
          );
        }
      }
    } catch (e) {
      console.error("Analysis Request Error:", e);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Interactive message submit to AI Smart Copilot Chatbot API
  const handleSendChatMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMessage.trim()) return;

    const userText = chatMessage;
    setChatMessages(prev => [...prev, { role: "user", content: userText }]);
    setChatMessage("");
    setIsTyping(true);

    try {
      const activeSensors = activeTab === "commercial" ? sensors : residentialSensors;
      const res = await fetch("/api/forecast/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: [...chatMessages, { role: "user", content: userText }],
          stateContext: {
            mode: activeTab,
            sensors: activeSensors,
            budget: budget,
            weather: weather,
            rooms: rooms
          }
        })
      });
      const data = await res.json();
      if (data.success) {
        setChatMessages(prev => [...prev, { role: "model", content: data.reply }]);
        if (data.keyError === "leaked_or_invalid") {
          setIsKeyInvalid(true);
        }
      } else {
        setChatMessages(prev => [...prev, { role: "model", content: "I'm having a brief connection drop to the micro-grid. Let's look at your active power dials instead." }]);
      }
    } catch (error) {
      setChatMessages(prev => [...prev, { role: "model", content: "The solar frequency fluctuated. Please try asking again shortly." }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleRoomUpdate = (updatedRoom: RoomZone) => {
    setRooms(prev => prev.map(r => r.id === updatedRoom.id ? updatedRoom : r));
    // When room power demand changes, also slightly adjust overall actual demand & sensors
    const prevRoom = rooms.find(r => r.id === updatedRoom.id);
    if (prevRoom) {
      const loadDiff = updatedRoom.predictedLoad - prevRoom.predictedLoad;
      // Update actual power sensor reading too
      setSensors(prevSensors => prevSensors.map(s => {
        if (s.id === "s2" && updatedRoom.id === "r1") { // HPC sensor
          return { ...s, currentReading: parseFloat((s.currentReading + loadDiff).toFixed(1)) };
        }
        return s;
      }));
    }
  };

  // Form submit for injecting a new telemetric sensor node to demonstrate real-time monitoring
  const handleAddSensorSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSensor.name) return;

    const added: SmartSensor = {
      id: `s-${Date.now()}`,
      name: newSensor.name,
      type: newSensor.type,
      location: newSensor.location,
      status: "online",
      currentReading: newSensor.reading,
      unit: newSensor.unit,
      batteryLevel: 100
    };

    if (activeTab === "commercial") {
      setSensors(prev => [...prev, added]);
    } else {
      setResidentialSensors(prev => [...prev, added]);
    }

    setShowAddSensorModal(false);
    setNewSensor({
      name: "",
      type: "power",
      reading: 1.0,
      unit: "kW",
      location: activeTab === "commercial" ? "Level 1: Grand Lobby Reception" : "Living Lounge"
    });

    showToast(
      "Real-time Sensor Registered",
      `New smart ${added.type} monitor '${added.name}' started telemetry streaming into database pipeline.`,
      "success"
    );

    // Prompt immediate recalculation
    triggerForecastUpdate();
  };

  // CSV Report Generator to meet stakeholder offline requirements
  const handleExportCSV = () => {
    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "Time,Actual Demand (kW),Predicted Demand (kW),HVAC Allocation (kW),Lighting Load (kW),Server Load (kW),Solar Array Output (kW),Outdoor Temp (°F)\n";
    
    initial24hData.forEach(row => {
      csvContent += `${row.time},${row.actualDemand},${row.predictedDemand},${row.hvacDemand},${row.lightingDemand},${row.serverDemand},${row.solarGen},${row.temperature}\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Nexus_Forecasting_${activeTab}_Log.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast("CSV Export Successful", "24-hour smart meter load curves exported to spreadsheet format.", "success");
  };

  // High-fidelity standard window print trigger for printable reports
  const handleExportPDF = () => {
    window.print();
    showToast("PDF Export Requested", "System print workspace summoned for client physical review.", "info");
  };

  // Change individual sensor value easily using quick sliders
  const handleSensorValueChange = (id: string, newVal: number) => {
    setSensors(prev => prev.map(s => s.id === id ? { ...s, currentReading: parseFloat(newVal.toFixed(1)) } : s));
    setResidentialSensors(prev => prev.map(s => s.id === id ? { ...s, currentReading: parseFloat(newVal.toFixed(1)) } : s));
  };

  // Calculation parameters for simple budget targets
  const handleBudgetChange = (val: number) => {
    setBudget(prev => {
      const budgetCap = Math.max(50, val);
      return {
        ...prev,
        targetMonthlyBudget: budgetCap,
        projectedBill: budgetCap > prev.spentSoFar ? Math.round(budgetCap * 0.85) : Math.round(prev.spentSoFar * 1.1)
      };
    });
  };

  // Auto incremental clock tick and live simulation shifts
  useEffect(() => {
    const interval = setInterval(() => {
      // Dynamic shift simulated actual parameters
      if (activeTab === "commercial") {
        setSensors(prev => prev.map(s => {
          if (s.type === "power") {
            const shift = (Math.random() - 0.5) * 0.4;
            return { ...s, currentReading: Math.max(0.1, parseFloat((s.currentReading + shift).toFixed(1))) };
          }
          return s;
        }));
      } else {
        setResidentialSensors(prev => prev.map(s => {
          if (s.type === "power") {
            const shift = (Math.random() - 0.5) * 0.2;
            return { ...s, currentReading: Math.max(0.1, parseFloat((s.currentReading + shift).toFixed(1))) };
          }
          return s;
        }));
      }
    }, 12000);

    return () => clearInterval(interval);
  }, [activeTab]);

  return (
    <div className="min-h-screen bg-[#050507] text-slate-100 font-sans antialiased flex flex-col justify-between overflow-x-hidden select-none print:bg-white print:text-black">
      
      {/* 1. API KEY INVALIDATED RIBBON BANNER */}
      {isKeyInvalid && (
        <div className="bg-amber-950/50 border-b border-amber-500/20 px-6 py-3 flex items-center justify-between text-xs text-amber-300 select-none antialiased print:hidden gap-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 animate-pulse" />
            <span>
              <strong>Sandbox Simulator Active:</strong> The Gemini API Key has been reported as leaked or unauthorized (403). The core has gracefully fallback-routed all forecast calculations and Advisor dialogue to high-fidelity offline models so your session is fully functional.
            </span>
          </div>
          <button 
            onClick={() => setIsKeyInvalid(false)} 
            className="text-amber-400/80 hover:text-amber-300 transition-colors font-mono uppercase text-[10px] shrink-0 font-bold"
          >
            [ DISMISS ]
          </button>
        </div>
      )}

      {/* 2. TOAST NOTIFICATIONS ACCENT */}
      {toast.show && (
        <div className="fixed top-4 right-4 z-50 animate-bounce duration-300 max-w-sm bg-slate-900/95 border border-cyan-800/80 rounded-2xl shadow-2xl p-4 flex gap-3 backdrop-blur-xl">
          <div className="p-2 rounded-lg bg-cyan-950/50 border border-cyan-800/40">
            <Sparkles className="w-5 h-5 text-cyan-400" />
          </div>
          <div>
            <h5 className="font-bold text-xs uppercase tracking-wider text-cyan-300">{toast.title}</h5>
            <p className="text-xs text-slate-300 mt-1 leading-normal">{toast.message}</p>
          </div>
        </div>
      )}

      {/* 2. HEADER BLOCK (ELEGANT DARK THEME NAV BAR) */}
      <header className="h-20 border-b border-white/5 flex items-center justify-between px-6 sm:px-12 bg-[#09090b]/90 sticky top-0 z-40 backdrop-blur-md print:hidden">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-gradient-to-tr from-emerald-500 to-blue-600 rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(16,185,129,0.35)]">
            <Zap className="w-5 h-5 text-white animate-pulse" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold tracking-tight text-white flex items-center gap-1.5 font-sans uppercase">
              NEXUS <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">ENERGY AI</span>
            </h1>
            <p className="text-[10px] text-slate-500 font-mono tracking-widest uppercase">Grid Predictive Core v3.5</p>
          </div>
        </div>

        {/* Unified Selection Tabs */}
        <div className="hidden lg:flex bg-slate-950/80 p-1 rounded-2xl border border-white/5">
          <button
            onClick={() => setCurrentViewTab("twin")}
            className={`px-4 py-2 rounded-xl text-[11px] font-semibold uppercase tracking-wider transition-all inline-flex items-center gap-2 ${
              currentViewTab === "twin"
                ? "bg-slate-800 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.25)] border border-slate-700/60"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Building2 className="w-4 h-4" />
            Digital Twin
          </button>
          <button
            onClick={() => setCurrentViewTab("analytics")}
            className={`px-4 py-2 rounded-xl text-[11px] font-semibold uppercase tracking-wider transition-all inline-flex items-center gap-2 ${
              currentViewTab === "analytics"
                ? "bg-slate-800 text-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.25)] border border-slate-700/60"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            Grid Analytics
          </button>
          <button
            onClick={() => setCurrentViewTab("sensors")}
            className={`px-4 py-2 rounded-xl text-[11px] font-semibold uppercase tracking-wider transition-all inline-flex items-center gap-2 ${
              currentViewTab === "sensors"
                ? "bg-slate-850 text-amber-400 shadow-[0_0_15px_rgba(234,179,8,0.25)] border border-slate-700/60"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Sliders className="w-4 h-4" />
            IoT Sensors
          </button>
          <button
            onClick={() => setCurrentViewTab("pricing")}
            className={`px-4 py-2 rounded-xl text-[11px] font-semibold uppercase tracking-wider transition-all inline-flex items-center gap-2 ${
              currentViewTab === "pricing"
                ? "bg-slate-800 text-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.25)] border border-slate-700/60"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <DollarSign className="w-4 h-4 text-amber-500" />
            Grid Pricing
          </button>
          <button
            onClick={() => setCurrentViewTab("advisor")}
            className={`px-4 py-2 rounded-xl text-[11px] font-semibold uppercase tracking-wider transition-all inline-flex items-center gap-2 ${
              currentViewTab === "advisor"
                ? "bg-slate-800 text-purple-400 shadow-[0_0_15px_rgba(168,85,247,0.25)] border border-slate-700/60"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Sparkles className="w-4 h-4 animate-pulse" />
            AI Advisor
          </button>
        </div>

        {/* Global Toolbar Panel */}
        <div className="flex items-center gap-2.5">
          
          {/* Real-time telemetry generator control */}
          <button
            onClick={triggerPushAlert}
            title="Demonstrate Utility Push Notification Alert"
            className="p-2.5 rounded-xl bg-slate-950/80 border border-white/5 text-slate-400 hover:text-slate-200 hover:bg-slate-900 relative transition-all active:scale-95"
          >
            <div className="w-2.5 h-2.5 bg-red-500 rounded-full absolute -top-0.5 -right-0.5 animate-ping" />
            <Bell className="w-4 h-4" />
          </button>

          {/* Peak System Notifications Inbox Dropdown Trigger */}
          <div className="relative">
            <button
              onClick={() => setShowAlertMenu(!showAlertMenu)}
              className="px-3.5 py-2 rounded-xl bg-slate-950/80 border border-white/5 text-xs font-medium text-slate-300 hover:text-slate-200 hover:bg-slate-900 transition-all flex items-center gap-1.5"
            >
              <span className={`w-2 h-2 rounded-full ${alerts.some(a => !a.read) ? 'bg-amber-400' : 'bg-slate-600'}`} />
              Alerts ({alerts.filter(a => !a.read).length})
            </button>

            {showAlertMenu && (
              <div className="absolute right-0 mt-2.5 w-80 bg-slate-900/95 border border-slate-800 rounded-2xl shadow-2xl p-4 z-50 backdrop-blur-2xl">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-300">Peak Notification Inbox</span>
                  <div className="flex gap-2">
                    <button onClick={markAllAlertsRead} className="text-[10px] font-mono text-cyan-400 hover:underline">Mark read</button>
                    <button onClick={clearAlerts} className="text-[10px] font-mono text-slate-500 hover:text-red-400">Clear</button>
                  </div>
                </div>

                <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
                  {alerts.length === 0 ? (
                    <p className="text-xs text-slate-500 text-center py-4">No active warnings.</p>
                  ) : (
                    alerts.map(a => (
                      <div key={a.id} className={`p-2 rounded-xl border transition-all text-xs ${
                        a.read ? "bg-slate-950/30 border-slate-900/50 opacity-60" : "bg-slate-950/80 border-slate-800/80"
                      }`}>
                        <div className="flex justify-between items-center mb-1">
                          <span className={`font-mono font-bold uppercase text-[9px] px-1.5 py-0.5 rounded ${
                            a.severity === "critical" ? "bg-red-950 text-red-400" : a.severity === "warning" ? "bg-amber-950 text-amber-400" : "bg-cyan-950/40 text-cyan-300"
                          }`}>{a.severity}</span>
                          <span className="text-[9px] text-slate-500 font-mono">{a.timestamp}</span>
                        </div>
                        <p className="text-slate-300 leading-normal mb-1">{a.message}</p>
                        <div className="flex justify-between text-[10px] font-mono text-slate-500">
                          <span>{a.zone}</span>
                          <span className="text-cyan-400 font-bold">{a.value}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <button
            onClick={handleExportPDF}
            className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white border border-white/10 text-xs font-mono uppercase tracking-widest transition-all flex items-center gap-1.5 active:scale-95"
          >
            <FileText className="w-4 h-4 text-emerald-400" />
            <span className="hidden sm:inline">Export PDF</span>
          </button>
          
          <button
            onClick={handleExportCSV}
            className="p-2.5 rounded-xl bg-slate-950/90 hover:bg-slate-900 text-slate-300 hover:border-emerald-500 border border-white/5 text-xs font-mono uppercase tracking-widest transition-all flex items-center gap-1.5 active:scale-95"
            title="Download Forecasting CSV Sheet"
          >
            <FileSpreadsheet className="w-4 h-4 text-cyan-400 animate-pulse" />
            <span className="hidden sm:inline">CSV Log</span>
          </button>
        </div>
      </header>

      {/* 3. MOBILE TAB RAIL */}
      <div className="lg:hidden grid grid-cols-5 bg-slate-950 border-b border-white/5 p-1 px-2 gap-1 print:hidden shrink-0">
        <button
          onClick={() => setCurrentViewTab("twin")}
          className={`py-2 rounded-xl text-[10px] font-bold uppercase tracking-tight transition-all flex flex-col items-center justify-center gap-1 ${
            currentViewTab === "twin" ? "bg-slate-900 text-emerald-400" : "text-slate-500"
          }`}
        >
          <Building2 className="w-3.5 h-3.5" />
          <span>Twin</span>
        </button>
        <button
          onClick={() => setCurrentViewTab("analytics")}
          className={`py-2 rounded-xl text-[10px] font-bold uppercase tracking-tight transition-all flex flex-col items-center justify-center gap-1 ${
            currentViewTab === "analytics" ? "bg-slate-900 text-cyan-400" : "text-slate-500"
          }`}
        >
          <TrendingUp className="w-3.5 h-3.5" />
          <span>Charts</span>
        </button>
        <button
          onClick={() => setCurrentViewTab("sensors")}
          className={`py-2 rounded-xl text-[10px] font-bold uppercase tracking-tight transition-all flex flex-col items-center justify-center gap-1 ${
            currentViewTab === "sensors" ? "bg-slate-900 text-amber-400" : "text-slate-500"
          }`}
        >
          <Sliders className="w-3.5 h-3.5" />
          <span>Sensors</span>
        </button>
        <button
          onClick={() => setCurrentViewTab("pricing")}
          className={`py-2 rounded-xl text-[10px] font-bold uppercase tracking-tight transition-all flex flex-col items-center justify-center gap-1 ${
            currentViewTab === "pricing" ? "bg-slate-900 text-amber-500" : "text-slate-500"
          }`}
        >
          <DollarSign className="w-3.5 h-3.5" />
          <span>Rates</span>
        </button>
        <button
          onClick={() => setCurrentViewTab("advisor")}
          className={`py-2 rounded-xl text-[10px] font-bold uppercase tracking-tight transition-all flex flex-col items-center justify-center gap-1 ${
            currentViewTab === "advisor" ? "bg-slate-900 text-purple-400" : "text-slate-500"
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>AI Help</span>
        </button>
      </div>

      {/* 4. MAIN CENTRAL VIEW GRID */}
      <main className="flex-1 p-4 sm:p-8 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-6 print:block">
        
        {/* LEFT COLUMN PANEL: DYNAMIC VISUALIZATION NODE */}
        <section className="lg:col-span-8 flex flex-col gap-6 print:w-full print:block">
          
          {/* A. DIGITAL TWIN MODULE CONTROLS */}
          {currentViewTab === "twin" && (
            <>
              {/* Secondary Sub-Header Pill Navigation */}
              <div className="bg-[#09090b]/80 border border-white/5 rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] font-mono tracking-widest uppercase text-emerald-400">Spatial Telemetry Projection</span>
                  <h3 className="text-lg font-bold text-white mt-0.5">Interactive Digital Twin Systems</h3>
                  <p className="text-xs text-slate-500">Toggle between Commercial and Household spatial representations.</p>
                </div>
                <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 self-start sm:self-center">
                  <button
                    onClick={() => setActiveTab("commercial")}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-mono uppercase transition-all flex items-center gap-1.5 ${
                      activeTab === "commercial" 
                        ? "bg-slate-800 text-emerald-400 border border-slate-700/60" 
                        : "text-slate-500 hover:text-slate-300"
                    }`}
                  >
                    <Building2 className="w-3.5 h-3.5" />
                    Commercial
                  </button>
                  <button
                    onClick={() => setActiveTab("residential")}
                    className={`px-3.5 py-1.5 rounded-lg text-xs font-mono uppercase transition-all flex items-center gap-1.5 ${
                      activeTab === "residential" 
                        ? "bg-slate-800 text-cyan-400 border border-slate-700/60" 
                        : "text-slate-505 hover:text-slate-300"
                    }`}
                  >
                    <Home className="w-3.5 h-3.5" />
                    Residential
                  </button>
                </div>
              </div>

              {activeTab === "commercial" ? (
                <div className="space-y-6 flex flex-col gap-6">
              
              {/* Core Digital Twin Interactive Floor Plan Component */}
              <DigitalTwin 
                rooms={rooms} 
                onRoomUpdate={handleRoomUpdate} 
                sensors={sensors} 
                onSensorClick={setSelectedSensorForTrend}
              />

              {/* Extra HVAC & Environmental Load indicators */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-slate-900/30 border border-slate-800/80 rounded-2xl p-4 relative overflow-hidden">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] text-slate-400 font-mono uppercase">HVAC Cooling Coefficent</span>
                    <Thermometer className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-2xl font-bold font-mono text-white">4.18</span>
                    <span className="text-xs text-slate-500 font-mono">COP Target</span>
                  </div>
                  <div className="w-full bg-slate-950/80 h-1.5 rounded-full mt-3 overflow-hidden">
                    <div className="bg-gradient-to-r from-emerald-500 to-cyan-400 h-full w-[84%] rounded-full shadow-[0_0_10px_#10b981]" />
                  </div>
                  <p className="text-[10px] text-slate-400 mt-2">Daylight Harvesting dampers reduced compressor hours by 1.2 hrs.</p>
                </div>

                <div className="bg-slate-900/30 border border-slate-800/80 rounded-2xl p-4 relative overflow-hidden">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] text-slate-400 font-mono uppercase">Thermal Envelope Stability</span>
                    <Info className="w-4 h-4 text-cyan-400 animate-spin-slow" />
                  </div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-2xl font-bold font-mono text-white">0.08°F</span>
                    <span className="text-xs text-slate-500 font-mono">Hourly Drift</span>
                  </div>
                  <div className="w-full bg-slate-950/80 h-1.5 rounded-full mt-3 overflow-hidden">
                    <div className="bg-gradient-to-r from-cyan-500 to-blue-500 h-full w-[94%] rounded-full" />
                  </div>
                  <p className="text-[10px] text-slate-400 mt-2">Thermal mass is highly insulated, buffering regional ambient peak temps.</p>
                </div>

                <div className="bg-slate-900/30 border border-slate-800/80 rounded-2xl p-4 relative overflow-hidden">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] text-slate-400 font-mono uppercase">Solar Grid Offset</span>
                    <Sun className="w-4 h-4 text-yellow-400 animate-pulse" />
                  </div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-2xl font-bold font-mono text-emerald-400">32.4%</span>
                    <span className="text-xs text-slate-500 font-mono">Direct Offset</span>
                  </div>
                  <div className="w-full bg-slate-950/80 h-1.5 rounded-full mt-3 overflow-hidden">
                    <div className="bg-gradient-to-r from-yellow-400 to-emerald-500 h-full w-[32%] rounded-full" />
                  </div>
                  <p className="text-[10px] text-slate-400 mt-2">Generating 15.6 kW from active rooftop solar. Sinks direct load.</p>
                </div>
              </div>

            </div>
          ) : (
            // B. If tab is Residential Home Layout
            <div className="space-y-6">
              
              {/* SMART METER GRAPH SECTION */}
              <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-48 h-48 bg-cyan-500/5 blur-[80px] rounded-full pointer-events-none" />
                
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                  <div>
                    <span className="text-[10px] font-mono tracking-widest uppercase text-cyan-400 flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
                      Residential Smart Meter Forecast
                    </span>
                    <h3 className="text-xl font-bold text-white font-sans tracking-tight">Utility Grid Demand Cycles & Solar Accumulation</h3>
                  </div>

                  {/* Interactive Day/Week/Month selector to fulfill chart requirements */}
                  <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 self-start sm:self-center">
                    {(["24h", "weekly", "monthly"] as const).map(option => (
                      <button
                        key={option}
                        onClick={() => setTimeFilter(option)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-mono uppercase transition-all ${
                          timeFilter === option 
                            ? "bg-slate-800 text-cyan-400 border border-slate-700/60" 
                            : "text-slate-400 hover:text-slate-200"
                        }`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </div>

                {/* GRAPH PANEL */}
                <div className="h-[280px] sm:h-[320px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    {timeFilter === "24h" ? (
                      <AreaChart data={initial24hData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                          <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.4}/>
                            <stop offset="95%" stopColor="#22d3ee" stopOpacity={0}/>
                          </linearGradient>
                          <linearGradient id="colorPredicted" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.25}/>
                            <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                          </linearGradient>
                          <linearGradient id="colorSolar" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.35}/>
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity="0.3" />
                        <XAxis dataKey="time" stroke="#64748b" fontSize={10} tickLine={false} />
                        <YAxis stroke="#64748b" fontSize={10} tickLine={false} label={{ value: 'Amps / kW', angle: -90, position: 'insideLeft', style: { fill: '#64748b', fontSize: 10 } }} />
                        <Tooltip contentStyle={{ backgroundColor: "#020617", borderColor: "#1e293b", borderRadius: "12px", color: "#fff", fontSize: 11 }} />
                        <Legend wrapperStyle={{ fontSize: 11, paddingTop: 12 }} />
                        <Area name="Actual Telemetry Load (kW)" type="monotone" dataKey="actualDemand" stroke="#22d3ee" strokeWidth={2} fillOpacity={1} fill="url(#colorActual)" />
                        <Area name="AI Projections Forecast (kW)" type="monotone" dataKey="predictedDemand" stroke="#f43f5e" strokeWidth={1.5} strokeDasharray="4 4" fillOpacity={1} fill="url(#colorPredicted)" />
                        <Area name="Active Solar Yield (kW)" type="monotone" dataKey="solarGen" stroke="#10b981" strokeWidth={1.5} fillOpacity={1} fill="url(#colorSolar)" />
                      </AreaChart>
                    ) : timeFilter === "weekly" ? (
                      <BarChart data={weeklyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity="0.3" />
                        <XAxis dataKey="day" stroke="#64748b" fontSize={10} />
                        <YAxis stroke="#64748b" fontSize={10} label={{ value: 'Daily kWh', angle: -90, position: 'insideLeft', style: { fill: '#64748b', fontSize: 11 } }} />
                        <Tooltip contentStyle={{ backgroundColor: "#020617", borderColor: "#1e293b", borderRadius: "12px" }} />
                        <Legend wrapperStyle={{ fontSize: 11 }} />
                        <Bar name="Actual Grid Draw (kWh)" dataKey="actual" fill="#22d3ee" radius={[4, 4, 0, 0]} />
                        <Bar name="Predicted Goal (kWh)" dataKey="predicted" fill="#f43f5e" fillOpacity={0.6} radius={[4, 4, 0, 0]} />
                        <Bar name="Solar Harvested (kWh)" dataKey="solar" fill="#10b981" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    ) : (
                      <LineChart data={monthlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="2 2" stroke="#1e293b" opacity="0.3" />
                        <XAxis dataKey="month" stroke="#64748b" fontSize={10} />
                        <YAxis stroke="#64748b" fontSize={10} />
                        <Tooltip contentStyle={{ backgroundColor: "#020617", borderColor: "#1e293b", borderRadius: "12px" }} />
                        <Legend wrapperStyle={{ fontSize: 11 }} />
                        <Line name="Cumulative Power Drawn" type="monotone" dataKey="actual" stroke="#22d3ee" strokeWidth={2.5} />
                        <Line name="Solar Target" type="monotone" dataKey="solar" stroke="#10b981" strokeWidth={2} />
                        <Line name="Predicted Core" type="monotone" dataKey="predicted" stroke="#f43f5e" strokeWidth={1} strokeDasharray="5 5" />
                      </LineChart>
                    )}
                  </ResponsiveContainer>
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between border-t border-white/5 pt-4 mt-3 text-xs text-slate-400 gap-2">
                  <span className="flex items-center gap-1.5"><Info className="w-4 h-4 text-amber-500" /> Preheating EV Charger schedule after 1 AM saves $24.80.</span>
                  <button onClick={handleExportCSV} className="text-cyan-400 hover:underline flex items-center gap-1">
                    Download Raw Meter Spreadsheet Data (CSV)
                  </button>
                </div>
              </div>

              {/* LIVE HOUSEHOLD SMART SENSOR SLIDERS VIEW */}
              <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h4 className="text-lg font-bold text-white">Smart IoT Home Node Integrations</h4>
                    <span className="text-xs text-slate-500">Tweak values instantly below to simulate real-time load shifts.</span>
                  </div>
                  <button
                    onClick={() => setShowAddSensorModal(true)}
                    className="px-3.5 py-1.5 rounded-lg bg-cyan-900/40 hover:bg-cyan-900/80 border border-cyan-800 text-xs font-semibold text-cyan-300 transition-all active:scale-95 flex items-center gap-1"
                  >
                    + Register Sensor
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {residentialSensors.map(rs => {
                    const isBatteryLow = rs.batteryLevel < 20;
                    return (
                      <div 
                        key={rs.id} 
                        onClick={() => setSelectedSensorForTrend(rs)}
                        className={`p-4 rounded-xl border flex flex-col justify-between transition-all cursor-pointer hover:border-cyan-500/50 hover:bg-slate-900/60 hover:shadow-lg ${
                          isBatteryLow 
                            ? "border-yellow-500/40 bg-yellow-500/[0.02] shadow-[0_0_12px_rgba(234,179,8,0.15)]" 
                            : "bg-slate-950/60 border-slate-900"
                        }`}
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <p className="text-xs font-bold text-slate-200">{rs.name}</p>
                            <span className="text-[10px] text-slate-500 uppercase block">{rs.location} • Status: {rs.status}</span>
                            <div className="flex items-center gap-1.5 mt-1.5">
                              {isBatteryLow ? (
                                <span className="inline-flex items-center gap-1 text-[10px] text-yellow-400 font-medium px-1.5 py-0.5 rounded bg-yellow-950/40 border border-yellow-500/20 animate-pulse">
                                  <AlertTriangle className="w-3 h-3 text-yellow-400 shrink-0" />
                                  Battery Low ({rs.batteryLevel}%)
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-[10px] text-slate-400">
                                  <Battery className="w-3 h-3 text-emerald-500/70" />
                                  Battery {rs.batteryLevel}%
                                </span>
                              )}
                            </div>
                          </div>
                          <span className="text-xs font-mono font-bold text-cyan-400 bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-800/30">
                            {rs.currentReading} {rs.unit}
                          </span>
                        </div>

                        {/* Manual sliders tool for real-time validation */}
                        <div className="mt-3" onClick={(e) => e.stopPropagation()}>
                          <div className="flex justify-between text-[9px] text-slate-500 font-mono mb-1">
                            <span>LOW</span>
                            <span>Live Multiplier</span>
                            <span>PEAK</span>
                          </div>
                          <input
                            type="range"
                            min={rs.type === "temperature" ? 50 : rs.type === "lighting" ? 0 : 0.1}
                            max={rs.type === "temperature" ? 95 : rs.type === "lighting" ? 1000 : 25}
                            step={rs.type === "temperature" ? 0.5 : rs.type === "lighting" ? 10 : 0.2}
                            value={rs.currentReading}
                            onChange={(e) => handleSensorValueChange(rs.id, parseFloat(e.target.value))}
                            className="w-full accent-cyan-400 bg-slate-900 rounded-lg appearance-none h-1 cursor-pointer"
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>
          )}
        </>
      )}

      {/* B. GRAPH VISUALIZATION & DEMAND FORECAST ANALYTICS */}
      {currentViewTab === "analytics" && (
        <div className="space-y-6">
          {/* SMART METER GRAPH SECTION */}
          <div className="bg-[#09090b]/90 border border-white/10 rounded-3xl p-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-48 h-48 bg-cyan-500/5 blur-[80px] rounded-full pointer-events-none" />
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <span className="text-[10px] font-mono tracking-widest uppercase text-cyan-400 flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
                  Smart Grid Meter Forecasting Panel
                </span>
                <h3 className="text-xl font-bold text-white font-sans tracking-tight">Demand Cycles & Photovoltaic Ingress</h3>
              </div>

              {/* Period selection */}
              <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 self-start sm:self-center">
                {(["24h", "weekly", "monthly"] as const).map(option => (
                  <button
                    key={option}
                    onClick={() => setTimeFilter(option)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-mono uppercase transition-all ${
                      timeFilter === option 
                        ? "bg-slate-800 text-cyan-400 border border-slate-700/60" 
                        : "text-slate-400 hover:text-slate-200"
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            </div>

            {/* GRAPH PANEL */}
            <div className="h-[280px] sm:h-[320px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                {timeFilter === "24h" ? (
                  <AreaChart data={initial24hData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorActual" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#22d3ee" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorPredicted" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.25}/>
                        <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorSolar" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.35}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity="0.3" />
                    <XAxis dataKey="time" stroke="#64748b" fontSize={10} tickLine={false} />
                    <YAxis stroke="#64748b" fontSize={10} tickLine={false} />
                    <Tooltip contentStyle={{ backgroundColor: "#020617", borderColor: "#1e293b", borderRadius: "12px", color: "#fff", fontSize: 11 }} />
                    <Legend wrapperStyle={{ fontSize: 11, paddingTop: 12 }} />
                    <Area name="Actual Telemetry Load (kW)" type="monotone" dataKey="actualDemand" stroke="#22d3ee" strokeWidth={2} fillOpacity={1} fill="url(#colorActual)" />
                    <Area name="AI Projections Forecast (kW)" type="monotone" dataKey="predictedDemand" stroke="#f43f5e" strokeWidth={1.5} strokeDasharray="4 4" fillOpacity={1} fill="url(#colorPredicted)" />
                    <Area name="Active Solar Yield (kW)" type="monotone" dataKey="solarGen" stroke="#10b981" strokeWidth={1.5} fillOpacity={1} fill="url(#colorSolar)" />
                  </AreaChart>
                ) : timeFilter === "weekly" ? (
                  <BarChart data={weeklyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity="0.3" />
                    <XAxis dataKey="day" stroke="#64748b" fontSize={10} />
                    <YAxis stroke="#64748b" fontSize={10} />
                    <Tooltip contentStyle={{ backgroundColor: "#020617", borderColor: "#1e293b", borderRadius: "12px" }} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Bar name="Actual Grid Draw (kWh)" dataKey="actual" fill="#22d3ee" radius={[4, 4, 0, 0]} />
                    <Bar name="Predicted Goal (kWh)" dataKey="predicted" fill="#f43f5e" fillOpacity={0.6} radius={[4, 4, 0, 0]} />
                    <Bar name="Solar Harvested (kWh)" dataKey="solar" fill="#10b981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                ) : (
                  <LineChart data={monthlyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="2 2" stroke="#1e293b" opacity="0.3" />
                    <XAxis dataKey="month" stroke="#64748b" fontSize={10} />
                    <YAxis stroke="#64748b" fontSize={10} />
                    <Tooltip contentStyle={{ backgroundColor: "#020617", borderColor: "#1e293b", borderRadius: "12px" }} />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Line name="Cumulative Power Drawn" type="monotone" dataKey="actual" stroke="#22d3ee" strokeWidth={2.5} />
                    <Line name="Solar Target" type="monotone" dataKey="solar" stroke="#10b981" strokeWidth={2} />
                    <Line name="Predicted Core" type="monotone" dataKey="predicted" stroke="#f43f5e" strokeWidth={1} strokeDasharray="5 5" />
                  </LineChart>
                )}
              </ResponsiveContainer>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-t border-white/5 pt-4 mt-3 text-xs text-slate-400 gap-2">
              <span className="flex items-center gap-1.5"><Info className="w-4 h-4 text-emerald-400" /> Preheating EV Charger schedule after 1 AM saves $24.80.</span>
              <button onClick={handleExportCSV} className="text-cyan-400 hover:underline flex items-center gap-1 font-mono text-[11px]">
                Download Spreadsheet File (CSV)
              </button>
            </div>
          </div>

          {/* Grid offsets overview cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-[#09090b]/80 border border-white/5 p-5 rounded-2xl">
              <h4 className="text-xs font-mono uppercase text-emerald-400 mb-2 font-bold select-none">Photovoltaic Performance Metrics</h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                Solar panels generated <strong>15.6 kW</strong> of raw offset power. Active solar offsets peak grid demand spikes effectively during hot daylight hours, creating substantial utility savings.
              </p>
            </div>
            <div className="bg-[#09090b]/80 border border-white/5 p-5 rounded-2xl">
              <h4 className="text-xs font-mono uppercase text-cyan-400 mb-2 font-bold select-none">Grid Congestion Ratios</h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                Utility pricing increases rate schedules by <strong>40%</strong> during Peak Hours (5 PM - 8 PM). Minimizing heavy appliance usage during high rates reduces carbon intensities substantially.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* C. SENSORS MANAGER / MULTI-NODAL REGISTRY WITH REAL TIME CALIBRATION SLIDERS */}
      {currentViewTab === "sensors" && (
        <div className="space-y-6">
          <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-4 mb-5">
              <div>
                <h4 className="text-lg font-bold text-white font-sans">Smart IoT Streaming Telemetry Node Registry</h4>
                <p className="text-xs text-slate-400">Tweak calibration values to dynamically update actual demand loops.</p>
              </div>
              <button
                onClick={() => setShowAddSensorModal(true)}
                className="px-3.5 py-1.5 rounded-lg bg-cyan-900/40 hover:bg-cyan-900/80 border border-cyan-800 text-xs font-semibold text-cyan-300 transition-all active:scale-95 flex items-center gap-1"
              >
                + Register Sensor
              </button>
            </div>

            {/* Sub filter tabs */}
            <div className="flex flex-wrap gap-2 mb-4">
              {["all", "power", "temperature", "lighting", "hvac"].map((tag) => (
                <button
                  key={tag}
                  onClick={() => setSensorFilterTag(tag)}
                  className={`px-3 py-1 text-[11px] font-mono uppercase tracking-wider transition-all select-none ${
                    sensorFilterTag === tag
                      ? "bg-amber-950 text-amber-300 border border-amber-500/30 font-bold"
                      : "bg-[#09090b] text-slate-400 border border-white/5 hover:text-slate-200"
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {[...sensors, ...residentialSensors]
                .filter(s => sensorFilterTag === "all" || s.type === sensorFilterTag)
                .map(rs => {
                  const isBatteryLow = rs.batteryLevel < 20;
                  return (
                    <div 
                      key={rs.id} 
                      onClick={() => setSelectedSensorForTrend(rs)}
                      className={`p-4 rounded-xl border flex flex-col justify-between transition-all cursor-pointer hover:border-cyan-500/50 hover:bg-[#09090b]/60 hover:shadow-lg ${
                        isBatteryLow 
                          ? "border-yellow-500/40 bg-yellow-500/[0.02] shadow-[0_0_12px_rgba(234,179,8,0.15)] animate-pulse" 
                          : "bg-[#09090b]/40 border-slate-900"
                      }`}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="text-xs font-bold text-slate-200">{rs.name}</p>
                          <span className="text-[10px] text-slate-500 uppercase block">{rs.location} • Status: {rs.status}</span>
                          <div className="flex items-center gap-1.5 mt-1.5">
                            {isBatteryLow ? (
                              <span className="inline-flex items-center gap-1 text-[10px] text-yellow-400 font-medium px-1.5 py-0.5 rounded bg-yellow-950/40 border border-yellow-500/20">
                                <AlertTriangle className="w-3 h-3 text-yellow-400 shrink-0" />
                                Battery Low ({rs.batteryLevel}%)
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[10px] text-slate-400">
                                <Battery className="w-3 h-3 text-emerald-500/70" />
                                Battery {rs.batteryLevel}%
                              </span>
                            )}
                          </div>
                        </div>
                        <span className="text-xs font-mono font-bold text-cyan-400 bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-800/30">
                          {rs.currentReading} {rs.unit}
                        </span>
                      </div>

                      {/* Manual sliders tool for real-time validation */}
                      <div className="mt-3" onClick={(e) => e.stopPropagation()}>
                        <div className="flex justify-between text-[9px] text-slate-500 font-mono mb-1">
                          <span>LOW</span>
                          <span>Live Multiplier</span>
                          <span>PEAK</span>
                        </div>
                        <input
                          type="range"
                          min={rs.type === "temperature" ? 50 : rs.type === "lighting" ? 0 : 0.1}
                          max={rs.type === "temperature" ? 95 : rs.type === "lighting" ? 1000 : 25}
                          step={rs.type === "temperature" ? 0.5 : rs.type === "lighting" ? 10 : 0.2}
                          value={rs.currentReading}
                          onChange={(e) => handleSensorValueChange(rs.id, parseFloat(e.target.value))}
                          className="w-full accent-cyan-400 bg-slate-900 rounded-lg appearance-none h-1 cursor-pointer"
                        />
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {/* D. AI FORECAST ADVISOR COMPREHENSIVE DISCUSSION TERMINAL */}
      {currentViewTab === "advisor" && (
        <div className="bg-[#09090b]/90 border border-white/10 rounded-3xl shadow-2xl flex flex-col h-[520px] justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/5 blur-3xl rounded-full pointer-events-none" />
          
          <div className="p-4 border-b border-white/5 flex items-center justify-between bg-slate-900/40">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-purple-400 animate-pulse" />
              <div>
                <h4 className="text-sm font-bold text-white uppercase tracking-wider font-sans">AI Thermal Advisory Copilot Console</h4>
                <p className="text-[10px] text-slate-500 font-mono">Real Gemini-powered Advisor dialogue workspace</p>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded bg-purple-950 border border-purple-800/30 text-[9px] font-mono text-purple-300 uppercase">Interactive</span>
          </div>

          {/* Chat window internal container */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 font-sans custom-scrollbar">
            {chatMessages.map((msg, index) => (
              <div key={index} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`p-3 rounded-2xl max-w-[85%] text-xs leading-relaxed ${
                  msg.role === "user" 
                    ? "bg-cyan-900/60 text-cyan-100 rounded-tr-none border border-cyan-800/60" 
                    : "bg-slate-900/80 border border-slate-800 text-slate-200 rounded-tl-none whitespace-pre-wrap"
                }`}>
                  {msg.content}
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-slate-900 border border-slate-800 p-3 rounded-2xl rounded-tl-none text-xs text-slate-400 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  <span className="text-[10px] italic font-mono animate-pulse">Interrogating building parameters...</span>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Advisory prefilled options */}
          <div className="p-3.5 bg-slate-950/40 border-t border-slate-900/50 flex flex-wrap gap-2 px-4 justify-center">
            <span className="text-[10px] text-slate-500 font-mono w-full text-center uppercase mb-1">Select query template:</span>
            {[
              "How can I minimize residential HVAC heating costs?",
              "Suggest automatic schedule tweaks for our EV Smart charger.",
              "What is causing the server room temperature peaks?"
            ].map((query, i) => (
              <button 
                key={i}
                type="button"
                onClick={() => setChatMessage(query)}
                className="px-2.5 py-1.5 text-[10px] bg-slate-900 hover:bg-slate-800 rounded-lg border border-slate-800 text-slate-400 hover:text-slate-200 transition-colors font-sans"
              >
                {i === 0 ? "HVAC tricks" : i === 1 ? "EV Smart Schedule" : "Server Peaks"}
              </button>
            ))}
          </div>

          {/* Chat Input form */}
          <form onSubmit={handleSendChatMessage} className="p-3 bg-slate-950 border-t border-white/5 flex gap-2">
            <input
              type="text"
              required
              placeholder="Ask energy assistant..."
              value={chatMessage}
              onChange={(e) => setChatMessage(e.target.value)}
              className="flex-1 bg-slate-900 border border-slate-800 rounded-xl p-2.5 px-3 text-xs text-white focus:outline-none focus:border-cyan-500 font-sans"
            />
            <button
              type="submit"
              className="p-2.5 px-4 bg-cyan-900/60 hover:bg-cyan-900 text-cyan-300 rounded-xl transition-all font-mono font-bold text-xs flex items-center justify-center gap-1.5"
            >
              <span>Post</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}

      {/* E. GRID PRICING & LOAD-SHIFTING OPTIMIZER */}
      {currentViewTab === "pricing" && (
        <div className="space-y-6">
          <div className="bg-[#09090b]/90 border border-white/10 rounded-3xl p-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-48 h-48 bg-amber-500/5 blur-[80px] rounded-full pointer-events-none" />

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <span className="text-[10px] font-mono tracking-widest uppercase text-amber-500 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse animate-ping" />
                  Grid Pricing Schedule Core
                </span>
                <h3 className="text-xl font-bold text-white font-sans tracking-tight">Active Rate Schedule Timeline (24h)</h3>
                <p className="text-xs text-slate-400 mt-1">
                  Shows the price per kilowatt-hour ($/kWh) by hour of the day. High Peak occurs from 5:00 PM to 8:00 PM.
                </p>
              </div>
              <div className="bg-slate-950 p-3 rounded-2xl border border-white/5 flex flex-col items-end shrink-0 select-none">
                <span className="text-[10px] text-slate-500 uppercase font-mono">Current Status</span>
                <div className="flex items-center gap-2 mt-0.5">
                  <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
                  <span className="text-sm font-bold text-white">Peak Pending (5-8 PM)</span>
                </div>
              </div>
            </div>

            {/* CHART DISPLAYING PRICES BY HOUR */}
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart 
                  data={[
                    { time: "12 AM", rate: 0.12, type: "Off-Peak" },
                    { time: "2 AM", rate: 0.12, type: "Off-Peak" },
                    { time: "4 AM", rate: 0.12, type: "Off-Peak" },
                    { time: "6 AM", rate: 0.12, type: "Off-Peak" },
                    { time: "8 AM", rate: 0.22, type: "Standard" },
                    { time: "10 AM", rate: 0.22, type: "Standard" },
                    { time: "12 PM", rate: 0.22, type: "Standard" },
                    { time: "2 PM", rate: 0.22, type: "Standard" },
                    { time: "4 PM", rate: 0.38, type: "High Peak" },
                    { time: "5 PM", rate: 0.38, type: "High Peak" },
                    { time: "6 PM", rate: 0.38, type: "High Peak" },
                    { time: "7 PM", rate: 0.38, type: "High Peak" },
                    { time: "8 PM", rate: 0.22, type: "Standard" },
                    { time: "10 PM", rate: 0.12, type: "Off-Peak" },
                  ]} 
                  margin={{ top: 10, right: 10, left: -22, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="rateGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.25}/>
                      <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity="0.3" />
                  <XAxis dataKey="time" stroke="#64748b" fontSize={10} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={10} tickFormatter={(v) => `$${v.toFixed(2)}`} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "#020617", borderColor: "#1e293b", borderRadius: "12px", color: "#fff", fontSize: 11 }}
                    formatter={(value: any, name, props) => [`$${value.toFixed(2)}/kWh`, `${props.payload.type} Tariff`]}
                  />
                  <Area name="Electricity Unit Cost" type="step" dataKey="rate" stroke="#f59e0b" strokeWidth={2.5} fill="url(#rateGradient)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* TARRIF CARDS ROW */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-[#09090b]/80 border border-emerald-500/20 p-5 rounded-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 bg-emerald-500/5 blur-2xl rounded-full" />
              <div className="flex justify-between items-center mb-2">
                <span className="text-[10px] font-mono uppercase bg-emerald-950/60 text-emerald-400 px-2 py-0.5 rounded border border-emerald-800/30">
                  Off-Peak Hour
                </span>
                <span className="text-xs font-mono font-bold text-emerald-400">$0.12/kWh</span>
              </div>
              <h4 className="font-bold text-slate-100 text-sm">Night Economy Phase</h4>
              <p className="text-[11px] text-slate-400 mt-1 lines-clamp-3 leading-relaxed">
                Applies 10:00 PM - 8:00 AM. Excellent timing for electric heating buffers, deep freezer pre-cooling, and heavy EV charging grids.
              </p>
            </div>

            <div className="bg-[#09090b]/80 border border-cyan-500/20 p-5 rounded-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 bg-cyan-500/5 blur-2xl rounded-full" />
              <div className="flex justify-between items-center mb-2">
                <span className="text-[10px] font-mono uppercase bg-cyan-950/60 text-cyan-400 px-2 py-0.5 rounded border border-cyan-800/30">
                  Standard Rate
                </span>
                <span className="text-xs font-mono font-bold text-cyan-400">$0.22/kWh</span>
              </div>
              <h4 className="font-bold text-slate-100 text-sm">Baseline Working Hour</h4>
              <p className="text-[11px] text-slate-400 mt-1 lines-clamp-3 leading-relaxed">
                Applies 8:00 AM - 5:00 PM and 8:00 PM - 10:00 PM. Balanced office load hours. Majority of energy is offset by active solar panels.
              </p>
            </div>

            <div className="bg-[#09090b]/80 border border-rose-500/20 p-5 rounded-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-16 h-16 bg-rose-500/5 blur-2xl rounded-full" />
              <div className="flex justify-between items-center mb-2">
                <span className="text-[10px] font-mono uppercase bg-rose-950/60 text-rose-400 px-2 py-0.5 rounded border border-rose-800/30">
                  High Peak Rate
                </span>
                <span className="text-xs font-mono font-bold text-rose-400">$0.38/kWh</span>
              </div>
              <h4 className="font-bold text-slate-100 text-sm">Peak Grid Demand Interval</h4>
              <p className="text-[11px] text-slate-400 mt-1 lines-clamp-3 leading-relaxed">
                Applies 5:00 PM - 8:00 PM. Grid congestion rate is heavily penalized. +40% surge rates. Automated smart cooling sets back to save resources.
              </p>
            </div>
          </div>

          {/* DYNAMIC COST CALCULATOR & LOAD SHIFTER */}
          <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-800 p-6 rounded-3xl relative">
            <div className="absolute top-0 left-0 w-64 h-64 bg-cyan-500/[0.01] blur-3xl rounded-full pointer-events-none" />
            
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/5 pb-4 mb-5">
              <div>
                <h4 className="text-base font-bold text-white font-sans">Smart Schedule Shift Potential Calculator</h4>
                <p className="text-xs text-slate-400 mt-1">
                  Simulate costs for commercial appliances and calculate automated savings by shifting load to off-peak periods.
                </p>
              </div>
              
              <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800">
                <button
                  onClick={() => setCalcDevice("ev_charger")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono uppercase transition-all ${
                    calcDevice === "ev_charger" 
                      ? "bg-slate-800 text-amber-400 border border-slate-700/60" 
                      : "text-slate-500 hover:text-slate-300"
                  }`}
                >
                  EV Charger (7.2kW)
                </button>
                <button
                  onClick={() => setCalcDevice("hvac_unit")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono uppercase transition-all ${
                    calcDevice === "hvac_unit" 
                      ? "bg-slate-800 text-cyan-400 border border-slate-700/60" 
                      : "text-slate-500 hover:text-slate-300"
                  }`}
                >
                  HVAC Air (15kW)
                </button>
                <button
                  onClick={() => setCalcDevice("server_rack")}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono uppercase transition-all ${
                    calcDevice === "server_rack" 
                      ? "bg-slate-800 text-purple-400 border border-slate-700/60" 
                      : "text-slate-500 hover:text-slate-300"
                  }`}
                >
                  HPC Racks (12kW)
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* SLIDERS COLUMN */}
              <div className="lg:col-span-7 space-y-5">
                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-xs font-semibold text-slate-300 tracking-tight">Active Operation Hours during High Peak Tariff (5-8 PM)</span>
                    <span className="text-xs font-mono font-black text-rose-400">{calcPeakHours} hrs</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={3}
                    step={1}
                    value={calcPeakHours}
                    onChange={(e) => setCalcPeakHours(parseInt(e.target.value))}
                    className="w-full h-1 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-rose-500"
                  />
                  <div className="flex justify-between text-[9px] text-slate-500 font-mono mt-1 select-none">
                    <span>0h (Ideal)</span>
                    <span>1h</span>
                    <span>2h</span>
                    <span>3h (Peak Max)</span>
                  </div>
                </div>

                <div>
                  <div className="flex justify-between items-center mb-1.5">
                    <span className="text-xs font-semibold text-slate-300 tracking-tight">Active Operation Hours during Off-Peak Tariff (10 PM - 8 AM)</span>
                    <span className="text-xs font-mono font-black text-emerald-400">{calcOffPeakHours} hrs</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={10}
                    step={1}
                    value={calcOffPeakHours}
                    onChange={(e) => setCalcOffPeakHours(parseInt(e.target.value))}
                    className="w-full h-1 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                  />
                  <div className="flex justify-between text-[9px] text-slate-500 font-mono mt-1 select-none">
                    <span>0h</span>
                    <span>2h</span>
                    <span>4h</span>
                    <span>6h</span>
                    <span>8h</span>
                    <span>10h (Offpeak Max)</span>
                  </div>
                </div>

                <div className="p-4 bg-slate-950/40 rounded-xl border border-white/5 flex gap-3 text-xs leading-relaxed text-slate-400">
                  <Info className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-slate-300">How optimization shifting works:</p>
                    <p>
                      By scheduling operations away from 5:00 - 8:00 PM peak blocks, you shift $0.38/kWh charges into the night budget at $0.12/kWh. This dramatically reduces grid strain and peak capacity penalties.
                    </p>
                  </div>
                </div>
              </div>

              {/* DYNAMIC COMPARISON OUTCOMES */}
              {(() => {
                const deviceKW = calcDevice === "ev_charger" ? 7.2 : calcDevice === "hvac_unit" ? 15.0 : 12.0;
                
                // standard pricing formula: peak * deviceKwh * rate + offpeak * deviceKwh * rate
                const currentCost = (calcPeakHours * deviceKW * 0.38) + (calcOffPeakHours * deviceKW * 0.12);
                
                // fully optimized shifts everything into offpeak
                const totalHours = calcPeakHours + calcOffPeakHours;
                const optimizedCost = totalHours * deviceKW * 0.12;
                const savings = currentCost - optimizedCost;
                const pctSaved = currentCost > 0 ? (savings / currentCost) * 100 : 0;

                return (
                  <div className="lg:col-span-5 flex flex-col gap-4 bg-slate-950 p-5 rounded-2xl border border-white/5 justify-between">
                    <div>
                      <span className="text-[10px] font-mono uppercase text-slate-500 block">Simulated Daily Summary</span>
                      <h5 className="text-sm font-bold text-white tracking-tight mt-0.5 uppercase">
                        {calcDevice === "ev_charger" ? "EV Smart Charger (7.2 kW)" : calcDevice === "hvac_unit" ? "Commercial HVAC Unit (15 kW)" : "HPC Server Cluster Room (12 kW)"}
                      </h5>
                    </div>

                    <div className="space-y-3 font-sans">
                      <div className="flex justify-between items-center text-xs border-b border-white/5 pb-2">
                        <span className="text-slate-400">Current Cost Daily:</span>
                        <span className="font-mono font-bold text-red-400">${currentCost.toFixed(2)} / day</span>
                      </div>
                      <div className="flex justify-between items-center text-xs border-b border-white/5 pb-2">
                        <span className="text-slate-400">Optimized Cost Daily (Offpeak Shift):</span>
                        <span className="font-mono font-bold text-emerald-400">${optimizedCost.toFixed(2)} / day</span>
                      </div>
                      <div className="flex justify-between items-center text-sm font-bold border-b border-white/5 pb-2">
                        <span className="text-slate-300">Daily Monetary Savings:</span>
                        <span className="font-mono text-emerald-400 font-extrabold">+${savings.toFixed(2)}</span>
                      </div>
                    </div>

                    <div className="bg-emerald-950/25 border border-emerald-500/20 p-3.5 rounded-xl flex items-center justify-between text-xs">
                      <div>
                        <span className="text-[10px] uppercase font-mono tracking-wider text-emerald-500 block">Direct Net Savings</span>
                        <span className="text-emerald-400 font-black text-sm">{pctSaved.toFixed(0)}% Off Bill Charges</span>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="text-[10px] uppercase font-mono tracking-wider text-emerald-500 block">Carbon Offset equivalent</span>
                        <span className="text-slate-300 font-mono font-semibold">{(deviceKW * calcPeakHours * 0.64).toFixed(1)} kg CO₂ avoided</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        // Shift all peak hours to offpeak hours
                        const originalPeak = calcPeakHours;
                        setCalcOffPeakHours(prev => Math.min(10, prev + originalPeak));
                        setCalcPeakHours(0);
                        
                        // Trigger interactive success notification
                        setToast({
                          show: true,
                          title: "Grid Optimization Applied",
                          message: `AI Scheduler moved ${originalPeak} hours of high-tariff usage into the night off-peak buffer. Saved $${(originalPeak * deviceKW * 0.26).toFixed(2)} immediately.`,
                          type: "success"
                        });
                        setTimeout(() => setToast(prev => ({ ...prev, show: false })), 4000);
                      }}
                      disabled={calcPeakHours === 0}
                      className={`w-full py-2.5 rounded-xl font-bold uppercase tracking-wider text-xs font-mono transition-all active:scale-[0.98] ${
                        calcPeakHours === 0
                          ? "bg-slate-900 border border-slate-800 text-slate-500 cursor-not-allowed"
                          : "bg-amber-500 hover:bg-amber-400 text-black shadow-lg"
                      }`}
                    >
                      {calcPeakHours === 0 ? "Fully Optimized Schedule" : "Auto-Optimize Load Schedule"}
                    </button>
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}

    </section>

        {/* RIGHT COLUMN PANEL: LIVE UPDATING WIDGETS & AI RECOMMENDATIONS */}
        <aside className="lg:col-span-4 flex flex-col gap-6">
          
          {/* A. HVAC Energy Forecast / Home Thermostat Climate forecast */}
          {currentViewTab === "pricing" && (
            <div className="bg-[#09090b] rounded-3xl border border-white/10 p-5 flex flex-col gap-3.5 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/5 blur-3xl rounded-full pointer-events-none" />
              
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-widest text-[#10b981] flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-red-400 rounded-full animate-ping" />
                    Grid Pricing Schedule
                  </h3>
                  <p className="text-lg font-bold text-white tracking-tight mt-0.5">High Peak: 5 PM - 8 PM</p>
                </div>
                <span className="text-xs text-rose-400 font-mono bg-rose-950/55 p-1.5 rounded-lg border border-rose-800/40">+40% Rate Peak</span>
              </div>

              <div className="bg-slate-950/60 rounded-2xl p-4 border border-slate-900">
                <div className="flex justify-between text-xs mb-1 bg-trans">
                  <span className="text-slate-400">Current Forecast Phase:</span>
                  <span className="text-white font-mono font-bold">Stable</span>
                </div>
                <p className="text-xs text-slate-300 leading-normal mb-1.5">
                  The AI algorithm recommends cooling facilities or charging vehicles during the solar production peak from 1:30 PM to 4:00 PM.
                </p>
                <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-gradient-to-r from-emerald-500 to-cyan-400 h-full w-[70%]" />
                </div>
              </div>

              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400">Expected weather:</span>
                <span className="text-cyan-400 font-bold uppercase font-mono">Sunny, 78°F</span>
              </div>
            </div>
          )}

          {/* B. AI Recommendations Box & Budget status tracker */}
          <div className="bg-[#09090b] rounded-3xl border border-white/10 p-5 flex flex-col gap-4 shadow-2xl relative">
            
            <div className="flex items-center justify-between border-b border-white/5 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-emerald-400 animate-pulse" />
                <h3 className="text-xs font-semibold uppercase tracking-widest text-white">AI Recommendations</h3>
              </div>
              <button
                onClick={triggerForecastUpdate}
                disabled={isAnalyzing}
                className={`p-1.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 transition-all ${isAnalyzing ? 'animate-spin' : ''}`}
                title="Recalculate forecast arrays with latest inputs"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>

            {isAnalyzing ? (
              <div className="py-12 text-center text-slate-500 text-xs flex flex-col items-center justify-center gap-3">
                <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin" />
                <span>Interrogating Gemini model with smart grid sensors...</span>
              </div>
            ) : (
              <div className="space-y-3">
                
                {/* AI Executive summary */}
                <div className="p-3 bg-slate-950/50 rounded-xl border border-slate-800/40">
                  <p className="text-xs text-slate-300 italic font-medium leading-relaxed">
                    "{aiAnalysis.forecastSummary}"
                  </p>
                </div>

                {/* Suggestions items mapped fully to support mock & native APIs */}
                {aiAnalysis.suggestions && aiAnalysis.suggestions.map((s, index) => (
                  <div key={index} className="p-3 bg-white/5 border border-white/5 rounded-xl flex flex-col gap-1 hover:border-white/10 transition-colors">
                    <div className="flex justify-between text-[11px] font-bold text-emerald-400">
                      <span className="uppercase tracking-wider">{s.title}</span>
                      <span className="font-mono">-${s.costSaving.toFixed(2)} savings</span>
                    </div>
                    <p className="text-xs text-slate-300 mt-1 leading-normal">{s.description}</p>
                    <div className="flex justify-end mt-1">
                      <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded font-mono ${
                        s.impact === "High" ? "bg-red-950 text-red-400" : s.impact === "Medium" ? "bg-amber-950 text-amber-400" : "bg-emerald-950 text-emerald-400"
                      }`}>IMPACT: {s.impact}</span>
                    </div>
                  </div>
                ))}

                {/* Anomaly warnings fully displayed as requested */}
                {aiAnalysis.anomalies && aiAnalysis.anomalies.map((an, i) => (
                  <div key={i} className="p-3 bg-red-950/20 border border-red-900/40 rounded-xl flex gap-2.5">
                    <AlertTriangle className="w-5 h-5 text-red-400 shrink-0 mt-0.5 animate-pulse" />
                    <div className="text-xs">
                      <span className="font-bold text-slate-200 block">{an.roomOrDevice}: Anomaly Threat</span>
                      <p className="text-slate-300 leading-normal mt-0.5">{an.issue}</p>
                      <span className="text-[10px] text-cyan-400 font-medium block mt-1.5">REMEDY: {an.remedy}</span>
                    </div>
                  </div>
                ))}

              </div>
            )}

            {/* Budget status tracker suggest saves */}
            <div className="mt-auto flex flex-col gap-3 pt-4 border-t border-white/5">
              <div className="flex justify-between items-center text-xs">
                <div>
                  <span className="text-slate-400 font-semibold block">Monthly Budget Progress</span>
                  <span className="text-[10px] text-slate-500 font-mono">Based on $0.15 / kWh commercial average</span>
                </div>
                <div className="text-right">
                  <span className="text-white font-mono font-bold block">${budget.spentSoFar} / ${budget.targetMonthlyBudget}</span>
                  <span className="text-[10px] text-emerald-400 font-medium tracking-tight">Projected saves: ${budget.savingsThisMonth}</span>
                </div>
              </div>

              {/* Progress Slider */}
              <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden border border-slate-900">
                <div 
                  className={`h-full rounded-full transition-all duration-500 ${
                    (budget.spentSoFar / budget.targetMonthlyBudget) > 0.85 ? "bg-red-500" : "bg-emerald-500"
                  }`} 
                  style={{ width: `${(budget.spentSoFar / budget.targetMonthlyBudget) * 100}%` }}
                />
              </div>

              <div className="bg-slate-950/70 p-2.5 rounded-xl border border-slate-900">
                <label className="text-[10px] uppercase text-slate-500 font-bold block mb-1">Target Monthly Budget Limit</label>
                <div className="flex gap-2">
                  <input
                    type="range"
                    min={100}
                    max={5000}
                    step={50}
                    value={budget.targetMonthlyBudget}
                    onChange={(e) => handleBudgetChange(parseInt(e.target.value))}
                    className="w-full accent-emerald-500"
                  />
                  <span className="text-xs text-white font-mono font-bold shrink-0">${budget.targetMonthlyBudget}</span>
                </div>
              </div>
            </div>

          </div>

          {/* C. Live CoPilot Floating Widget toggle button */}
          <button
            onClick={() => setIsChatOpen(!isChatOpen)}
            className="w-full bg-gradient-to-r from-emerald-600 to-cyan-600 hover:from-emerald-500 hover:to-cyan-500 text-white font-semibold py-3 px-4 rounded-2xl text-xs uppercase tracking-widest transition-all shadow-lg active:scale-95 flex items-center justify-center gap-2"
          >
            <Sparkles className="w-4 h-4 animate-bounce" />
            {isChatOpen ? "Close AI Copilot Counsel" : "Consult Smart Advisory Copilot (Real Gemini)"}
          </button>

        </aside>

      </main>

      {/* 5. DYNAMIC REGISTER SENSOR MODAL */}
      {showAddSensorModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-md p-6 relative">
            <button
              onClick={() => setShowAddSensorModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-100"
            >
              <X className="w-5 h-5" />
            </button>

            <h4 className="text-lg font-bold text-white mb-1">Register New Telemetry Sensor Node</h4>
            <p className="text-xs text-slate-500 mb-5">Deploy standard or custom smart meter physical adapters to live streaming arrays.</p>

            <form onSubmit={handleAddSensorSubmit} className="space-y-4">
              <div>
                <label className="text-[10px] text-slate-400 uppercase font-bold block mb-1">Sensor Tag Brand Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Server Rack C Pyrometer"
                  value={newSensor.name}
                  onChange={(e) => setNewSensor(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-cyan-500 font-sans"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] text-slate-400 uppercase font-bold block mb-1">Data Stream Category</label>
                  <select
                    value={newSensor.type}
                    onChange={(e) => {
                      const type = e.target.value as SmartSensor["type"];
                      const unit = type === "temperature" ? "°F" : type === "lighting" ? "lux" : type === "power" ? "kW" : "CFM";
                      setNewSensor(prev => ({ ...prev, type, unit }));
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white uppercase font-mono"
                  >
                    <option value="power">Power Draw (kW)</option>
                    <option value="temperature">Thermistor (°F)</option>
                    <option value="lighting">Photometer Lux</option>
                    <option value="hvac">Ventilation (CFM)</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] text-slate-400 uppercase font-bold block mb-1">Target Location Zone</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Kitchen Range or Level 3"
                    value={newSensor.location}
                    onChange={(e) => setNewSensor(prev => ({ ...prev, location: e.target.value }))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-cyan-500"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] text-slate-400 uppercase font-bold block mb-1">Initial Telemetical Power Reading ({newSensor.unit})</label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={newSensor.reading}
                  onChange={(e) => setNewSensor(prev => ({ ...prev, reading: parseFloat(e.target.value) }))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-cyan-500 font-mono"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-cyan-600 text-white font-semibold text-xs uppercase tracking-widest transition-all"
              >
                Validate & Deploy Online
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 6. AI COPILOT CHAT PANEL (SIDE SLIDE-OUT) */}
      {isChatOpen && (
        <div className="fixed inset-y-0 right-0 z-50 w-full sm:w-96 bg-slate-950/95 border-l border-slate-800 shadow-2xl flex flex-col justify-between backdrop-blur-xl animate-slide-in">
          
          <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <div>
                <h4 className="text-xs font-bold text-white uppercase tracking-wider">Smart Thermal Advisory Copilot</h4>
                <p className="text-[9px] text-slate-400 font-mono">Gemini-3.5-Flash Active Counsel</p>
              </div>
            </div>
            <button
              onClick={() => setIsChatOpen(false)}
              className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Conversational Screen */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {chatMessages.map((msg, index) => (
              <div key={index} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`p-3 rounded-2xl max-w-[85%] text-xs leading-relaxed ${
                  msg.role === "user" 
                    ? "bg-cyan-900/60 text-cyan-100 rounded-tr-none border border-cyan-800/60" 
                    : "bg-slate-900 border border-slate-800 text-slate-200 rounded-tl-none whitespace-pre-wrap"
                }`}>
                  {msg.content}
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-slate-900 border border-slate-800 p-3 rounded-2xl rounded-tl-none text-xs text-slate-400 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  <span className="text-[10px] italic">Interrogating building parameters...</span>
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Quick Guidance Labels */}
          <div className="p-2 bg-slate-900/20 border-t border-slate-900/60 flex flex-wrap gap-1.5 px-3">
            <button 
              onClick={() => setChatMessage("How can I minimize residential HVAC heating costs?")}
              className="px-2 py-1 text-[10px] bg-slate-900 hover:bg-slate-850 rounded border border-slate-800/80 text-slate-400 hover:text-slate-200"
            >
              HVAC tips
            </button>
            <button 
              onClick={() => setChatMessage("Suggest automatic schedule tweaks for our EV Smart charger.")}
              className="px-2 py-1 text-[10px] bg-slate-900 hover:bg-slate-850 rounded border border-slate-800/80 text-slate-400 hover:text-slate-200"
            >
              EV Charging schedule
            </button>
            <button 
              onClick={() => setChatMessage("What is causing the server room temperature peaks?")}
              className="px-2 py-1 text-[10px] bg-slate-900 hover:bg-slate-850 rounded border border-slate-800/80 text-slate-400 hover:text-slate-200"
            >
              Server Peaks
            </button>
          </div>

          <form onSubmit={handleSendChatMessage} className="p-3 bg-slate-905 border-t border-slate-900 flex gap-2">
            <input
              type="text"
              required
              placeholder="Ask energy assistant..."
              value={chatMessage}
              onChange={(e) => setChatMessage(e.target.value)}
              className="flex-1 bg-slate-900 border border-slate-800 rounded-xl p-2 px-3 text-xs text-white focus:outline-none focus:border-cyan-500 resize-none font-sans"
            />
            <button
              type="submit"
              className="p-2 px-3.5 bg-cyan-900/60 hover:bg-cyan-900 text-cyan-300 rounded-xl transition-all font-mono font-bold text-xs flex items-center justify-center"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>

        </div>
      )}

      {/* 6.5. DETAILED SENSOR TREND POPUP OVERLAY */}
      {selectedSensorForTrend && (() => {
        const trendData = generateSensorTrendData(selectedSensorForTrend);
        const sensorColor = 
          selectedSensorForTrend.type === "temperature" ? "#22d3ee" : // cyan
          selectedSensorForTrend.type === "lighting" ? "#fbbf24" :    // amber/yellow
          selectedSensorForTrend.type === "power" ? "#f43f5e" :       // rose
          "#10b981";                                                  // emerald (hvac/humidity)

        const sensorColorSub = 
          selectedSensorForTrend.type === "temperature" ? "text-cyan-400 font-mono" :
          selectedSensorForTrend.type === "lighting" ? "text-amber-400 font-mono" :
          selectedSensorForTrend.type === "power" ? "text-rose-400 font-mono" :
          "text-emerald-400 font-mono";

        return (
          <div 
            className="fixed inset-0 z-50 bg-[#020617]/85 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto"
            onClick={() => setSelectedSensorForTrend(null)}
          >
            <div 
              className="relative w-full max-w-2xl bg-[#09090b] border border-white/10 rounded-3xl p-6 shadow-2xl overflow-hidden transition-all scale-100"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Background accent radial blur glows */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/[0.03] blur-[100px] rounded-full pointer-events-none" />
              <div 
                className="absolute -top-10 -left-10 w-48 h-48 blur-[80px] rounded-full pointer-events-none"
                style={{ backgroundColor: `${sensorColor}0f` }}
              />

              {/* Close Button */}
              <button
                onClick={() => setSelectedSensorForTrend(null)}
                className="absolute top-5 right-5 p-1.5 rounded-full bg-white/5 border border-white/5 text-slate-400 hover:text-white transition-colors"
                title="Dismiss"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Header metadata row */}
              <div className="mb-4">
                <span className="text-[10px] font-mono tracking-widest uppercase text-slate-500 block">
                  Nodal Telemetry • ID: {selectedSensorForTrend.id}
                </span>
                <div className="flex items-center gap-2 mt-1 flex-wrap">
                  <h3 className="text-xl font-bold text-white tracking-tight">{selectedSensorForTrend.name}</h3>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                    selectedSensorForTrend.status === "online" 
                      ? "bg-emerald-950/60 text-emerald-400 border border-emerald-800/40" 
                      : "bg-slate-900 border border-slate-700 text-slate-400"
                  }`}>
                    {selectedSensorForTrend.status}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1 flex items-center gap-1.5">
                  <span className="text-slate-500 font-medium">Deployed Zone:</span> {selectedSensorForTrend.location}
                </p>
              </div>

              {/* Core Current Metric Highlights */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6 border-y border-white/5 py-4 bg-white/[0.01] rounded-2xl px-4">
                <div>
                  <span className="text-[10px] font-mono uppercase text-slate-500 block mb-0.5">Live Measurement</span>
                  <div className="flex items-baseline gap-1.5">
                    <span className={`text-2xl font-black ${sensorColorSub}`}>{selectedSensorForTrend.currentReading}</span>
                    <span className="text-xs text-slate-400">{selectedSensorForTrend.unit}</span>
                  </div>
                </div>
                <div>
                  <span className="text-[10px] font-mono uppercase text-slate-500 block mb-0.5">Power Cell Level</span>
                  <div className="flex items-center gap-1.5 pt-0.5">
                    <Battery className={`w-4 h-4 ${selectedSensorForTrend.batteryLevel < 20 ? "text-red-400 animate-pulse" : "text-emerald-500"}`} />
                    <span className="text-xs font-bold text-slate-300 font-mono">{selectedSensorForTrend.batteryLevel}%</span>
                    {selectedSensorForTrend.batteryLevel < 20 && (
                      <span className="text-[9px] text-red-400 font-semibold uppercase animate-pulse">Low</span>
                    )}
                  </div>
                </div>
                <div>
                  <span className="text-[10px] font-mono uppercase text-slate-500 block mb-0.5">Physical Category</span>
                  <span className="text-xs font-bold font-mono text-slate-300 uppercase block pt-0.5">{selectedSensorForTrend.type}</span>
                </div>
              </div>

              {/* Real 24h Trend Chart with Recharts */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-3 px-1">
                  <div>
                    <h4 className="text-xs font-bold text-slate-200">24-Hour Active Telemetry Timeline</h4>
                    <p className="text-[10px] text-slate-500">Continuous sampling historical trend and target comparison thresholds.</p>
                  </div>
                  <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/40 border border-cyan-800/30 px-2 py-0.5 rounded">
                    Interval: hourly
                  </span>
                </div>

                <div className="h-[200px] w-full bg-[#030712]/45 rounded-2xl border border-white/5 p-2 overflow-hidden">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={trendData} margin={{ top: 10, right: 10, left: -22, bottom: 0 }}>
                      <defs>
                        <linearGradient id="sensorTrendGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={sensorColor} stopOpacity={0.3}/>
                          <stop offset="95%" stopColor={sensorColor} stopOpacity={0.01}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity="0.3" />
                      <XAxis dataKey="time" stroke="#475569" fontSize={9} tickLine={false} />
                      <YAxis stroke="#475569" fontSize={9} tickLine={false} />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: "#020617", 
                          borderColor: "#334155", 
                          borderRadius: "12px", 
                          fontSize: 11,
                          color: "#f8fafc"
                        }} 
                      />
                      <Area 
                        name={`Telemetry (${selectedSensorForTrend.unit})`} 
                        type="monotone" 
                        dataKey="value" 
                        stroke={sensorColor} 
                        strokeWidth={2} 
                        fillOpacity={1} 
                        fill="url(#sensorTrendGrad)" 
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Descriptive context information & Download CSV button */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-white/5 pt-4 text-xs">
                <p className="text-slate-400 max-w-sm leading-relaxed">
                  Interactive calibration allows updating live metrics. Simulated historical patterns are calculated based on physical grid parameters.
                </p>
                <div className="flex gap-2.5 shrink-0 self-end sm:self-center">
                  <button
                    onClick={() => handleExportSensorCSV(selectedSensorForTrend, trendData)}
                    className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white font-semibold text-xs flex items-center gap-1.5 transition-colors active:scale-95"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export CSV Report
                  </button>
                  <button
                    onClick={() => setSelectedSensorForTrend(null)}
                    className="px-4 py-2 rounded-xl bg-slate-950 border border-white/10 text-slate-400 hover:text-white font-semibold text-xs transition-colors"
                  >
                    Close Dialog
                  </button>
                </div>
              </div>

            </div>
          </div>
        );
      })()}

      {/* 7. BOTTOM STATUS BAR (PRINT EXCLUDED) */}
      <footer className="h-11 bg-black/80 flex items-center justify-between px-6 sm:px-12 text-[10px] text-slate-500 font-mono tracking-wider uppercase border-t border-slate-950/60 print:hidden shrink-0">
        <div className="flex gap-4 sm:gap-6">
          <span className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
            System Live Status: Nominal
          </span>
          <span className="hidden md:flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full" />
            Satellite Weather Synced (Clear Sky)
          </span>
          <span className="hidden sm:flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 bg-yellow-400 rounded-full animate-pulse" />
            Solar Irradiance: {weather.solarIrradiance}%
          </span>
        </div>
        <div className="flex gap-4 sm:gap-6">
          <span>Encryption: AES-TLS-256</span>
          <span className="text-slate-400 hidden sm:inline">Refresh: real-time live telemetry stream</span>
        </div>
      </footer>

    </div>
  );
}
