import type { ButtonHTMLAttributes, CSSProperties } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary";
}

const variantStyles: Record<NonNullable<ButtonProps["variant"]>, CSSProperties> = {
  primary: {
    backgroundColor: "#0b69ff",
    color: "white",
    border: "none"
  },
  secondary: {
    backgroundColor: "#f8fafc",
    color: "#0f172a",
    border: "1px solid #cbd5e1"
  }
};

export function Button({ variant = "primary", style, ...props }: ButtonProps) {
  return (
    <button
      type="button"
      style={{
        padding: "0.75rem 1rem",
        borderRadius: "0.75rem",
        fontWeight: 600,
        cursor: "pointer",
        transition: "background-color 0.2s ease",
        ...variantStyles[variant],
        ...style
      }}
      {...props}
    />
  );
}
