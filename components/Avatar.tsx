import { avatarTextColor, paletteFor } from "@/lib/colors";
import { initialsFor } from "@/lib/avatar";
import type { Theme } from "@/lib/types";

interface AvatarProps {
  name: string;
  idx: number;
  theme: Theme;
  size?: number;
}

/** Identité visuelle d'un professeur : initiales sur fond de sa couleur dédiée. */
export default function Avatar({ name, idx, theme, size = 28 }: AvatarProps) {
  const palette = paletteFor(idx, theme);

  return (
    <span
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        display: "grid",
        placeItems: "center",
        flex: "none",
        background: palette.dot,
        color: avatarTextColor(idx),
        fontSize: size * 0.4,
        fontWeight: 700,
        letterSpacing: "-.02em",
      }}
      aria-hidden
    >
      {initialsFor(name)}
    </span>
  );
}
