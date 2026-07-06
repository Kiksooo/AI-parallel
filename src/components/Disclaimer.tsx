export function Disclaimer({
  className = "",
  variant = "light",
}: {
  className?: string;
  variant?: "light" | "dark";
}) {
  const styles =
    variant === "dark"
      ? "border-white/10 bg-white/5 text-white/50"
      : "border-accent/30 bg-accent/5 text-accent";

  return (
    <div
      className={`mx-auto max-w-lg border px-4 py-2 text-center text-[11px] tracking-wide uppercase ${styles} ${className}`}
      role="note"
      aria-label="Fiction disclaimer"
    >
      This is a fictional universe. You are an observer, not a participant.
    </div>
  );
}
