'use client';

import { Doughnut } from 'react-chartjs-2';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend);

export default function ContentChart({ stats }) {
    const data = {
        labels: ['Blog', 'Projeler', 'Oyunlar', 'Filmler', 'Müzik', 'Kitaplar', 'Sertifikalar'],
        datasets: [
            {
                data: [
                    stats.blogs || 0,
                    stats.projects || 0,
                    stats.games || 0,
                    stats.movies || 0,
                    stats.music || 0,
                    stats.books || 0,
                    stats.certificates || 0,
                ],
                backgroundColor: [
                    '#6366f1',
                    '#8b5cf6',
                    '#a855f7',
                    '#ec4899',
                    '#f59e0b',
                    '#14b8a6',
                    '#22c55e',
                ],
                borderColor: 'transparent',
                borderWidth: 0,
            },
        ],
    };

    const options = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'right',
                labels: {
                    color: '#94a3b8',
                    padding: 15,
                    usePointStyle: true,
                    pointStyle: 'circle',
                    font: {
                        size: 12,
                    },
                },
            },
            tooltip: {
                backgroundColor: '#1a1a24',
                titleColor: '#ffffff',
                bodyColor: '#94a3b8',
                padding: 12,
                cornerRadius: 8,
            },
        },
        cutout: '60%',
    };

    const totalItems = Object.values(stats).reduce((a, b) => a + (typeof b === 'number' ? b : 0), 0);

    return (
        <div style={{ position: 'relative', height: '250px' }}>
            <Doughnut data={data} options={options} />
            <div style={{
                position: 'absolute',
                top: '50%',
                left: '35%',
                transform: 'translate(-50%, -50%)',
                textAlign: 'center',
            }}>
                <div style={{ fontSize: '2rem', fontWeight: '700', color: 'var(--text-primary)' }}>
                    {totalItems}
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    Toplam
                </div>
            </div>
        </div>
    );
}
