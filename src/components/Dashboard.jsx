import React, { useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#06B6D4'];

export default function Dashboard({ transactions }) {
  const categoryData = useMemo(() => {
    const dataMap = {};
    
    transactions.forEach(txn => {
       if (txn.items && txn.items.length > 0) {
          // If it's a split transaction, sum up its sub-items
          txn.items.forEach(item => {
             dataMap[item.category] = (dataMap[item.category] || 0) + item.amount;
          });
       } else {
          // Standard transaction
          dataMap[txn.category] = (dataMap[txn.category] || 0) + txn.amount;
       }
    });

    return Object.entries(dataMap)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [transactions]);

  if (transactions.length === 0) {
     return <p style={{color: 'var(--text-secondary)'}}>Earn or spend to see your dashboard light up.</p>;
  }

  return (
    <div className="dashboard-grid">
       <div className="chart-container">
         <ResponsiveContainer width="100%" height="100%">
           <PieChart>
             <Pie
               data={categoryData}
               innerRadius={60}
               outerRadius={100}
               paddingAngle={5}
               dataKey="value"
               stroke="none"
               labelLine={false}
               label={({ cx, cy, midAngle, innerRadius, outerRadius, percent }) => {
                 if (percent < 0.05) return null;
                 const RADIAN = Math.PI / 180;
                 const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
                 const x = cx + radius * Math.cos(-midAngle * RADIAN);
                 const y = cy + radius * Math.sin(-midAngle * RADIAN);
                 return (
                   <text x={x} y={y} fill="#ffffff" fontSize="12" fontWeight="600" textAnchor="middle" dominantBaseline="central">
                     {`${(percent * 100).toFixed(0)}%`}
                   </text>
                 );
               }}
             >
               {categoryData.map((entry, index) => (
                 <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
               ))}
             </Pie>
             <Tooltip 
               formatter={(value) => `$${value.toFixed(2)}`} 
               contentStyle={{ backgroundColor: 'var(--bg-secondary)', border: 'none', borderRadius: '0.5rem', color: 'var(--text-primary)' }}
               itemStyle={{ color: 'var(--text-primary)' }}
             />
             <Legend verticalAlign="bottom" height={36} wrapperStyle={{paddingTop: '20px'}}/>
           </PieChart>
         </ResponsiveContainer>
       </div>
    </div>
  );
}
