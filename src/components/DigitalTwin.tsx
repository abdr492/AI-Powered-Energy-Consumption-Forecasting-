import React, { useState, useRef } from "react";
import { RoomZone, SmartSensor } from "../types";
import { 
  Flame, 
  Wind, 
  Zap, 
  Thermometer, 
  Users, 
  Lightbulb, 
  Settings, 
  Check, 
  ShieldAlert,
  ArrowRight,
  Sparkles,
  Info,
  TrendingUp,
  TrendingDown,
  Minus,
  Battery,
  AlertTriangle
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface DigitalTwinProps {
  rooms: RoomZone[];
  onRoomUpdate: (updatedRoom: RoomZone) => void;
  sensors: SmartSensor[];
  onSensorClick?: (sensor: SmartSensor) => void;
}

export default function DigitalTwin({ rooms, onRoomUpdate, sensors, onSensorClick }: DigitalTwinProps) {
  const [selectedFloor, setSelectedFloor] = useState<number | "all">("all");
  const [activeLayer, setActiveLayer] = useState<"thermal" | "airflow" | "lighting">("thermal");

  // Keep track of previous sensor readings to calculate dynamic trends
  const prevReadingsRef = useRef<Record<string, number>>({});
  const lastTrendRef = useRef<Record<string, "up" | "down" | "stable">>({});

  // Compute a persistent initial trend or track actual live update deltas
  const getSensorTrend = (sId: string, currentVal: number): "up" | "down" | "stable" => {
    const prevVal = prevReadingsRef.current[sId];
    prevReadingsRef.current[sId] = currentVal;
    
    if (prevVal !== undefined) {
      if (currentVal > prevVal) {
        lastTrendRef.current[sId] = "up";
        return "up";
      }
      if (currentVal < prevVal) {
        lastTrendRef.current[sId] = "down";
        return "down";
      }
      return lastTrendRef.current[sId] || "stable";
    }
    
    if (!lastTrendRef.current[sId]) {
      let hash = 0;
      for (let i = 0; i < sId.length; i++) {
        hash = sId.charCodeAt(i) + ((hash << 5) - hash);
      }
      lastTrendRef.current[sId] = hash % 3 === 0 ? "up" : hash % 3 === 1 ? "down" : "stable";
    }
    
    return lastTrendRef.current[sId];
  };
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>("r1"); // Default to Server Room first

  const selectedRoom = rooms.find(r => r.id === selectedRoomId);

  // Filter rooms based on Floor Selection
  const filteredRooms = rooms.filter(
    r => selectedFloor === "all" || r.floor === selectedFloor
  );

  // Group rooms by Floor for Stacked Deck view
  const floors = [3, 2, 1];

  const handleRoomClick = (id: string) => {
    setSelectedRoomId(id);
  };

  const handleEcoToggle = (room: RoomZone) => {
    const isEcoNow = room.targetTemp >= 74;
    const newTargetTemp = isEcoNow ? 69 : 74; // High temperature for eco cooling mode
    const newLoad = isEcoNow ? room.predictedLoad * 1.25 : room.predictedLoad * 0.75;
    const newStatus = isEcoNow ? "high" : "low";

    onRoomUpdate({
      ...room,
      targetTemp: newTargetTemp,
      predictedLoad: parseFloat(newLoad.toFixed(1)),
      energyStatus: newStatus as "high" | "medium" | "low",
    });
  };

  const handleTempAdjust = (room: RoomZone, change: number) => {
    const newTarget = Math.max(62, Math.min(82, room.targetTemp + change));
    // Each degree higher saves space cooling energy roughly
    const loadFactor = 1 - (newTarget - 68) * 0.05; 
    const baseRoomLoads: Record<string, number> = { r1: 18.2, r2: 5.4, r3: 8.8, r4: 4.2, r5: 3.1, r6: 2.8 };
    const baseLoad = baseRoomLoads[room.id] || 5;
    const calculatedLoad = Math.max(1, baseLoad * loadFactor);
    
    let updatedStatus: "high" | "medium" | "low" = "medium";
    if (calculatedLoad > 10) updatedStatus = "high";
    else if (calculatedLoad < 4) updatedStatus = "low";

    onRoomUpdate({
      ...room,
      targetTemp: newTarget,
      predictedLoad: parseFloat(calculatedLoad.toFixed(1)),
      energyStatus: updatedStatus,
    });
  };

  // Status Badge Helper
  const getStatusBadge = (status: "high" | "medium" | "low") => {
    switch (status) {
      case "high":
        return <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-red-950/80 text-red-400 border border-red-800/60 inline-flex items-center gap-1"><Flame className="w-3 h-3 animate-pulse" /> Critical Load</span>;
      case "medium":
        return <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-950/80 text-amber-400 border border-amber-800/60 inline-flex items-center gap-1"><Zap className="w-3 h-3" /> Nominal Load</span>;
      case "low":
        return <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-950/80 text-emerald-400 border border-emerald-800/60 inline-flex items-center gap-1"><Check className="w-3 h-3" /> Eco Safe</span>;
    }
  };

  // Color mappings for heat maps
  const getLayerColor = (room: RoomZone) => {
    if (activeLayer === "thermal") {
      switch (room.energyStatus) {
        case "high": return "fill-red-500/30 stroke-red-500 hover:fill-red-500/40";
        case "medium": return "fill-amber-500/20 stroke-amber-500 hover:fill-amber-500/30";
        case "low": return "fill-emerald-500/20 stroke-emerald-500 hover:fill-emerald-500/30";
      }
    } else if (activeLayer === "airflow") {
      // Ventilation Layer colors (Wind speed indicator)
      return "fill-cyan-500/25 stroke-cyan-400 hover:fill-cyan-500/35";
    } else {
      // Lighting layer colors (Yellow luminescence)
      return room.occupancy > 0 
        ? "fill-yellow-500/25 stroke-yellow-400 hover:fill-yellow-500/35" 
        : "fill-slate-800/30 stroke-slate-600 hover:fill-slate-700/40";
    }
  };

  return (
    <div id="digital-twin-dashboard" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      
      {/* LEFT: Isometric SVG Interactive Architectural Model */}
      <div id="isometric-floorplan-container" className="lg:col-span-8 bg-slate-900/40 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-4 sm:p-6 flex flex-col justify-between relative overflow-hidden h-[540px] sm:h-[620px]">
        {/* Abstract Background Grid */}
        <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] opacity-30 pointer-events-none" />
        
        {/* Hologram Overlay Accents */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/5 blur-[100px] rounded-full pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-80 h-80 bg-red-500/5 blur-[120px] rounded-full pointer-events-none" />

        {/* Dashboard Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 z-10">
          <div>
            <div className="flex items-center gap-1.5 text-xs text-cyan-400 font-mono tracking-widest uppercase mb-1">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
              Dynamic Building Twin
            </div>
            <h3 className="text-xl font-bold text-white font-sans tracking-tight">Multi-Story Thermal Orthographic Projection</h3>
          </div>

          {/* Layer Selector */}
          <div className="flex bg-slate-950/80 p-1 rounded-xl border border-slate-800/80 self-start sm:self-center">
            <button
              onClick={() => setActiveLayer("thermal")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all inline-flex items-center gap-1.5 ${
                activeLayer === "thermal" 
                  ? "bg-slate-800 text-red-400 shadow-sm border border-slate-700/60" 
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              Thermal
            </button>
            <button
              onClick={() => setActiveLayer("airflow")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all inline-flex items-center gap-1.5 ${
                activeLayer === "airflow" 
                  ? "bg-slate-800 text-cyan-400 shadow-sm border border-slate-700/60" 
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Wind className="w-3.5 h-3.5" />
              Airflow
            </button>
            <button
              onClick={() => setActiveLayer("lighting")}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all inline-flex items-center gap-1.5 ${
                activeLayer === "lighting" 
                  ? "bg-slate-800 text-yellow-400 hover:text-yellow-300 shadow-sm border border-slate-700/60" 
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              <Lightbulb className="w-3.5 h-3.5" />
              Lumen
            </button>
          </div>
        </div>

        {/* Level Controls & Filter */}
        <div className="flex flex-wrap gap-2 mt-4 z-10">
          <button
            onClick={() => setSelectedFloor("all")}
            className={`px-3 py-1 rounded-lg text-xs font-mono border transition-all ${
              selectedFloor === "all"
                ? "bg-cyan-950/60 text-cyan-400 border-cyan-800"
                : "bg-slate-900/60 text-slate-400 border-slate-800 hover:text-slate-300"
            }`}
          >
            All Floors Stacked
          </button>
          {floors.map(f => (
            <button
              key={f}
              onClick={() => setSelectedFloor(f)}
              className={`px-3 py-1 rounded-lg text-xs font-mono border transition-all ${
                selectedFloor === f
                  ? "bg-cyan-950/60 text-cyan-400 border-cyan-800"
                  : "bg-slate-900/60 text-slate-400 border-slate-800 hover:text-slate-300"
              }`}
            >
              L{f}: {f === 3 ? "Tech Servers" : f === 2 ? "Collaborative" : "Lobby Reception"}
            </button>
          ))}
        </div>

        {/* Interactive SVG Projection Screen */}
        <div className="flex-1 flex items-center justify-center min-h-[300px] relative">
          <svg
            viewBox="0 0 800 500"
            className="w-full max-h-[440px] drop-shadow-[0_20px_50px_rgba(0,0,0,0.8)] cursor-pointer select-none"
          >
            {/* Grid base */}
            <path d="M 150 400 L 400 275 L 650 400 L 400 525 Z" fill="none" stroke="#334155" strokeWidth="0.8" opacity="0.3" strokeDasharray="3,3" />

            {/* LEVEL 1: LOBBY & RECEPTION (Offset: DX=0, DY=140) */}
            {(selectedFloor === "all" || selectedFloor === 1) && (
              <g transform="translate(0, 140)" className="transition-all duration-500">
                {/* Floor shadow */}
                <path d="M 220 280 L 400 190 L 580 280 L 400 370 Z" fill="none" stroke="#1e293b" strokeWidth="3" opacity="0.2" />
                
                {/* Lobby / Guest Lounge (r5) */}
                <path
                  d="M 220 280 L 400 190 L 400 280 L 310 325 Z"
                  className={`transition-all duration-300 stroke-2 outline-none ${getLayerColor(rooms[4])}`}
                  onClick={() => handleRoomClick("r5")}
                />
                
                {/* Cafeteria / Smart Lounge (r6) */}
                <path
                  d="M 400 190 L 580 280 L 490 325 L 400 280 Z"
                  className={`transition-all duration-300 stroke-2 outline-none ${getLayerColor(rooms[5])}`}
                  onClick={() => handleRoomClick("r6")}
                />

                {/* Grid wireframe boundary */}
                <path d="M 220 280 L 400 190 L 580 280 L 400 370 Z" fill="none" stroke="#475569" strokeWidth="1.5" strokeDasharray="4,4" />

                {/* Level tags */}
                <text x="360" y="340" fill="#64748b" className="font-mono text-[10px] tracking-wider uppercase font-bold">L1: Lounge Hub</text>
                
                {/* Highlights */}
                {selectedRoomId === "r5" && <circle cx="330" cy="260" r="4" className="fill-cyan-400 animate-ping" />}
                {selectedRoomId === "r6" && <circle cx="470" cy="260" r="4" className="fill-cyan-400 animate-ping" />}
              </g>
            )}

            {/* LEVEL 2: COLLABORATIVE SPACE (Offset: DX=0, DY=20) */}
            {(selectedFloor === "all" || selectedFloor === 2) && (
              <g id="g_twin_level2" transform="translate(0, 20)" className="transition-all duration-500">
                {/* Open Hub Area East (r3) */}
                <path
                  d="M 220 280 L 400 190 L 400 280 L 310 325 Z"
                  className={`transition-all duration-300 stroke-2 outline-none ${getLayerColor(rooms[2])}`}
                  onClick={() => handleRoomClick("r3")}
                />
                
                {/* Executive Meeting Boardrooms (r4) */}
                <path
                  d="M 400 190 L 580 280 L 490 325 L 400 280 Z"
                  className={`transition-all duration-300 stroke-2 outline-none ${getLayerColor(rooms[3])}`}
                  onClick={() => handleRoomClick("r4")}
                />

                <path d="M 220 280 L 400 190 L 580 280 L 400 370 Z" fill="none" stroke="#475569" strokeWidth="1.5" strokeDasharray="4,4" />
                <text x="360" y="340" fill="#64748b" className="font-mono text-[10px] tracking-wider uppercase font-bold">L2: Workspace</text>
                
                {selectedRoomId === "r3" && <circle cx="330" cy="260" r="4" className="fill-cyan-400 animate-ping" />}
                {selectedRoomId === "r4" && <circle cx="470" cy="260" r="4" className="fill-cyan-400 animate-ping" />}
              </g>
            )}

            {/* LEVEL 3: SERVER COMPLEX & COMPUTING (Offset: DX=0, DY=-100) */}
            {(selectedFloor === "all" || selectedFloor === 3) && (
              <g id="g_twin_level3" transform="translate(0, -100)" className="transition-all duration-500">
                {/* HPC Server Room (r1) */}
                <path
                  d="M 220 280 L 400 190 L 400 280 L 310 325 Z"
                  className={`transition-all duration-300 stroke-2 outline-none ${getLayerColor(rooms[0])}`}
                  onClick={() => handleRoomClick("r1")}
                />
                
                {/* Development Lab (r2) */}
                <path
                  d="M 400 190 L 580 280 L 490 325 L 400 280 Z"
                  className={`transition-all duration-300 stroke-2 outline-none ${getLayerColor(rooms[1])}`}
                  onClick={() => handleRoomClick("r2")}
                />

                <path d="M 220 280 L 400 190 L 580 280 L 400 370 Z" fill="none" stroke="#475569" strokeWidth="1.5" strokeDasharray="4,4" />
                <text x="360" y="340" fill="#64748b" className="font-mono text-[10px] tracking-wider uppercase font-bold">L3: Cloud Servers</text>
                
                {selectedRoomId === "r1" && <circle cx="330" cy="260" r="4" className="fill-cyan-400 animate-ping" />}
                {selectedRoomId === "r2" && <circle cx="470" cy="260" r="4" className="fill-cyan-400 animate-ping" />}
              </g>
            )}

            {/* ROOFTOP ENERGY PLATES (Only visible when view is consolidated) */}
            {selectedFloor === "all" && (
              <g id="g_twin_roof" transform="translate(0, -180)" className="transition-all duration-700 opacity-80">
                {/* Solar Plates overlay */}
                <path
                  d="M 220 280 L 400 190 L 580 280 L 400 370 Z"
                  className="fill-cyan-500/10 stroke-cyan-400/50 stroke-1 hover:fill-cyan-500/20"
                />
                <circle cx="400" cy="280" r="8" className="fill-cyan-400/20 stroke-cyan-400 stroke-1" />
                <line x1="400" y1="280" x2="360" y2="240" className="stroke-cyan-400/60 stroke-1" />
                <line x1="400" y1="280" x2="440" y2="240" className="stroke-cyan-400/60 stroke-1" />
                <line x1="400" y1="280" x2="400" y2="340" className="stroke-cyan-400/60 stroke-1" />

                <text x="355" y="345" fill="#22d3ee" className="font-mono text-[9px] tracking-wider uppercase font-bold">Rooftop Solar Rig</text>
              </g>
            )}
          </svg>

          {/* Quick HUD legend overlay */}
          <div className="absolute bottom-2 left-2 bg-slate-950/80 rounded-lg p-2.5 border border-slate-800/80 flex flex-col gap-1 text-[10px] sm:text-xs">
            <span className="text-slate-400 font-mono">HEATMAP CODE:</span>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-sm bg-red-500/40 border border-red-500" />
              <span className="text-slate-200">Peak Demand {activeLayer === "thermal" ? "(>10 kW)" : activeLayer === "airflow" ? "(Cooling Max)" : "(Lamps Full)"}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-sm bg-amber-500/30 border border-amber-500" />
              <span className="text-slate-200">Medium</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500/30 border border-emerald-500" />
              <span className="text-slate-200">Eco-Shed</span>
            </div>
          </div>

          <div className="absolute top-2 right-2 flex items-center gap-1 bg-slate-950/70 p-1.5 rounded text-[10px] text-slate-400 font-mono">
            <Info className="w-3.5 h-3.5" /> Hover/Click rooms below to tweak targets
          </div>
        </div>

        {/* Room List Horizontal Carousel (Quick Access) */}
        <div id="room-selection-strip" className="flex gap-2 overflow-x-auto pb-1 max-w-full">
          {rooms.map(r => (
            <button
              key={r.id}
              onClick={() => handleRoomClick(r.id)}
              className={`px-3 py-2 rounded-xl text-xs font-medium border text-nowrap transition-all ${
                selectedRoomId === r.id
                  ? "bg-slate-800 border-cyan-500 text-white shadow"
                  : "bg-slate-950/50 border-slate-800/80 text-slate-400 hover:text-slate-200"
              }`}
            >
              <div className="flex items-center gap-1.5">
                <span className={`w-2 h-2 rounded-full ${
                  r.energyStatus === "high" ? "bg-red-500" : r.energyStatus === "medium" ? "bg-amber-500" : "bg-emerald-500"
                }`} />
                {r.name}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* RIGHT: Real-time Context-Aware Control Node */}
      <div id="terminal-zone-control" className="lg:col-span-4 flex flex-col gap-6">
        
        {/* Active Zone Control Center Card */}
        <AnimatePresence mode="wait">
          {selectedRoom ? (
            <motion.div
              key={selectedRoom.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="bg-slate-900/40 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-5 relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/5 blur-3xl rounded-full pointer-events-none" />
              
              <div className="flex items-center justify-between mb-4">
                <div>
                  <span className="text-[10px] font-mono tracking-widest uppercase text-cyan-400">Zone Telemetry Terminal</span>
                  <h4 className="text-lg font-bold text-white tracking-tight">{selectedRoom.name}</h4>
                  <span className="text-xs text-slate-400">Level {selectedRoom.floor} Smart Allocation Zone</span>
                </div>
                {getStatusBadge(selectedRoom.energyStatus)}
              </div>

              {/* Status parameters grids */}
              <div className="grid grid-cols-2 gap-3 mb-5">
                <div className="bg-slate-950/60 rounded-xl p-3 border border-slate-800/60 flex flex-col justify-between">
                  <span className="text-[10px] text-slate-500 font-mono uppercase inline-flex items-center gap-1"><Thermometer className="w-3 h-3 text-slate-400" /> Temperature</span>
                  <div className="mt-1 flex items-baseline gap-1">
                    <span className="text-xl font-bold text-slate-100 font-mono">{selectedRoom.temperature}°</span>
                    <span className="text-xs text-slate-400">Fahrenheit</span>
                  </div>
                </div>
                <div className="bg-slate-950/60 rounded-xl p-3 border border-slate-800/60 flex flex-col justify-between">
                  <span className="text-[10px] text-slate-500 font-mono uppercase inline-flex items-center gap-1"><Users className="w-3 h-3 text-slate-400" /> Headcount</span>
                  <div className="mt-1 flex items-baseline gap-1">
                    <span className="text-xl font-bold text-slate-100 font-mono">{selectedRoom.occupancy}%</span>
                    <span className="text-xs text-slate-400">Occupancy</span>
                  </div>
                </div>
                <div className="bg-slate-950/60 rounded-xl p-3 border border-slate-800/60 flex flex-col justify-between">
                  <span className="text-[10px] text-slate-500 font-mono uppercase inline-flex items-center gap-1"><Zap className="w-3 h-3 text-slate-400" /> Power Demand</span>
                  <div className="mt-1 flex items-baseline gap-1">
                    <span className="text-xl font-bold text-cyan-400 font-mono">{selectedRoom.predictedLoad}</span>
                    <span className="text-xs text-cyan-400 font-mono">kW</span>
                  </div>
                </div>
                <div className="bg-slate-950/60 rounded-xl p-3 border border-slate-800/60 flex flex-col justify-between">
                  <span className="text-[10px] text-slate-500 font-mono uppercase inline-flex items-center gap-1"><Wind className="w-3 h-3 text-slate-400" /> Ventilation</span>
                  <div className="mt-1 flex items-baseline gap-1">
                    <span className="text-xl font-bold text-cyan-400 font-mono">{selectedRoom.id === "r1" ? "MAX" : "AUTO"}</span>
                    <span className="text-xs text-slate-400">Shedding</span>
                  </div>
                </div>
              </div>

              {/* Slider or adjustments panels */}
              <div className="bg-slate-950/40 rounded-xl p-4 border border-slate-800/80 mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-slate-300 font-medium">Target Cooling Setpoint</span>
                  <span className="text-sm font-bold text-cyan-400 font-mono">{selectedRoom.targetTemp}°F</span>
                </div>
                
                <div className="flex gap-2 justify-between">
                  <button
                    onClick={() => handleTempAdjust(selectedRoom, -1)}
                    className="flex-1 bg-slate-900 border border-slate-800 rounded-lg py-1.5 hover:bg-slate-800 text-slate-300 active:scale-95 transition-all font-mono font-bold text-lg"
                  >
                    -
                  </button>
                  <button
                    onClick={() => handleTempAdjust(selectedRoom, 1)}
                    className="flex-1 bg-slate-900 border border-slate-800 rounded-lg py-1.5 hover:bg-slate-800 text-slate-300 active:scale-95 transition-all font-mono font-bold text-lg"
                  >
                    +
                  </button>
                </div>
                <p className="text-[10px] text-slate-500 mt-2 leading-relaxed">
                  Adjusting cooling parameters forces immediate HVAC fan cycle adjustments, changing estimated grid loads.
                </p>
              </div>

              {/* Main Quick Action Eco Mode */}
              <button
                onClick={() => handleEcoToggle(selectedRoom)}
                className={`w-full font-medium py-2.5 rounded-xl text-xs transition-all flex items-center justify-center gap-2 ${
                  selectedRoom.targetTemp >= 74
                    ? "bg-emerald-950 text-emerald-400 border border-emerald-800 hover:bg-emerald-900/50"
                    : "bg-slate-950 text-slate-300 border border-slate-800 hover:bg-slate-900"
                }`}
              >
                <Sparkles className="w-4 h-4 animate-spin-slow" />
                {selectedRoom.targetTemp >= 74 ? "Eco Mode: Active (+74° Set)" : "Trigger AI Eco Peak Load-Shed"}
              </button>

            </motion.div>
          ) : (
            <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-800/85 rounded-2xl p-6 text-center text-slate-500">
              No Zone Selected. Hover or click an isometric block.
            </div>
          )}
        </AnimatePresence>

        {/* Live Ticker Feed of Zone Sensors */}
        <div className="bg-slate-900/40 backdrop-blur-xl border border-slate-800/80 rounded-2xl p-4 flex-1 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-white uppercase tracking-tight">Zone Telemetry Sensors</span>
            <span className="text-[9px] font-mono text-cyan-400 bg-cyan-950/50 border border-cyan-800 px-1.5 py-0.5 rounded">
              Synced: {sensors.filter(s => s.status === "online").length} ONLINE
            </span>
          </div>

          <div className="flex-1 overflow-y-auto max-h-[175px] space-y-2 pr-1 custom-scrollbar">
            {sensors.map(s => {
              const trend = getSensorTrend(s.id, s.currentReading);
              const isBatteryLow = s.batteryLevel < 20;
              return (
                <div 
                  key={s.id} 
                  onClick={() => {
                    const matchingRoom = rooms.find(r => r.name.toLowerCase().includes(s.location.toLowerCase()) || s.location.toLowerCase().includes(r.name.toLowerCase()));
                    if (matchingRoom) setSelectedRoomId(matchingRoom.id);
                    if (onSensorClick) onSensorClick(s);
                  }}
                  className={`bg-slate-950/40 hover:bg-slate-950/80 rounded-xl p-2 px-3 border flex items-center justify-between cursor-pointer transition-all ${
                    isBatteryLow 
                      ? "border-yellow-500/40 bg-yellow-500/[0.02] shadow-[0_0_12px_rgba(234,179,8,0.15)] hover:bg-yellow-500/[0.04]" 
                      : "border-slate-900/80"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className={`w-1.5 h-1.5 rounded-full ${s.status === "online" ? "bg-cyan-400 animate-pulse" : "bg-slate-600"}`} />
                    <div>
                      <p className="text-xs font-semibold text-slate-200">{s.name}</p>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-[10px] text-slate-500 mr-1">{s.location}</span>
                        {isBatteryLow ? (
                          <span className="inline-flex items-center gap-1 text-[10px] text-yellow-400 font-medium px-1.5 py-0.5 rounded bg-yellow-950/40 border border-yellow-500/20 animate-pulse">
                            <AlertTriangle className="w-3 h-3 text-yellow-400 shrink-0" />
                            Battery {s.batteryLevel}% (Low)
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[10px] text-slate-400">
                            <Battery className="w-3 h-3 text-emerald-500/70" />
                            {s.batteryLevel}%
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="text-right flex items-center gap-2 select-none">
                    <div className="flex flex-col items-end">
                      <div className="flex items-center gap-1.5 justify-end">
                        {trend === "up" ? (
                          <TrendingUp className="w-3.5 h-3.5 text-rose-400 shrink-0" title="Rising" />
                        ) : trend === "down" ? (
                          <TrendingDown className="w-3.5 h-3.5 text-emerald-400 shrink-0" title="Falling" />
                        ) : (
                          <Minus className="w-3.5 h-3.5 text-slate-500 shrink-0" title="Stable" />
                        )}
                        <p className="text-xs font-bold font-mono text-cyan-400">{s.currentReading} {s.unit}</p>
                      </div>
                      <p className="text-[9px] font-mono text-slate-500 uppercase">{s.type}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

    </div>
  );
}
