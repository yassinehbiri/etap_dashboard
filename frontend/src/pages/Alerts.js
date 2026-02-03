import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Alert as MuiAlert,
  IconButton,
  Tooltip,
} from '@mui/material';
import {
  Warning,
  Error,
  Info,
  Refresh,
  NotificationsActive,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { alertsAPI } from '../services/api';
import { toast } from 'react-toastify';
import { format } from 'date-fns';

const Alerts = () => {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAlerts();
    const interval = setInterval(fetchAlerts, 30000);
    return () => clearInterval(interval);
  }, []);

  const fetchAlerts = async () => {
    try {
      const response = await alertsAPI.getAlerts();
      setAlerts(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching alerts:', error);
      toast.error('Failed to load alerts');
      setLoading(false);
    }
  };

  const getSeverityIcon = (severity) => {
    switch (severity) {
      case 'high':
        return <Error sx={{ fontSize: 28 }} />;
      case 'medium':
        return <Warning sx={{ fontSize: 28 }} />;
      case 'info':
        return <Info sx={{ fontSize: 28 }} />;
      default:
        return <Info sx={{ fontSize: 28 }} />;
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'high':
        return 'error';
      case 'medium':
        return 'warning';
      case 'info':
        return 'info';
      default:
        return 'default';
    }
  };

  const getAlertTypeLabel = (type) => {
    const labels = {
      low_flow_rate: 'Low Flow Rate',
      low_pressure: 'Low Pressure',
      high_pressure: 'High Pressure',
      low_reserves: 'Low Reserves',
      maintenance: 'Maintenance',
    };
    return labels[type] || type;
  };

  const groupedAlerts = {
    high: alerts.filter((a) => a.severity === 'high'),
    medium: alerts.filter((a) => a.severity === 'medium'),
    info: alerts.filter((a) => a.severity === 'info'),
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" fontWeight="bold">
          Alerts & Notifications
        </Typography>
        <Tooltip title="Refresh alerts">
          <IconButton onClick={fetchAlerts} color="primary">
            <Refresh />
          </IconButton>
        </Tooltip>
      </Box>

      {alerts.length === 0 ? (
        <MuiAlert severity="success" sx={{ mb: 3 }}>
          No active alerts. All systems operational.
        </MuiAlert>
      ) : (
        <>
          <Grid container spacing={2} mb={3}>
            <Grid item xs={12} sm={4}>
              <Card sx={{ bgcolor: 'error.light', color: 'error.contrastText' }}>
                <CardContent>
                  <Box display="flex" alignItems="center" justifyContent="space-between">
                    <Box>
                      <Typography variant="body2">High Priority</Typography>
                      <Typography variant="h4" fontWeight="bold">
                        {groupedAlerts.high.length}
                      </Typography>
                    </Box>
                    <Error sx={{ fontSize: 40, opacity: 0.7 }} />
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Card sx={{ bgcolor: 'warning.light', color: 'warning.contrastText' }}>
                <CardContent>
                  <Box display="flex" alignItems="center" justifyContent="space-between">
                    <Box>
                      <Typography variant="body2">Medium Priority</Typography>
                      <Typography variant="h4" fontWeight="bold">
                        {groupedAlerts.medium.length}
                      </Typography>
                    </Box>
                    <Warning sx={{ fontSize: 40, opacity: 0.7 }} />
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} sm={4}>
              <Card sx={{ bgcolor: 'info.light', color: 'info.contrastText' }}>
                <CardContent>
                  <Box display="flex" alignItems="center" justifyContent="space-between">
                    <Box>
                      <Typography variant="body2">Info</Typography>
                      <Typography variant="h4" fontWeight="bold">
                        {groupedAlerts.info.length}
                      </Typography>
                    </Box>
                    <Info sx={{ fontSize: 40, opacity: 0.7 }} />
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          <Grid container spacing={2}>
            <AnimatePresence>
              {alerts.map((alert) => (
                <Grid item xs={12} md={6} key={alert.id}>
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.3 }}
                    whileHover={{ y: -5, transition: { duration: 0.2 } }}
                  >
                    <Card
                      sx={{
                        borderLeft: `4px solid`,
                        borderLeftColor: `${getSeverityColor(alert.severity)}.main`,
                        height: '100%',
                      }}
                    >
                      <CardContent>
                        <Box display="flex" alignItems="flex-start" mb={2}>
                          <Box
                            sx={{
                              p: 1,
                              borderRadius: 1,
                              bgcolor: `${getSeverityColor(alert.severity)}.light`,
                              color: `${getSeverityColor(alert.severity)}.main`,
                              mr: 2,
                            }}
                          >
                            {getSeverityIcon(alert.severity)}
                          </Box>
                          <Box flex={1}>
                            <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                              <Typography variant="h6" fontWeight="bold">
                                {alert.wellName}
                              </Typography>
                              <Chip
                                label={alert.severity.toUpperCase()}
                                color={getSeverityColor(alert.severity)}
                                size="small"
                              />
                            </Box>
                            <Typography variant="body2" color="text.secondary" mb={1}>
                              {alert.message}
                            </Typography>
                            <Box display="flex" flexWrap="wrap" gap={1} mt={2}>
                              <Chip
                                label={getAlertTypeLabel(alert.type)}
                                size="small"
                                variant="outlined"
                              />
                              {alert.value !== null && (
                                <Chip
                                  label={`Value: ${alert.value.toFixed(2)}`}
                                  size="small"
                                  variant="outlined"
                                />
                              )}
                              {alert.threshold !== null && (
                                <Chip
                                  label={`Threshold: ${alert.threshold}`}
                                  size="small"
                                  variant="outlined"
                                />
                              )}
                            </Box>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                              sx={{ mt: 1, display: 'block' }}
                            >
                              {format(new Date(alert.date), 'PPpp')}
                            </Typography>
                          </Box>
                        </Box>
                      </CardContent>
                    </Card>
                  </motion.div>
                </Grid>
              ))}
            </AnimatePresence>
          </Grid>
        </>
      )}
    </Box>
  );
};

export default Alerts;

