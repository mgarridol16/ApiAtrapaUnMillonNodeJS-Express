import React from "react";

const PREMIOS = [
  100, 200, 500, 1000, 2500, 5000, 10000, 50000, 100000, 1000000,
];

export default function Escalera({ ronda, premio }) {
  return (
    <ol className="escalera">
      {[...PREMIOS].reverse().map((importe, i) => {
        const numero = 10 - i;
        const clase =
          numero === ronda
            ? "actual"
            : importe <= premio
              ? "superado"
              : undefined;
        return (
          <li key={numero} className={clase}>
            <span>{numero}</span>
            <strong>
              {importe.toLocaleString("es-ES", {
                style: "currency",
                currency: "EUR",
                maximumFractionDigits: 0,
              })}
            </strong>
          </li>
        );
      })}
    </ol>
  );
}
