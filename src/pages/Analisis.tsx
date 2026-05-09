import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { Activity, AlertTriangle, Waves, MapPin, TrendingUp, TrendingDown } from "lucide-react";

interface StatCard {
  total: number;
  bigQuakes: number;
  avgMagnitude: number;
  affectedAreas: number;
  totalDelta: number;
  bigQuakesDelta: number;
  avgMagDelta: number;
  affectedAreasDelta: number;
}

interface HotspotRow {
  rank: number;
  wilayah: string;
  kejadian: number;
  level: "Ekstrem" | "Tinggi" | "Sedang" | "Normal";
}

interface YearlyData {
  year: string;
  count: number;
}

interface MonthlyData {
  month: string;
  count: number;
}

interface MagnitudeYearly {
  year: string;
  avg: number;
  peak: number;
}

interface MagSummary {
  globalAvg: number;
  globalAvgDelta: number;
  peakMag: number;
  peakLocation: string;
  peakYear: string;
  scaleBelow4: number;
  scale4to6: number;
  scaleAbove6: number;
}

const dummy_stat: StatCard = {
  total: 11247,
  bigQuakes: 342,
  avgMagnitude: 3.8,
  affectedAreas: 34,
  totalDelta: 12,
  bigQuakesDelta: -3,
  avgMagDelta: 0.2,
  affectedAreasDelta: 8,
};

const dummy_hotspots: HotspotRow[] = [
  { rank: 1, wilayah: "Sumatera Barat", kejadian: 2841, level: "Ekstrem" },
  { rank: 2, wilayah: "Maluku", kejadian: 2194, level: "Ekstrem" },
  { rank: 3, wilayah: "Aceh", kejadian: 1876, level: "Tinggi" },
  { rank: 4, wilayah: "Papua Barat", kejadian: 1543, level: "Tinggi" },
  { rank: 5, wilayah: "NTB / NTT", kejadian: 1312, level: "Sedang" },
  { rank: 6, wilayah: "Sulawesi", kejadian: 1089, level: "Sedang" },
  { rank: 7, wilayah: "Jawa", kejadian: 985, level: "Normal" },
];

const dummy_yearly: YearlyData[] = [
  { year: "2010", count: 8900 },
  { year: "2011", count: 9200 },
  { year: "2012", count: 9500 },
  { year: "2013", count: 10100 },
  { year: "2014", count: 10400 },
  { year: "2015", count: 10800 },
  { year: "2016", count: 12500 },
  { year: "2017", count: 13100 },
  { year: "2018", count: 12800 },
  { year: "2019", count: 11200 },
  { year: "2020", count: 10900 },
  { year: "2021", count: 11600 },
  { year: "2022", count: 10800 },
  { year: "2023", count: 10500 },
  { year: "2024", count: 11247 },
  { year: "2025", count: 12344 },
];

const dummy_monthly: MonthlyData[] = [
  { month: "Jan", count: 820 },
  { month: "Feb", count: 790 },
  { month: "Mar", count: 870 },
  { month: "Apr", count: 910 },
  { month: "Mei", count: 960 },
  { month: "Jun", count: 890 },
  { month: "Jul", count: 930 },
  { month: "Ags", count: 1100 },
  { month: "Sep", count: 880 },
  { month: "Okt", count: 850 },
  { month: "Nov", count: 810 },
  { month: "Des", count: 700 },
];

const dummy_magYearly: MagnitudeYearly[] = [
  { year: "2010", avg: 3.7, peak: 7.2 },
  { year: "2011", avg: 3.8, peak: 7.4 },
  { year: "2012", avg: 3.6, peak: 7.0 },
  { year: "2013", avg: 3.7, peak: 7.1 },
  { year: "2014", avg: 3.8, peak: 6.9 },
  { year: "2015", avg: 3.9, peak: 7.8 },
  { year: "2016", avg: 3.8, peak: 7.3 },
  { year: "2017", avg: 3.7, peak: 7.2 },
  { year: "2018", avg: 3.8, peak: 7.4 },
  { year: "2019", avg: 3.9, peak: 7.1 },
  { year: "2020", avg: 3.8, peak: 6.8 },
  { year: "2021", avg: 3.9, peak: 7.0 },
  { year: "2022", avg: 3.8, peak: 7.2 },
  { year: "2023", avg: 3.9, peak: 7.0 },
  { year: "2024", avg: 3.9, peak: 7.1 },
  { year: "2025", avg: 3.9, peak: 7.0 }, 
];

const dummy_magSummary: MagSummary = {
  globalAvg: 3.9,
  globalAvgDelta: 0.2,
  peakMag: 7.8,
  peakLocation: "Aceh Barat",
  peakYear: "2015",
  scaleBelow4: 72,
  scale4to6: 21,
  scaleAbove6: 7,
};

const LEVEL_STYLE: Record<HotspotRow["level"], string> = {
  Ekstrem: "bg-red-100 text-red-700",
  Tinggi: "bg-orange-100 text-orange-600",
  Sedang: "bg-yellow-100 text-yellow-700",
  Normal: "bg-gray-100 text-gray-500",
};

const YEARS = ["2021", "2022", "2023", "2024", "2025"];

function DeltaBadge({ value }: { value: number }) {
  const positive = value >= 0;
  return (
    <span
      className={`flex items-center gap-0.5 text-xs font-semibold px-1.5 py-0.5 rounded-md ${
        positive
          ? "text-emerald-700 bg-emerald-50"
          : "text-red-600 bg-red-50"
      }`}
    >
      {positive ? <TrendingUp size={13} /> : <TrendingDown size={13} />}
      {positive ? "▲" : "▼"} {Math.abs(value)}%
    </span>
  );
}

interface StatCardProps {
  icon: React.ReactNode;
  iconBg: string;
  label: string;
  value: string | number;
  delta: number;
}

function StatCardItem({ icon, iconBg, label, value, delta }: StatCardProps) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 flex flex-col gap-3">
      <div className="flex items-start justify-between">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${iconBg}`}>
          {icon}
        </div>
        <DeltaBadge value={delta} />
      </div>
      <div>
        <p className="text-2xl font-bold text-[#1B2A4A] leading-tight">{value}</p>
        <p className="text-xs text-gray-400 mt-1">{label}</p>
      </div>
    </div>
  );
}

const CustomBarTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#1B2A4A] text-white px-3 py-2 rounded-xl text-sm shadow-lg">
        <p className="font-semibold">{label}</p>
        <p>{payload[0].value.toLocaleString()} gempa</p>
      </div>
    );
  }
  return null;
};

const CustomLineTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-gray-100 shadow-lg px-3 py-2 rounded-xl text-sm">
        <p className="font-semibold text-[#1B2A4A] mb-1">{label}</p>
        {payload.map((p: any) => (
          <p key={p.dataKey} style={{ color: p.color }}>
            {p.name}: {p.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function Analisis() {
  const navigate = useNavigate();
  const [activeYear, setActiveYear] = useState("2024");
  const [stat, setStat] = useState<StatCard>(dummy_stat);
  const [hotspots, setHotspots] = useState<HotspotRow[]>(dummy_hotspots);
  const [yearlyData, setYearlyData] = useState<YearlyData[]>(dummy_yearly);
  const [monthlyData, setMonthlyData] = useState<MonthlyData[]>(dummy_monthly);
  const [magYearly, setMagYearly] = useState<MagnitudeYearly[]>(dummy_magYearly);
  const [magSummary, setMagSummary] = useState<MagSummary>(dummy_magSummary);
  const [loading, setLoading] = useState(false);

  const highlightYear = dummy_yearly.find((d) => d.year === activeYear);

  return (
    <div className="mx-auto max-w-7xl p-6 sm:p-8 pb-12 min-h-screen">

      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-[#1B2A4A] mb-1">Dashboard Analitik</h1>
          <p className="text-xs text-gray-400 flex items-center gap-1">
            <button
              onClick={() => navigate("/")}
              className="hover:text-[#1B2A4A] transition-colors underline underline-offset-2"
            >
              QuakeAlert
            </button>
            <span>›</span>
            <span className="font-bold text-[#1B2A4A]">Dashboard Analitik</span>          
          </p>
        </div>

        <div className="flex items-center gap-1 bg-white border border-gray-100 rounded-xl px-1 py-1 shadow-sm">
          {YEARS.map((y) => (
            <button
              key={y}
              onClick={() => setActiveYear(y)}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${
                activeYear === y
                  ? "bg-[#1B2A4A] text-white shadow"
                  : "text-gray-400 hover:text-[#1B2A4A]"
              }`}
            >
              {y}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCardItem
          icon={<Activity size={18} className="text-rose-500" />}
          iconBg="bg-rose-50"
          label="Total Gempa Tahun Ini"
          value={stat.total.toLocaleString()}
          delta={stat.totalDelta}
        />
        <StatCardItem
          icon={<AlertTriangle size={18} className="text-orange-500" />}
          iconBg="bg-orange-50"
          label="Gempa M ≥ 5.0"
          value={stat.bigQuakes}
          delta={stat.bigQuakesDelta}
        />
        <StatCardItem
          icon={<Waves size={18} className="text-blue-500" />}
          iconBg="bg-blue-50"
          label="Rata-rata Magnitudo"
          value={stat.avgMagnitude}
          delta={stat.avgMagDelta}
        />
        <StatCardItem
          icon={<MapPin size={18} className="text-teal-500" />}
          iconBg="bg-teal-50"
          label="Wilayah Terdampak"
          value={stat.affectedAreas}
          delta={stat.affectedAreasDelta}
        />
      </div>

      <div className="mb-2">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-1 h-5 bg-[#1B2A4A] rounded-full" />
          <p className="text-xs font-bold tracking-widest text-gray-400 uppercase">Spatial Heatmap — Hotspot Gempa Indonesia</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-4 mb-8">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-start justify-between mb-1">
            <div>
              <p className="font-bold text-[#1B2A4A] text-sm">Peta Densitas Gempa</p>
              <p className="text-xs text-gray-400">Frekuensi kejadian per wilayah · Data 2010–{activeYear}</p>
            </div>
            <span className="text-[10px] font-bold tracking-widest text-gray-400 border border-gray-200 rounded px-2 py-0.5">HEATMAP</span>
          </div>

          {/* Connect Live Map */}
          <div className="mt-4 rounded-xl bg-gray-100 border border-dashed border-gray-300 h-64 flex flex-col items-center justify-center gap-2">
            <MapPin size={28} className="text-gray-300" />
            <p className="text-sm font-semibold text-gray-300">Peta Heatmap</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="font-bold text-[#1B2A4A] text-sm">Top Hotspot Wilayah</p>
              <p className="text-xs text-gray-400">Frekuensi gempa tertinggi</p>
            </div>
            <span className="text-[10px] font-bold tracking-widest text-gray-400 border border-gray-200 rounded px-2 py-0.5">RANKING</span>
          </div>

          <div className="space-y-0">
            <div className="grid grid-cols-[24px_1fr_64px_56px] gap-2 pb-2 border-b border-gray-100 mb-1">
              <span className="text-[10px] font-bold text-gray-300">#</span>
              <span className="text-[10px] font-bold text-gray-300 uppercase tracking-wider">Wilayah</span>
              <span className="text-[10px] font-bold text-gray-300 uppercase tracking-wider text-right">Kejadian</span>
              <span className="text-[10px] font-bold text-gray-300 uppercase tracking-wider text-right">Level</span>
            </div>
            {hotspots.map((row) => (
              <div
                key={row.rank}
                className="grid grid-cols-[24px_1fr_64px_56px] gap-2 items-center py-2.5 border-b border-gray-50"
              >
                <span className="text-sm font-bold text-gray-300">{row.rank}</span>
                <span className="text-sm font-semibold text-[#1B2A4A]">{row.wilayah}</span>
                <span className="text-sm text-gray-500 text-right">{row.kejadian.toLocaleString()}</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full text-right ${LEVEL_STYLE[row.level]}`}>
                  {row.level}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mb-2">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-1 h-5 bg-[#1B2A4A] rounded-full" />
          <p className="text-xs font-bold tracking-widest text-gray-400 uppercase">Temporal Trends — Pola Aktivitas Seismik</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-8">

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="font-bold text-[#1B2A4A] text-sm">Jumlah Gempa per Tahun</p>
              <p className="text-xs text-gray-400">Total kejadian 2010–{activeYear}</p>
            </div>
            <span className="text-[10px] font-bold tracking-widest text-gray-400 border border-gray-200 rounded px-2 py-0.5">BAR CHART</span>
          </div>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={yearlyData} barCategoryGap="25%">
                <CartesianGrid vertical={false} stroke="#f3f4f6" />
                <XAxis
                  dataKey="year"
                  tick={{ fontSize: 10, fill: "#9ca3af" }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`}
                  tick={{ fontSize: 10, fill: "#9ca3af" }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip content={<CustomBarTooltip />} cursor={{ fill: "rgba(27,42,74,0.04)" }} />
                <Bar
                  dataKey="count"
                  radius={[4, 4, 0, 0]}
                  fill="#c7d0e0"
                  label={false}
                >
                  {yearlyData.map((entry, index) => (
                    <rect
                      key={index}
                      fill={entry.year === activeYear ? "#1B2A4A" : "#c7d0e0"}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          {highlightYear && (
            <p className="text-xs text-gray-400 mt-2 text-center">
              {activeYear}: <span className="font-bold text-[#1B2A4A]">{highlightYear.count.toLocaleString()}</span> kejadian
            </p>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className="font-bold text-[#1B2A4A] text-sm">Distribusi Gempa per Bulan</p>
              <p className="text-xs text-gray-400">Pola aktivitas bulanan — {activeYear}</p>
            </div>
            <span className="text-[10px] font-bold tracking-widest text-gray-400 border border-gray-200 rounded px-2 py-0.5">LINE CHART</span>
          </div>
          <div className="h-52 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyData}>
                <CartesianGrid vertical={false} stroke="#f3f4f6" />
                <XAxis
                  dataKey="month"
                  tick={{ fontSize: 10, fill: "#9ca3af" }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  tick={{ fontSize: 10, fill: "#9ca3af" }}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip content={<CustomLineTooltip />} />
                <Line
                  type="monotone"
                  dataKey="count"
                  name="Kejadian"
                  stroke="#1B2A4A"
                  strokeWidth={2.5}
                  dot={{ r: 3.5, fill: "#fff", stroke: "#1B2A4A", strokeWidth: 2 }}
                  activeDot={{ r: 6, fill: "#ef4444", strokeWidth: 0 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="mb-2">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-1 h-5 bg-[#1B2A4A] rounded-full" />
          <p className="text-xs font-bold tracking-widest text-gray-400 uppercase">Magnitude Analysis — Tren Kekuatan Guncangan 14 Tahun</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-4 mb-8">

        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-start justify-between mb-1">
            <div>
              <p className="font-bold text-[#1B2A4A] text-sm">Rata-rata vs Puncak Magnitudo (2010–{activeYear})</p>
              <p className="text-xs text-gray-400">Perbandingan tren kekuatan guncangan tahunan</p>
            </div>
          </div>
          <div className="flex gap-4 mt-2 mb-3">
            <span className="flex items-center gap-1.5 text-xs text-gray-400">
              <span className="w-6 border-t-2 border-gray-400 inline-block" />
              Rata-rata
            </span>
            <span className="flex items-center gap-1.5 text-xs text-gray-400">
              <span className="w-6 border-t-2 border-red-400 border-dashed inline-block" />
              Puncak
            </span>
          </div>
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={magYearly}>
                <CartesianGrid vertical={false} stroke="#f3f4f6" />
                <XAxis
                  dataKey="year"
                  tick={{ fontSize: 10, fill: "#9ca3af" }}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  tickFormatter={(v) => `M ${v}`}
                  tick={{ fontSize: 10, fill: "#9ca3af" }}
                  tickLine={false}
                  axisLine={false}
                  domain={[1, 9]}
                />
                <Tooltip content={<CustomLineTooltip />} />
                <Line
                  type="monotone"
                  dataKey="avg"
                  name="Rata-rata"
                  stroke="#374151"
                  strokeWidth={2}
                  dot={{ r: 3, fill: "#fff", stroke: "#374151", strokeWidth: 1.5 }}
                  activeDot={{ r: 5 }}
                />
                <Line
                  type="monotone"
                  dataKey="peak"
                  name="Puncak"
                  stroke="#ef4444"
                  strokeWidth={1.5}
                  strokeDasharray="5 3"
                  dot={{ r: 3, fill: "#fff", stroke: "#ef4444", strokeWidth: 1.5 }}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="flex flex-col gap-3">

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-1">Rata-rata Global</p>
            <p className="text-3xl font-bold text-[#1B2A4A]">M {magSummary.globalAvg}</p>
            <p className="text-xs text-emerald-600 font-semibold mt-1">▲ {magSummary.globalAvgDelta} dari dekade lalu</p>
          </div>

          <div className="bg-red-50 rounded-2xl border border-red-100 shadow-sm p-4">
            <p className="text-[10px] font-bold uppercase tracking-widest text-red-400 mb-1">Puncak Tertinggi</p>
            <p className="text-3xl font-bold text-red-600">M {magSummary.peakMag}</p>
            <p className="text-xs text-red-400 mt-1">{magSummary.peakLocation}, {magSummary.peakYear}</p>
          </div>

          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
            <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400 mb-3">Distribusi Skala</p>
            <div className="space-y-2.5">
              {[
                { label: "M < 4", pct: magSummary.scaleBelow4, color: "bg-gray-300" },
                { label: "M 4–5.9", pct: magSummary.scale4to6, color: "bg-orange-400" },
                { label: "M ≥ 6", pct: magSummary.scaleAbove6, color: "bg-red-500" },
              ].map(({ label, pct, color }) => (
                <div key={label} className="flex items-center gap-2">
                  <span className="text-xs text-gray-500 w-14">{label}</span>
                  <div className="flex-1 bg-gray-100 rounded-full h-1.5">
                    <div className={`h-1.5 rounded-full ${color}`} style={{ width: `${pct}%` }} />
                  </div>
                  <span className="text-xs font-semibold text-gray-500 w-8 text-right">{pct}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}