'use client';

import { Line } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Filler,
} from 'chart.js';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Filler
);

export default function VisitorChart({ data: visitorData }) {
    // Son 7 gün için veri
    const labels = ['6 gün önce', '5 gün önce', '4 gün önce', '3 gün önce', '2 gün önce', 'Dün', 'Bugün'];

    // Örnek veri - gerçek uygulamada Firebase'den gelecek
    const mockData = visitorData || [12, 19, 15, 25, 22, 30, 28];

    const data = {
        labels,
        datasets: [
            {
                fill: true,
                label: 'Ziyaretçiler',
                data: mockData,
                borderColor: '#6366f1',
                backgroundColor: 'rgba(99, 102, 241, 0.1)',
                tension: 0.4,
                pointBackgroundColor: '#6366f1',
                pointBorderColor: '#6366f1',
                pointRadius: 4,
                pointHoverRadius: 6,
            },
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: false,
            },
            tooltip: {
                backgroundColor: '#1a1a24',
                titleColor: '#ffffff',
                bodyColor: '#94a3b8',
                padding: 12,
                cornerRadius: 8,
            },
        },
        scales: {
            x: {
                grid: {
                    color: 'rgba(148, 163, 184, 0.1)',
                },
                ticks: {
                    color: '#64748b',
                    font: { size: 11 },
                },
            },
            y: {
                grid: {
                    color: 'rgba(148, 163, 184, 0.1)',
                },
                ticks: {
                    color: '#64748b',
                    font: { size: 11 },
                },
                beginAtZero: true,
            },
        },
    };

    return (
        <div style={{ height: '200px' }}>
            <Line data={data} options={options} />
        </div>
    );
}
