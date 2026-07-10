export function Loader() {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "2rem" }}>
      <div style={{ display: "inline-flex", alignItems: "center", gap: "0.75rem" }}>
        <div
          style={{
            width: "1rem",
            height: "1rem",
            borderRadius: "50%",
            backgroundColor: "#0b69ff",
            animation: "loader-pulse 1s ease-in-out infinite"
          }}
        />
        <span>Loading...</span>
      </div>
      <style>{`@keyframes loader-pulse { 0%, 100% { opacity: 0.3; transform: scale(1); } 50% { opacity: 1; transform: scale(1.25); } }`}</style>
    </div>
  );
}
