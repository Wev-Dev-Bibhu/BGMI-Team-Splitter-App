import { useState, useEffect, useRef } from "react";

const COLORS = [
  { bg: "#B5D4F4", text: "#0C447C" },
  { bg: "#9FE1CB", text: "#085041" },
  { bg: "#FAC775", text: "#633806" },
  { bg: "#F5C4B3", text: "#712B13" },
  { bg: "#CECBF6", text: "#3C3489" },
  { bg: "#C0DD97", text: "#27500A" },
  { bg: "#F4C0D1", text: "#72243E" },
  { bg: "#D3D1C7", text: "#444441" },
];

const MAX_PLAYERS = 16;

function getInitials(name) {
  return name
    .trim()
    .split(/\s+/)
    .map((w) => w[0] || "")
    .join("")
    .toUpperCase()
    .slice(0, 2) || "?";
}

const Avatar = ({ name, index, size = 28 }) => {
  const color = COLORS[index % COLORS.length];
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: color.bg,
        color: color.text,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: size * 0.38,
        fontWeight: 600,
        flexShrink: 0,
        userSelect: "none",
      }}
    >
      {getInitials(name)}
    </div>
  );
}

const TeamSplitter = () => {
  const [players, setPlayers] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("team_splitter_players") || "[]");
    } catch {
      return [];
    }
  });
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [teams, setTeams] = useState(null);
  const inputRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem("team_splitter_players", JSON.stringify(players));
    } catch { }
  }, [players]);

  const addPlayer = () => {
    const name = input.trim();
    if (!name) return;
    if (players.length >= MAX_PLAYERS) {
      setError(`Maximum ${MAX_PLAYERS} players allowed.`);
      return;
    }
    if (players.some((p) => p.toLowerCase() === name.toLowerCase())) {
      setError("Player name already exists.");
      return;
    }
    setPlayers((prev) => [...prev, name]);
    setInput("");
    setError("");
    setTeams(null);
    inputRef.current?.focus();
  }

  const removePlayer = (index) => {
    setPlayers((prev) => prev.filter((_, i) => i !== index));
    setTeams(null);
    setError("");
  }

  const splitTeams = () => {
    if (players.length < 2) return;
    const shuffled = [...players].sort(() => Math.random() - 0.5);
    let oddOut = null;
    let pool = shuffled;
    if (shuffled.length % 2 !== 0) {
      const idx = Math.floor(Math.random() * shuffled.length);
      oddOut = shuffled[idx];
      pool = shuffled.filter((_, i) => i !== idx);
    }
    const mid = pool.length / 2;
    setTeams({
      team1: pool.slice(0, mid),
      team2: pool.slice(mid),
      oddOut,
    });
  }

  const clearAll = () => {
    setPlayers([]);
    setTeams(null);
    setError("");
    inputRef.current?.focus();
  }

  return (
    <div style={styles.page}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>Team Splitter</h1>
          <p style={styles.subtitle}>Add up to {MAX_PLAYERS} players and split into random teams.</p>
        </div>
        {players.length > 0 && (
          <button style={styles.clearBtn} onClick={clearAll}>
            Clear all
          </button>
        )}
      </div>

      {/* Add Player */}
      <div style={styles.addRow}>
        <input
          ref={inputRef}
          style={{
            ...styles.input,
            ...(error ? styles.inputError : {}),
          }}
          type="text"
          placeholder="Enter player name..."
          value={input}
          maxLength={24}
          onChange={(e) => {
            setInput(e.target.value);
            setError("");
          }}
          onKeyDown={(e) => e.key === "Enter" && addPlayer()}
        />
        <button
          style={{
            ...styles.addBtn,
            ...(players.length >= MAX_PLAYERS ? styles.addBtnDisabled : {}),
          }}
          onClick={addPlayer}
          disabled={players.length >= MAX_PLAYERS}
        >
          Add Player
        </button>
      </div>

      {error && <p style={styles.errorText}>{error}</p>}

      {/* Counter */}
      <div style={styles.counter}>
        <span style={styles.counterNum}>{players.length}</span>
        <span style={styles.counterMuted}> / {MAX_PLAYERS} players</span>
      </div>

      {/* Players Grid */}
      {players.length === 0 ? (
        <div style={styles.emptyState}>
          <div style={styles.emptyIcon}>👥</div>
          <p style={styles.emptyText}>No players yet. Add some above!</p>
        </div>
      ) : (
        <div style={styles.playerGrid}>
          {players.map((name, i) => (
            <div key={i} style={styles.playerChip}>
              <Avatar name={name} index={i} size={28} />
              <span style={styles.playerName} title={name}>{name}</span>
              <button
                style={styles.delBtn}
                onClick={() => removePlayer(i)}
                title="Remove player"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Split Button */}
      <button
        style={{
          ...styles.splitBtn,
          ...(players.length < 2 ? styles.splitBtnDisabled : {}),
        }}
        onClick={splitTeams}
        disabled={players.length < 2}
      >
        🎲 Random Split
      </button>

      {/* Results */}
      {teams && (
        <div style={styles.results}>
          <div style={styles.divider} />

          <div style={styles.teamsGrid}>
            {/* Team 1 */}
            <div style={{ ...styles.teamCard, borderTop: "3px solid #378ADD" }}>
              <div style={{ ...styles.teamLabel, color: "#185FA5" }}>
                Team 1 · {teams.team1.length} players
              </div>
              {teams.team1.map((name, i) => (
                <div key={i} style={styles.teamMember}>
                  <Avatar name={name} index={players.indexOf(name)} size={26} />
                  <span style={styles.memberName}>{name}</span>
                </div>
              ))}
            </div>

            {/* Team 2 */}
            <div style={{ ...styles.teamCard, borderTop: "3px solid #1D9E75" }}>
              <div style={{ ...styles.teamLabel, color: "#0F6E56" }}>
                Team 2 · {teams.team2.length} players
              </div>
              {teams.team2.map((name, i) => (
                <div key={i} style={styles.teamMember}>
                  <Avatar name={name} index={players.indexOf(name)} size={26} />
                  <span style={styles.memberName}>{name}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Odd One Out */}
          {teams.oddOut && (
            <div style={styles.oddCard}>
              <Avatar name={teams.oddOut} index={players.indexOf(teams.oddOut)} size={40} />
              <div>
                <div style={styles.oddLabel}>Odd One Out</div>
                <div style={styles.oddName}>{teams.oddOut}</div>
                <span style={styles.oddBadge}>Sitting this round out</span>
              </div>
            </div>
          )}

          <button style={styles.reshuffleBtn} onClick={splitTeams}>
            🔀 Reshuffle
          </button>
        </div>
      )}
    </div>
  );
}

const styles = {
  page: {
    fontFamily: "'Segoe UI', system-ui, sans-serif",
    maxWidth: 640,
    margin: "0 auto",
    padding: "2rem 1.5rem",
    color: "#1a1a1a",
    minHeight: "100vh",
    background: "#f9f9f7",
  },
  header: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: "1.5rem",
  },
  title: {
    fontSize: 26,
    fontWeight: 700,
    margin: 0,
    letterSpacing: "-0.5px",
  },
  subtitle: {
    fontSize: 14,
    color: "#666",
    marginTop: 4,
    marginBottom: 0,
  },
  clearBtn: {
    background: "transparent",
    border: "1px solid #ddd",
    borderRadius: 8,
    padding: "6px 14px",
    fontSize: 13,
    color: "#888",
    cursor: "pointer",
    flexShrink: 0,
    marginTop: 4,
  },
  addRow: {
    display: "flex",
    gap: 8,
    marginBottom: 6,
  },
  input: {
    flex: 1,
    height: 40,
    border: "1.5px solid #e0e0e0",
    borderRadius: 10,
    padding: "0 14px",
    fontSize: 14,
    background: "#fff",
    color: "#1a1a1a",
    outline: "none",
    transition: "border-color 0.15s",
  },
  inputError: {
    borderColor: "#E24B4A",
  },
  addBtn: {
    height: 40,
    padding: "0 18px",
    borderRadius: 10,
    border: "none",
    background: "#1a1a1a",
    color: "#fff",
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
    whiteSpace: "nowrap",
    transition: "opacity 0.15s",
  },
  addBtnDisabled: {
    opacity: 0.4,
    cursor: "not-allowed",
  },
  errorText: {
    fontSize: 13,
    color: "#E24B4A",
    marginBottom: 8,
    marginTop: 2,
  },
  counter: {
    fontSize: 13,
    marginBottom: 12,
  },
  counterNum: {
    fontWeight: 700,
    fontSize: 14,
  },
  counterMuted: {
    color: "#888",
  },
  emptyState: {
    textAlign: "center",
    padding: "2.5rem 0",
    background: "#fff",
    borderRadius: 14,
    border: "1.5px dashed #e0e0e0",
    marginBottom: "1.5rem",
  },
  emptyIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    color: "#999",
    margin: 0,
  },
  playerGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))",
    gap: 8,
    marginBottom: "1.5rem",
  },
  playerChip: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    background: "#fff",
    border: "1px solid #ebebeb",
    borderRadius: 10,
    padding: "7px 10px",
    fontSize: 13,
    transition: "box-shadow 0.12s",
  },
  playerName: {
    flex: 1,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
    fontWeight: 500,
  },
  delBtn: {
    width: 20,
    height: 20,
    borderRadius: "50%",
    border: "none",
    background: "transparent",
    color: "#bbb",
    cursor: "pointer",
    fontSize: 12,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    padding: 0,
    lineHeight: 1,
    transition: "color 0.1s, background 0.1s",
  },
  splitBtn: {
    width: "100%",
    height: 46,
    borderRadius: 12,
    border: "none",
    background: "#1a1a1a",
    color: "#fff",
    fontSize: 15,
    fontWeight: 700,
    cursor: "pointer",
    letterSpacing: "0.02em",
    transition: "opacity 0.15s, transform 0.1s",
  },
  splitBtnDisabled: {
    opacity: 0.35,
    cursor: "not-allowed",
  },
  results: {
    marginTop: 4,
  },
  divider: {
    borderTop: "1px solid #e8e8e8",
    margin: "1.5rem 0",
  },
  teamsGrid: {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: 12,
  },
  teamCard: {
    background: "#fff",
    border: "1px solid #ebebeb",
    borderRadius: 14,
    padding: "1rem 1.1rem",
  },
  teamLabel: {
    fontSize: 13,
    fontWeight: 700,
    marginBottom: 10,
    letterSpacing: "0.01em",
    textTransform: "uppercase",
    fontSize: 11,
  },
  teamMember: {
    display: "flex",
    alignItems: "center",
    gap: 8,
    padding: "5px 0",
    borderBottom: "1px solid #f2f2f2",
    fontSize: 13,
  },
  memberName: {
    fontWeight: 500,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },
  oddCard: {
    marginTop: 12,
    background: "#fff",
    border: "1px solid #ebebeb",
    borderTop: "3px solid #BA7517",
    borderRadius: 14,
    padding: "1rem 1.25rem",
    display: "flex",
    alignItems: "center",
    gap: 14,
  },
  oddLabel: {
    fontSize: 11,
    fontWeight: 700,
    color: "#854F0B",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    marginBottom: 2,
  },
  oddName: {
    fontSize: 15,
    fontWeight: 600,
    color: "#1a1a1a",
    marginBottom: 4,
  },
  oddBadge: {
    fontSize: 11,
    background: "#FAEEDA",
    color: "#854F0B",
    borderRadius: 6,
    padding: "2px 8px",
    fontWeight: 500,
  },
  reshuffleBtn: {
    width: "100%",
    height: 40,
    marginTop: 12,
    borderRadius: 10,
    border: "1.5px solid #e0e0e0",
    background: "#fff",
    color: "#444",
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
    transition: "background 0.12s",
  },
};

export default TeamSplitter;