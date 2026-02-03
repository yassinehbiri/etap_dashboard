import React, { useState, useEffect } from 'react';
import { Grid, Box, Typography, CircularProgress } from '@mui/material';
import {
  OilBarrel,
  Speed,
  Storage,
  Warning,
} from '@mui/icons-material';
import { motion } from 'framer-motion';
import KPICard from '../components/KPICard';
import ChartCard from '../components/ChartCard';
import { dataAPI } from '../services/api';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

const Overview = () => {
  const [kpis, setKPIs] = useState(null);
  const [trends, setTrends] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000); // Poll every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchData = async () => {
    try {
      const [kpisData, trendsData] = await Promise.all([
        dataAPI.getKPIs(),
        dataAPI.getProductionTrends(30),
      ]);
      setKPIs(kpisData.data);
      setTrends(trendsData.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  const formattedTrends = trends.map((item) => ({
    date: item._id,
    production: Math.round(item.totalFlowRate),
    pressure: Math.round(item.avgPressure),
  }));

  return (
    <Box>
      <Typography variant="h4" gutterBottom fontWeight="bold" mb={3}>
        Overview
      </Typography>

      <Grid container spacing={3} mb={3}>
        <Grid item xs={12} sm={6} md={3}>
          <KPICard
            title="Total Production"
            value={kpis?.totalProduction || 0}
            unit=" bbl/day"
            trend={2.5}
            icon={OilBarrel}
            color="primary"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KPICard
            title="Average Pressure"
            value={kpis?.avgPressure || 0}
            unit=" PSI"
            trend={-1.2}
            icon={Speed}
            color="warning"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KPICard
            title="Total Reserves"
            value={kpis?.totalReserves || 0}
            unit=" bbl"
            trend={-0.5}
            icon={Storage}
            color="success"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KPICard
            title="Active Wells"
            value={kpis?.activeWells || 0}
            trend={0}
            icon={Warning}
            color="error"
          />
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <ChartCard title="Production Trends (Last 30 Days)" height={400}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={formattedTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="production"
                  stroke="#007BFF"
                  strokeWidth={2}
                  name="Production (bbl/day)"
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>
        </Grid>
        <Grid item xs={12} md={4}>
          <ChartCard title="Average Pressure Trend" height={400}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={formattedTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="pressure"
                  stroke="#FFC107"
                  strokeWidth={2}
                  name="Pressure (PSI)"
                  dot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </ChartCard>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Overview;

