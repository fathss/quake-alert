import { useEffect, useState } from "react";
import axios from "axios";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";

export default function Analisis() {
    const [trendData, setTrendData] = useState([]);
    const [distData, setDistData] = useState([]);

    useEffect(() => {
        axios.get('http://localhost:5000/api/stats/trend').then(res => setTrendData(res.data));
        axios.get('http://localhost:5000/api/stats/distribution').then(res => setDistData(res.data));
    }, []);

    return (
    <div className="pl-72 pr-8 pt-24 pb-8 min-h-screen w-full bg-gray-50 overflow-y-auto">
      <h1 className="text-3xl font-display font-bold text-navy mb-8">Analisis Gempa</h1>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-6 rounded-2xl bg-white shadow-sm border border-gray-100">
          <h2 className="text-lg font-bold text-navy mb-6">Tren Gempa 7 Hari Terakhir</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <XAxis dataKey="Tanggal" stroke="#9DA5B4" fontSize={12} tickLine={false} />
                <YAxis stroke="#9DA5B4" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} 
                />
                <Line 
                  type="monotone" 
                  dataKey="Jumlah" 
                  stroke="#1B2A4A" 
                  strokeWidth={3} 
                  dot={{ r: 4, fill: '#1B2A4A', strokeWidth: 0 }} 
                  activeDot={{ r: 6, fill: '#EF4444' }} 
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="p-6 rounded-2xl bg-white shadow-sm border border-gray-100">
          <h2 className="text-lg font-bold text-navy mb-6">Distribusi Magnitudo</h2>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={distData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={90}
                  paddingAngle={5}
                  dataKey="Jumlah"
                  nameKey="Nama"
                >
                  {distData.map((entry: any, index) => (
                    <Cell key={`cell-${index}`} fill={entry.Fill} />
                  ))}
                </Pie>
                <Tooltip 
                  itemStyle={{ color: '#1B2A4A', fontWeight: 'bold' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }} 
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="flex justify-center gap-4 mt-4 text-sm font-medium text-gray-600">
            {distData.map((d: any) => (
              <div key={d.Nama} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: d.Fill }}></div>
                {d.Nama}
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
}