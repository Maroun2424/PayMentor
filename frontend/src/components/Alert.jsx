const typeStyles = {
  success: {
    background: "#ecfdf3",
    border: "1px solid #b7f7d3",
    color: "#0f5132",
  },
  error: {
    background: "#fef2f2",
    border: "1px solid #fecaca",
    color: "#991b1b",
  },
  info: {
    background: "#f1f5f9",
    border: "1px solid #cbd5f5",
    color: "#1e293b",
  },
};

export default function Alert({ type = "info", children }) {
  if (!children) return null;
  const style = typeStyles[type] || typeStyles.info;
  return (
    <div style={{ ...style, borderRadius: 12, padding: "10px 12px", marginTop: 10 }}>
      {children}
    </div>
  );
}
