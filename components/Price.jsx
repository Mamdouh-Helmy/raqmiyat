import { formatNumber } from "@/lib/format";

// الرقم كبير والعملة صغيرة جنبه
export default function Price({ value, className = "" }) {
  return (
    <span className={className}>
      {formatNumber(value)}
      <span className="ms-1.5 text-[0.38em] font-bold opacity-70">ر.س</span>
    </span>
  );
}