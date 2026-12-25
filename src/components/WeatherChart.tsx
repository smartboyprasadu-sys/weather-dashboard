
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

type WeatherChartProps = {
  times: string[];
  temperatures: number[];
};

function WeatherChart({ times, temperatures }: WeatherChartProps) {
  const data = times.map((time, index) => ({
    time: new Date(time).toLocaleTimeString("en", {
      hour: "numeric",
    }),
    temperature: temperatures[index],
  }));

  return (
    <div className="weather-chart">
      <ResponsiveContainer width="100%" height={260}>
        <AreaChart data={data}>
          <defs>
            <linearGradient id="temperatureGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#60a5fa" stopOpacity={0.4} />
              <stop offset="95%" stopColor="#60a5fa" stopOpacity={0} />
            </linearGradient>
          </defs>

          <CartesianGrid strokeDasharray="3 3" stroke="#263449" />
          <XAxis dataKey="time" stroke="#94a3b8" />
          <YAxis stroke="#94a3b8" />
          <Tooltip />
          <Area
            type="monotone"
            dataKey="temperature"
            stroke="#60a5fa"
            fill="url(#temperatureGradient)"
            strokeWidth={3}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export default WeatherChart;
