import React from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

export default function TaskCompletionChart({ activities }) {
  if (!activities || activities.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center">
        <div className="text-center text-muted-foreground">
          <div className="w-16 h-16 mx-auto mb-4 opacity-50">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M16 8v8m-4-5v5m-4-2v2m-2 4h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <p>Chưa có hoạt động nào</p>
        </div>
      </div>
    );
  }

  // Group activities by week
  const weeklyData = {};
  const now = new Date();
  
  // Initialize last 4 weeks
  for (let i = 3; i >= 0; i--) {
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - (i * 7));
    weekStart.setHours(0, 0, 0, 0);
    
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);
    weekEnd.setHours(23, 59, 59, 999);
    
    const weekKey = `${weekStart.getMonth() + 1}/${weekStart.getDate()}`;
    weeklyData[weekKey] = { completed: 0, total: 0 };
  }

  // Count activities by week
  activities.forEach(activity => {
    const activityDate = new Date(activity.updatedAt);
    
    Object.keys(weeklyData).forEach(weekKey => {
      const [month, day] = weekKey.split('/').map(Number);
      const weekStart = new Date(now.getFullYear(), month - 1, day);
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 6);
      
      if (activityDate >= weekStart && activityDate <= weekEnd) {
        weeklyData[weekKey].total++;
        if (activity.status === 'Done') {
          weeklyData[weekKey].completed++;
        }
      }
    });
  });

  const labels = Object.keys(weeklyData).map(week => `Tuần ${week}`);
  const completedData = Object.values(weeklyData).map(week => week.completed);
  const totalData = Object.values(weeklyData).map(week => week.total);

  const data = {
    labels,
    datasets: [
      {
        label: 'Hoàn thành',
        data: completedData,
        backgroundColor: 'rgba(34, 197, 94, 0.8)',
        borderColor: 'rgba(34, 197, 94, 1)',
        borderWidth: 1,
        borderRadius: 4,
      },
      {
        label: 'Tổng số',
        data: totalData,
        backgroundColor: 'rgba(156, 163, 175, 0.8)',
        borderColor: 'rgba(156, 163, 175, 1)',
        borderWidth: 1,
        borderRadius: 4,
      },
    ],
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          padding: 20,
          usePointStyle: true,
          font: {
            size: 12,
            family: 'Inter, system-ui, sans-serif'
          }
        }
      },
      tooltip: {
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: 'white',
        bodyColor: 'white',
        borderColor: 'rgba(255, 255, 255, 0.1)',
        borderWidth: 1,
        cornerRadius: 8,
        displayColors: true,
        callbacks: {
          afterLabel: function(context) {
            if (context.datasetIndex === 0) {
              const total = totalData[context.dataIndex];
              const completed = context.parsed.y;
              const percentage = total > 0 ? ((completed / total) * 100).toFixed(1) : 0;
              return `Tỷ lệ: ${percentage}%`;
            }
            return '';
          }
        }
      }
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        ticks: {
          font: {
            size: 12,
            family: 'Inter, system-ui, sans-serif'
          }
        }
      },
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.05)',
        },
        ticks: {
          font: {
            size: 12,
            family: 'Inter, system-ui, sans-serif'
          },
          stepSize: 1,
        }
      },
    },
  };

  return (
    <div className="h-64">
      <Bar data={data} options={options} />
    </div>
  );
}