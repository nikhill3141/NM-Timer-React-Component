import { useState, useEffect, useRef, useCallback } from "react";
import "./App.css";

const PRESETS = [
  { label: "Focus", h: 0, m: 25, s: 0, color: "purple" },
  { label: "Short break", h: 0, m: 5, s: 0, color: "teal" },
  { label: "Long break", h: 0, m: 15, s: 0, color: "blue" },
  { label: "Nap", h: 0, m: 20, s: 0, color: "coral" },
];

function pad(n) {
  return String(n).padStart(2, "0");
}

function totalSeconds(h, m, s) {
  return h * 3600 + m * 60 + s;
}

export default function App() {
  const [hours, setHours] = useState(0);
  const [minutes, setMinutes] = useState(5);
  const [seconds, setSeconds] = useState(0);
  const [label, setLabel] = useState("My timer");
  const [remaining, setRemaining] = useState(null);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [laps, setLaps] = useState([]);
  const intervalRef = useRef(null);
  const startRef = useRef(null);

  const total = totalSeconds(hours, minutes, seconds);
  const progress =
    remaining !== null && total > 0 ? ((total - remaining) / total) * 100 : 0;

  const displayH = remaining !== null ? Math.floor(remaining / 3600) : hours;
  const displayM =
    remaining !== null ? Math.floor((remaining % 3600) / 60) : minutes;
  const displayS = remaining !== null ? remaining % 60 : seconds;

  const stop = useCallback(() => {
    clearInterval(intervalRef.current);
    setRunning(false);
  }, []);

  const tick = useCallback(() => {
    setRemaining((prev) => {
      if (prev <= 1) {
        clearInterval(intervalRef.current);
        setRunning(false);
        setFinished(true);
        return 0;
      }
      return prev - 1;
    });
  }, []);

  const start = () => {
    const t = remaining ?? total;
    if (t <= 0) return;
    if (remaining === null) setRemaining(t);
    setFinished(false);
    setRunning(true);
    startRef.current = Date.now();
    intervalRef.current = setInterval(tick, 1000);
  };

  const pause = () => stop();

  const reset = () => {
    stop();
    setRemaining(null);
    setFinished(false);
    setLaps([]);
  };

  const addLap = () => {
    if (remaining !== null) {
      setLaps((l) => [...l, { idx: l.length + 1, time: remaining }]);
    }
  };

  const applyPreset = (p) => {
    reset();
    setHours(p.h);
    setMinutes(p.m);
    setSeconds(p.s);
    setLabel(p.label);
  };

  useEffect(() => () => clearInterval(intervalRef.current), []);

  const pct = Math.round(progress);
  const circumference = 2 * Math.PI * 90;
  const strokeDash = circumference - (pct / 100) * circumference;

  return (
    <div className="app">
      <h1 className="app-title">Advanced timer</h1>

      <div className="presets">
        {PRESETS.map((p) => (
          <button
            key={p.label}
            className={`preset-btn preset-${p.color}`}
            onClick={() => applyPreset(p)}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="ring-wrap">
        <svg width="220" height="220" viewBox="0 0 220 220">
          <circle
            cx="110"
            cy="110"
            r="90"
            fill="none"
            stroke="#e0dff5"
            strokeWidth="10"
          />
          <circle
            cx="110"
            cy="110"
            r="90"
            fill="none"
            stroke={finished ? "#1D9E75" : "#7F77DD"}
            strokeWidth="10"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDash}
            transform="rotate(-90 110 110)"
            style={{ transition: "stroke-dashoffset 0.8s ease, stroke 0.4s" }}
          />
        </svg>
        <div className="ring-inner">
          <div className={`timer-display ${finished ? "finished" : ""}`}>
            {pad(displayH)}:{pad(displayM)}:{pad(displayS)}
          </div>
          <div className="timer-label">{label}</div>
          {remaining !== null && !finished && (
            <div className="pct-text">{pct}%</div>
          )}
          {finished && <div className="done-text">Done!</div>}
        </div>
      </div>

      {remaining === null && (
        <div className="inputs-row">
          <div className="time-input-group">
            <input
              type="number"
              min="0"
              max="99"
              value={hours}
              onChange={(e) => setHours(Math.max(0, +e.target.value))}
            />
            <label>hrs</label>
          </div>
          <span className="colon">:</span>
          <div className="time-input-group">
            <input
              type="number"
              min="0"
              max="59"
              value={minutes}
              onChange={(e) =>
                setMinutes(Math.min(59, Math.max(0, +e.target.value)))
              }
            />
            <label>min</label>
          </div>
          <span className="colon">:</span>
          <div className="time-input-group">
            <input
              type="number"
              min="0"
              max="59"
              value={seconds}
              onChange={(e) =>
                setSeconds(Math.min(59, Math.max(0, +e.target.value)))
              }
            />
            <label>sec</label>
          </div>
        </div>
      )}

      {remaining === null && (
        <input
          className="label-input"
          type="text"
          placeholder="Timer label…"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
        />
      )}

      <div className="controls">
        {!running ? (
          <button
            className="ctrl-btn btn-start"
            onClick={start}
            disabled={total === 0 && remaining === null}
          >
            {remaining !== null && !finished ? "Resume" : "Start"}
          </button>
        ) : (
          <button className="ctrl-btn btn-pause" onClick={pause}>
            Pause
          </button>
        )}
        {running && (
          <button className="ctrl-btn btn-lap" onClick={addLap}>
            Lap
          </button>
        )}
        {remaining !== null && (
          <button className="ctrl-btn btn-reset" onClick={reset}>
            Reset
          </button>
        )}
      </div>

      {laps.length > 0 && (
        <div className="laps">
          <div className="laps-title">Laps</div>
          {laps.map((l) => (
            <div key={l.idx} className="lap-row">
              <span className="lap-idx">#{l.idx}</span>
              <span className="lap-time">
                {pad(Math.floor(l.time / 3600))}:
                {pad(Math.floor((l.time % 3600) / 60))}:{pad(l.time % 60)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
