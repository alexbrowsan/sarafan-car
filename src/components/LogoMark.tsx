export function LogoMark({ size = 72 }: { size?: number }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        background: "#23262B",
        color: "#81D8D0",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontFamily: "Unbounded, sans-serif",
        fontWeight: 700,
        fontSize: size * 0.28,
        letterSpacing: "-0.06em",
        flexShrink: 0,
      }}
    >
      SC
    </div>
  );
}

export function Wordmark() {
  return (
    <div
      className="font-display"
      style={{
        fontWeight: 600,
        letterSpacing: "0.12em",
        fontSize: 13,
        marginTop: 8,
      }}
    >
      SARAFAN CAR
    </div>
  );
}
