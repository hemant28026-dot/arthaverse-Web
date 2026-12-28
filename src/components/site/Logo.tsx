import { Link } from "@tanstack/react-router";
import mark from "@/assets/arthaverse-mark.png";
import { cn } from "@/lib/utils";

/** The original Arthaverse mark. */
export function Logo({
  className,
  onDark = false,
}: {
  className?: string;
  onDark?: boolean;
}) {
  return (
    <Link
      to="/"
      className={cn("flex items-center gap-3", className)}
      aria-label="Arthaverse Financial Services home"
    >
      <img
        src={mark}
        alt="Arthaverse Financial Services logo"
        width={48}
        height={48}
        className="size-12 shrink-0 rounded-full bg-white p-1 object-contain ring-1 ring-border"
      />
      <span className="min-w-0 leading-tight">
        <span
          className={cn(
            "block font-display text-xl font-semibold",
            onDark ? "text-primary-foreground" : "text-primary"
          )}
        >
          Arthaverse
        </span>
        <span
          className={cn(
            "block text-xs font-medium tracking-[0.18em] uppercase",
            onDark ? "text-gold" : "text-muted-foreground"
          )}
        >
          Financial Services
        </span>
      </span>
    </Link>
  );
}