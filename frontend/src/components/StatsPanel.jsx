import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

const COLORS = ['#1f7a8c', '#bfdbf7', '#ffd6a5', '#b8f2e6', '#f4acb7', '#adb5bd', '#c3bef0'];

function TinyCard({ label, value }) {
  return (
    <article className="tiny-card">
      <p>{label}</p>
      <strong>{value}</strong>
    </article>
  );
}

export default function StatsPanel({ stats }) {
  const counts = stats?.counts || [];

  return (
    <section className="panel stats-panel">
      <header className="panel-header">
        <h2>Statistics</h2>
      </header>

      <div className="tiny-grid">
        <TinyCard label="Total Images" value={stats?.totalImages ?? 0} />
        <TinyCard label="Categories" value={stats?.totalCategories ?? 0} />
        <TinyCard label="Recently Added" value={stats?.recentlyAdded?.length ?? 0} />
      </div>

      <div className="chart-grid">
        <div className="chart-box">
          <h3>Category Distribution (Pie)</h3>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie data={counts} dataKey="total" nameKey="categoryName" innerRadius={60} outerRadius={95} paddingAngle={3}>
                {counts.map((entry, index) => (
                  <Cell key={entry.categoryId} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-box">
          <h3>Category Distribution (Bar)</h3>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={counts}>
              <CartesianGrid strokeDasharray="4 4" />
              <XAxis dataKey="categoryName" interval={0} angle={-20} textAnchor="end" height={70} />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="total" fill="#1f7a8c" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </section>
  );
}
