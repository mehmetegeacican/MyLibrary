import React, { useEffect } from 'react';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, Tooltip, Legend } from 'chart.js/auto';
import { Box } from '@mui/material';
import { isAvgLikedByAuthorStat, isAvgLikedByCategoryStat, isBookByAuthorStat, isBookByCategoryrStat } from './chartDataCheck';

interface ChartInterface {
    chartData: any;
}

const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
        legend: { position: 'top' as const },
    },
    scales: {
        x: {
            ticks: {
                autoSkip: true,
                maxRotation: 45,
                minRotation: 30,
                font: { size: 10 },
            },
        },
        y: {
            beginAtZero: true,
            ticks: { maxTicksLimit: 6 },
        },
    },
}

export default function BarChart({ chartData }: ChartInterface) {
    ChartJS.register(Tooltip, Legend);
    const [chart, setChart] = React.useState<any>([]);

    useEffect(() => {
        if (chartData) setChart(chartData);
    }, [chartData]);

    const [data, setData] = React.useState<any>({
        labels: [],
        datasets: [{ label: 'Number of Books', data: [] }],
    });

    useEffect(() => {
        if (chart && isBookByAuthorStat(chart[0])) {
            setData({
                labels: chart.map((item: any) => item.author_name),
                datasets: [{
                    label: 'Number of Books by Author',
                    data: chart.map((item: any) => item.author_count),
                    backgroundColor: ['rgba(255, 99, 132, 0.2)', 'rgba(255, 159, 64, 0.2)', 'rgba(255, 205, 86, 0.2)', 'rgba(75, 192, 192, 0.2)', 'rgba(54, 162, 235, 0.2)', 'rgba(153, 102, 255, 0.2)', 'rgba(201, 203, 207, 0.2)'],
                    borderColor: ['rgb(255, 99, 132)', 'rgb(255, 159, 64)', 'rgb(255, 205, 86)', 'rgb(75, 192, 192)', 'rgb(54, 162, 235)', 'rgb(153, 102, 255)', 'rgb(201, 203, 207)'],
                    borderWidth: 1,
                }],
            });
        } else if (chart && isBookByCategoryrStat(chart[0])) {
            setData({
                labels: chart.map((item: any) => item.category_name),
                datasets: [{
                    label: 'Number of Books by Category',
                    data: chart.map((item: any) => item.category_count),
                    backgroundColor: ['rgba(255, 99, 132, 0.2)', 'rgba(255, 159, 64, 0.2)', 'rgba(255, 205, 86, 0.2)', 'rgba(75, 192, 192, 0.2)', 'rgba(54, 162, 235, 0.2)', 'rgba(153, 102, 255, 0.2)', 'rgba(201, 203, 207, 0.2)'],
                    borderColor: ['rgb(255, 99, 132)', 'rgb(255, 159, 64)', 'rgb(255, 205, 86)', 'rgb(75, 192, 192)', 'rgb(54, 162, 235)', 'rgb(153, 102, 255)', 'rgb(201, 203, 207)'],
                    borderWidth: 1,
                }],
            });
        } else if (chart && isAvgLikedByAuthorStat(chart[0])) {
            setData({
                labels: chart.map((item: any) => item.author_name),
                datasets: [{
                    label: 'Average of Liked by Author',
                    data: chart.map((item: any) => item.avg_liked),
                    backgroundColor: ['rgba(255, 99, 132, 0.2)', 'rgba(255, 159, 64, 0.2)', 'rgba(255, 205, 86, 0.2)', 'rgba(75, 192, 192, 0.2)', 'rgba(54, 162, 235, 0.2)', 'rgba(153, 102, 255, 0.2)', 'rgba(201, 203, 207, 0.2)'],
                    borderColor: ['rgb(255, 99, 132)', 'rgb(255, 159, 64)', 'rgb(255, 205, 86)', 'rgb(75, 192, 192)', 'rgb(54, 162, 235)', 'rgb(153, 102, 255)', 'rgb(201, 203, 207)'],
                    borderWidth: 1,
                }],
            });
        } else if (chart && isAvgLikedByCategoryStat(chart[0])) {
            setData({
                labels: chart.map((item: any) => item.category_name),
                datasets: [{
                    label: 'Average of Liked by Category',
                    data: chart.map((item: any) => item.avg_liked),
                    backgroundColor: ['rgba(255, 99, 132, 0.2)', 'rgba(255, 159, 64, 0.2)', 'rgba(255, 205, 86, 0.2)', 'rgba(75, 192, 192, 0.2)', 'rgba(54, 162, 235, 0.2)', 'rgba(153, 102, 255, 0.2)', 'rgba(201, 203, 207, 0.2)'],
                    borderColor: ['rgb(255, 99, 132)', 'rgb(255, 159, 64)', 'rgb(255, 205, 86)', 'rgb(75, 192, 192)', 'rgb(54, 162, 235)', 'rgb(153, 102, 255)', 'rgb(201, 203, 207)'],
                    borderWidth: 1,
                }],
            });
        }
    }, [chart]);

    return (
        <Box sx={{ position: 'relative', width: '100%', height: { xs: 260, sm: 300, md: 320 }, minWidth: 0 }}>
            <Bar data={data} options={options} />
        </Box>
    )
}
