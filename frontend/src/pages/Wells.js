import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  CircularProgress,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  Chip,
  Card,
  CardContent,
  TextField,
  InputAdornment,
  IconButton,
  Tooltip,
  Divider,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Badge,
} from '@mui/material';
import {
  DataGrid,
  GridToolbar,
} from '@mui/x-data-grid';
import {
  Visibility,
  Download,
  Search,
  Refresh,
  FilterList,
  LocationOn,
  TrendingUp,
  TrendingDown,
  Thermostat,
  WaterDrop,
} from '@mui/icons-material';
import { motion, AnimatePresence } from 'framer-motion';
import { dataAPI } from '../services/api';
import { toast } from 'react-toastify';
import Papa from 'papaparse';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
  Area,
  AreaChart,
} from 'recharts';

const Wells = () => {
  const [wells, setWells] = useState([]);
  const [filteredWells, setFilteredWells] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedWell, setSelectedWell] = useState(null);
  const [wellDetails, setWellDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchWells();
    const interval = setInterval(fetchWells, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    filterWells();
  }, [wells, searchTerm, statusFilter]);

  const fetchWells = async () => {
    try {
      const response = await dataAPI.getAllWells();
      setWells(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching wells:', error);
      toast.error('Failed to load wells data');
      setLoading(false);
    }
  };

  const filterWells = () => {
    let filtered = [...wells];

    // Search filter
    if (searchTerm) {
      filtered = filtered.filter(
        (well) =>
          well.wellId.toLowerCase().includes(searchTerm.toLowerCase()) ||
          well.wellName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          well.location?.field?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter((well) => well.status === statusFilter);
    }

    setFilteredWells(filtered);
  };

  const handleViewDetails = async (wellId) => {
    setSelectedWell(wellId);
    setDialogOpen(true);
    setDetailsLoading(true);
    try {
      const response = await dataAPI.getWellById(wellId, 30);
      setWellDetails(response.data);
    } catch (error) {
      console.error('Error fetching well details:', error);
      toast.error('Failed to load well details');
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleExportCSV = () => {
    const csvData = filteredWells.map((well) => ({
      'Well ID': well.wellId,
      'Well Name': well.wellName,
      'Field': well.location?.field || 'N/A',
      'Flow Rate (bbl/day)': well.flowRate,
      'Pressure (PSI)': well.pressure,
      'Reserves (bbl)': well.reserves,
      'Temperature (°C)': well.temperature || 'N/A',
      'Water Cut (%)': well.waterCut || 'N/A',
      Status: well.status,
      'Last Update': new Date(well.date).toLocaleString(),
    }));

    const csv = Papa.unparse(csvData);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `wells_export_${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    toast.success('CSV exported successfully');
  };

  const handleExportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('ETAP Wells Report', 14, 22);
    doc.setFontSize(12);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 30);
    doc.text(`Total Wells: ${filteredWells.length}`, 14, 37);

    const tableData = filteredWells.map((well) => [
      well.wellId,
      well.wellName,
      well.flowRate.toFixed(2),
      well.pressure.toFixed(2),
      well.reserves.toFixed(2),
      well.status,
    ]);

    autoTable(doc, {
      head: [['Well ID', 'Well Name', 'Flow Rate', 'Pressure', 'Reserves', 'Status']],
      body: tableData,
      startY: 45,
    });

    doc.save(`wells_report_${new Date().toISOString().split('T')[0]}.pdf`);
    toast.success('PDF exported successfully');
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'operational':
        return 'success';
      case 'maintenance':
        return 'warning';
      case 'alert':
        return 'error';
      case 'shutdown':
        return 'default';
      default:
        return 'default';
    }
  };

  // Calculate statistics
  const stats = {
    total: filteredWells.length,
    operational: filteredWells.filter((w) => w.status === 'operational').length,
    maintenance: filteredWells.filter((w) => w.status === 'maintenance').length,
    alert: filteredWells.filter((w) => w.status === 'alert').length,
    totalProduction: filteredWells.reduce((sum, w) => sum + w.flowRate, 0),
    avgPressure: filteredWells.length > 0
      ? filteredWells.reduce((sum, w) => sum + w.pressure, 0) / filteredWells.length
      : 0,
  };

  const columns = [
    {
      field: 'wellId',
      headerName: 'Well ID',
      width: 120,
      flex: 0.5,
      renderCell: (params) => (
        <Typography variant="body2" fontWeight="bold" color="primary">
          {params.value}
        </Typography>
      ),
    },
    {
      field: 'wellName',
      headerName: 'Well Name',
      width: 280,
      flex: 1.2,
      renderCell: (params) => (
        <Box>
          <Typography variant="body2" fontWeight="medium">
            {params.value}
          </Typography>
          {params.row.location?.field && (
            <Typography variant="caption" color="text.secondary" display="flex" alignItems="center">
              <LocationOn sx={{ fontSize: 12, mr: 0.5 }} />
              {params.row.location.field}
            </Typography>
          )}
        </Box>
      ),
    },
    {
      field: 'flowRate',
      headerName: 'Flow Rate',
      width: 150,
      type: 'number',
      valueFormatter: (params) => `${params.value.toFixed(2)} bbl/day`,
      renderCell: (params) => (
        <Box display="flex" alignItems="center">
          <Typography variant="body2" fontWeight="medium">
            {params.value.toFixed(2)}
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ ml: 0.5 }}>
            bbl/day
          </Typography>
        </Box>
      ),
    },
    {
      field: 'pressure',
      headerName: 'Pressure',
      width: 130,
      type: 'number',
      valueFormatter: (params) => `${params.value.toFixed(2)} PSI`,
      renderCell: (params) => (
        <Box display="flex" alignItems="center">
          <Typography variant="body2" fontWeight="medium">
            {params.value.toFixed(2)}
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ ml: 0.5 }}>
            PSI
          </Typography>
        </Box>
      ),
    },
    {
      field: 'reserves',
      headerName: 'Reserves',
      width: 150,
      type: 'number',
      valueFormatter: (params) => params.value.toLocaleString(),
      renderCell: (params) => (
        <Typography variant="body2">
          {params.value.toLocaleString()} bbl
        </Typography>
      ),
    },
    {
      field: 'status',
      headerName: 'Status',
      width: 130,
      renderCell: (params) => (
        <Chip
          label={params.value}
          color={getStatusColor(params.value)}
          size="small"
          sx={{ fontWeight: 500 }}
        />
      ),
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 120,
      sortable: false,
      renderCell: (params) => (
        <Button
          size="small"
          variant="outlined"
          startIcon={<Visibility />}
          onClick={() => handleViewDetails(params.row.wellId)}
        >
          View
        </Button>
      ),
    },
  ];

  const historyChartData = wellDetails?.history
    ?.slice()
    .reverse()
    .map((item) => ({
      date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      flowRate: item.flowRate,
      pressure: item.pressure,
      reserves: item.reserves,
    })) || [];

  return (
    <Box>
      {/* Header Section */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h4" fontWeight="bold" gutterBottom>
            Wells Management
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Monitor and manage all petroleum wells
          </Typography>
        </Box>
        <Box display="flex" gap={1}>
          <Tooltip title="Refresh data">
            <IconButton onClick={fetchWells} color="primary">
              <Refresh />
            </IconButton>
          </Tooltip>
          <Button
            variant="outlined"
            startIcon={<Download />}
            onClick={handleExportCSV}
          >
            CSV
          </Button>
          <Button
            variant="outlined"
            startIcon={<Download />}
            onClick={handleExportPDF}
          >
            PDF
          </Button>
        </Box>
      </Box>

      {/* Statistics Cards */}
      <Grid container spacing={2} mb={3}>
        <Grid item xs={12} sm={6} md={2.4}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Card>
              <CardContent>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Total Wells
                </Typography>
                <Typography variant="h4" fontWeight="bold">
                  {stats.total}
                </Typography>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.1 }}
          >
            <Card sx={{ bgcolor: 'success.light', color: 'success.contrastText' }}>
              <CardContent>
                <Typography variant="body2" gutterBottom>
                  Operational
                </Typography>
                <Typography variant="h4" fontWeight="bold">
                  {stats.operational}
                </Typography>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.2 }}
          >
            <Card sx={{ bgcolor: 'error.light', color: 'error.contrastText' }}>
              <CardContent>
                <Typography variant="body2" gutterBottom>
                  Alerts
                </Typography>
                <Typography variant="h4" fontWeight="bold">
                  {stats.alert}
                </Typography>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.3 }}
          >
            <Card>
              <CardContent>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Total Production
                </Typography>
                <Typography variant="h4" fontWeight="bold">
                  {stats.totalProduction.toFixed(0)}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  bbl/day
                </Typography>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>
        <Grid item xs={12} sm={6} md={2.4}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.4 }}
          >
            <Card>
              <CardContent>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Avg Pressure
                </Typography>
                <Typography variant="h4" fontWeight="bold">
                  {stats.avgPressure.toFixed(0)}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  PSI
                </Typography>
              </CardContent>
            </Card>
          </motion.div>
        </Grid>
      </Grid>

      {/* Filters Section */}
      <Paper sx={{ p: 2, mb: 3 }}>
        <Box display="flex" gap={2} alignItems="center" flexWrap="wrap">
          <TextField
            placeholder="Search wells..."
            variant="outlined"
            size="small"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search />
                </InputAdornment>
              ),
            }}
            sx={{ flexGrow: 1, minWidth: 250 }}
          />
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>Status</InputLabel>
            <Select
              value={statusFilter}
              label="Status"
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <MenuItem value="all">All Status</MenuItem>
              <MenuItem value="operational">Operational</MenuItem>
              <MenuItem value="maintenance">Maintenance</MenuItem>
              <MenuItem value="alert">Alert</MenuItem>
              <MenuItem value="shutdown">Shutdown</MenuItem>
            </Select>
          </FormControl>
          <Button
            variant="outlined"
            startIcon={<FilterList />}
            onClick={() => setShowFilters(!showFilters)}
          >
            {showFilters ? 'Hide' : 'Show'} Filters
          </Button>
        </Box>
      </Paper>

      {/* Data Grid */}
      <Paper sx={{ height: 600, width: '100%' }}>
        {loading ? (
          <Box display="flex" justifyContent="center" alignItems="center" height="100%">
            <CircularProgress />
          </Box>
        ) : (
          <DataGrid
            rows={filteredWells}
            columns={columns}
            getRowId={(row) => row.wellId}
            pageSize={10}
            rowsPerPageOptions={[10, 25, 50, 100]}
            disableSelectionOnClick
            components={{ Toolbar: GridToolbar }}
            sx={{
              '& .MuiDataGrid-cell:hover': {
                cursor: 'pointer',
              },
              '& .MuiDataGrid-row:hover': {
                backgroundColor: 'action.hover',
              },
            }}
            onRowClick={(params) => handleViewDetails(params.row.wellId)}
          />
        )}
      </Paper>

      {/* Well Details Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        maxWidth="lg"
        fullWidth
      >
        <DialogTitle>
          <Box display="flex" justifyContent="space-between" alignItems="center">
            <Typography variant="h5" fontWeight="bold">
              {wellDetails?.wellName || selectedWell}
            </Typography>
            <Chip
              label={wellDetails?.current?.status || 'N/A'}
              color={getStatusColor(wellDetails?.current?.status)}
              sx={{ fontWeight: 600 }}
            />
          </Box>
        </DialogTitle>
        <DialogContent>
          {detailsLoading ? (
            <Box display="flex" justifyContent="center" p={4}>
              <CircularProgress />
            </Box>
          ) : wellDetails ? (
            <Box>
              {/* Current Metrics */}
              <Grid container spacing={2} mb={3}>
                <Grid item xs={12} sm={6} md={3}>
                  <Card>
                    <CardContent>
                      <Box display="flex" alignItems="center" justifyContent="space-between" mb={1}>
                        <Typography variant="body2" color="text.secondary">
                          Flow Rate
                        </Typography>
                        <TrendingUp sx={{ color: 'primary.main', fontSize: 20 }} />
                      </Box>
                      <Typography variant="h5" fontWeight="bold">
                        {wellDetails.current.flowRate.toFixed(2)}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        bbl/day
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Card>
                    <CardContent>
                      <Box display="flex" alignItems="center" justifyContent="space-between" mb={1}>
                        <Typography variant="body2" color="text.secondary">
                          Pressure
                        </Typography>
                        <TrendingDown sx={{ color: 'warning.main', fontSize: 20 }} />
                      </Box>
                      <Typography variant="h5" fontWeight="bold">
                        {wellDetails.current.pressure.toFixed(2)}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        PSI
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Card>
                    <CardContent>
                      <Box display="flex" alignItems="center" justifyContent="space-between" mb={1}>
                        <Typography variant="body2" color="text.secondary">
                          Reserves
                        </Typography>
                        <WaterDrop sx={{ color: 'info.main', fontSize: 20 }} />
                      </Box>
                      <Typography variant="h5" fontWeight="bold">
                        {wellDetails.current.reserves.toLocaleString()}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        bbl
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                  <Card>
                    <CardContent>
                      <Box display="flex" alignItems="center" justifyContent="space-between" mb={1}>
                        <Typography variant="body2" color="text.secondary">
                          Temperature
                        </Typography>
                        <Thermostat sx={{ color: 'error.main', fontSize: 20 }} />
                      </Box>
                      <Typography variant="h5" fontWeight="bold">
                        {wellDetails.current.temperature?.toFixed(1) || 'N/A'}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        °C
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              </Grid>

              {wellDetails.location && (
                <Card sx={{ mb: 3 }}>
                  <CardContent>
                    <Typography variant="h6" gutterBottom fontWeight="bold">
                      Location Information
                    </Typography>
                    <Grid container spacing={2}>
                      <Grid item xs={12} sm={6}>
                        <Typography variant="body2" color="text.secondary">
                          Field
                        </Typography>
                        <Typography variant="body1" fontWeight="medium">
                          {wellDetails.location.field}
                        </Typography>
                      </Grid>
                      <Grid item xs={12} sm={3}>
                        <Typography variant="body2" color="text.secondary">
                          Latitude
                        </Typography>
                        <Typography variant="body1" fontWeight="medium">
                          {wellDetails.location.latitude.toFixed(4)}°
                        </Typography>
                      </Grid>
                      <Grid item xs={12} sm={3}>
                        <Typography variant="body2" color="text.secondary">
                          Longitude
                        </Typography>
                        <Typography variant="body1" fontWeight="medium">
                          {wellDetails.location.longitude.toFixed(4)}°
                        </Typography>
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>
              )}

              <Divider sx={{ my: 3 }} />

              {/* Historical Charts */}
              <Typography variant="h6" gutterBottom fontWeight="bold" mb={2}>
                Historical Trends (Last 30 Days)
              </Typography>
              <Grid container spacing={2}>
                <Grid item xs={12} md={8}>
                  <Paper sx={{ p: 2 }}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Flow Rate & Pressure
                    </Typography>
                    <Box height={300} mt={1}>
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={historyChartData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="date" />
                          <YAxis yAxisId="left" />
                          <YAxis yAxisId="right" orientation="right" />
                          <RechartsTooltip />
                          <Legend />
                          <Area
                            yAxisId="left"
                            type="monotone"
                            dataKey="flowRate"
                            stroke="#007BFF"
                            fill="#007BFF"
                            fillOpacity={0.3}
                            name="Flow Rate (bbl/day)"
                          />
                          <Line
                            yAxisId="right"
                            type="monotone"
                            dataKey="pressure"
                            stroke="#FFC107"
                            strokeWidth={2}
                            name="Pressure (PSI)"
                            dot={{ r: 3 }}
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </Box>
                  </Paper>
                </Grid>
                <Grid item xs={12} md={4}>
                  <Paper sx={{ p: 2 }}>
                    <Typography variant="subtitle2" color="text.secondary" gutterBottom>
                      Reserves Trend
                    </Typography>
                    <Box height={300} mt={1}>
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={historyChartData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="date" />
                          <YAxis />
                          <RechartsTooltip />
                          <Line
                            type="monotone"
                            dataKey="reserves"
                            stroke="#28A745"
                            strokeWidth={2}
                            name="Reserves (bbl)"
                            dot={{ r: 3 }}
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </Box>
                  </Paper>
                </Grid>
              </Grid>
            </Box>
          ) : (
            <Typography>No data available</Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Wells;
