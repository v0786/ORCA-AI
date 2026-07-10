import type { ReactNode } from "react";

interface CardProps {
  title?: string;
  children: ReactNode;
}

export function Card({ title, children }: CardProps) {
  return (
    <section
      style={{
        padding: "1.25rem",
        borderRadius: "1rem",
        backgroundColor: "#ffffff",
        boxShadow: "0 10px 30px rgba(15, 23, 42, 0.08)",
        minWidth: 0
      }}
    >
      {title ? <h2 style={{ margin: "0 0 0.75rem", fontSize: "1.1rem" }}>{title}</h2> : null}
      {children}
    </section>
  );
}
