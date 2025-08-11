"use client";

import { Bar } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

type Props = {
  customers: { id: string; displayName: string; balance?: number }[];
};

export default function CustomersChart({ customers }: Props) {
  const labels = customers.map((c) => c.displayName ?? c.id).slice(0, 10);
  const balances = customers.map((c) => c.balance ?? 0).slice(0, 10);

  const data = {
    labels,
    datasets: [
      {
        label: "Saldo clienti",
        data: balances,
        backgroundColor: "rgba(54, 162, 235, 0.5)",
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: { position: "top" as const },
      title: { display: true, text: "Top 10 Saldi Clienti" },
    },
  };

  return <Bar options={options} data={data} />;
}


