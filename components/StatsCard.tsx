interface StatsCardProps {
  label: string;
  value: string | number;
  sub?: string;
  color?: "default" | "green" | "amber" | "red";
}

const colorMap = {
  default: "bg-[#2E3A59] text-white",
  green: "bg-emerald-50 text-emerald-700",
  amber: "bg-amber-50 text-amber-700",
  red: "bg-red-50 text-red-700",
};

export default function StatsCard({ label, value, sub, color = "default" }: StatsCardProps) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5">
      <p className="text-xs font-medium text-gray-400 uppercase tracking-wide">{label}</p>
      <p className={`text-2xl font-bold mt-1 ${color === "default" ? "text-[#2E3A59]" : colorMap[color].split(" ")[1]}`}>
        {value}
      </p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  );
}
