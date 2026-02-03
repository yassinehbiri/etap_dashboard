import React, { useState, useEffect } from 'react';
import { Box, Typography, Paper, CircularProgress, Card, CardContent, Chip } from '@mui/material';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import { Icon } from 'leaflet';
import { motion } from 'framer-motion';
import { dataAPI } from '../services/api';
import { toast } from 'react-toastify';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons in React-Leaflet
delete Icon.Default.prototype._getIconUrl;
Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const MapPage = () => {
  const [wells, setWells] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedWell, setSelectedWell] = useState(null);

  useEffect(() => {
    fetchWells();
    const interval = setInterval(fetchWells, 30000);
    return () => clearInterval(interval);
  }, []);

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

  const getStatusColor = (status) => {
    switch (status) {
      case 'operational':
        return '#28A745';
      case 'maintenance':
        return '#FFC107';
      case 'alert':
        return '#DC3545';
      case 'shutdown':
        return '#6C757D';
      default:
        return '#007BFF';
    }
  };

  const getStatusIcon = (status) => {
    const color = getStatusColor(status);
    return new Icon({
      iconUrl: `data:image/svg+xml;base64,${btoa(`
        <svg xmlns="http://www.w3.org/2000/svg" width="25" height="41" viewBox="0 0 25 41">
          <path fill="${color}" d="M12.5 0C5.6 0 0 5.6 0 12.5c0 8.1 12.5 28.5 12.5 28.5S25 20.6 25 12.5C25 5.6 19.4 0 12.5 0zm0 17c-2.5 0-4.5-2-4.5-4.5s2-4.5 4.5-4.5 4.5 2 4.5 4.5-2 4.5-4.5 4.5z"/>
        </svg>
      `)}`,
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [0, -41],
    });
  };

  // Center of Tunisia
  const center = [33.8869, 10.1815];

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom fontWeight="bold" mb={3}>
        Wells Map - Tunisia
      </Typography>

      <Paper sx={{ height: 'calc(100vh - 200px)', minHeight: 600, position: 'relative' }}>
        <MapContainer
          center={center}
          zoom={7}
          style={{ height: '100%', width: '100%', zIndex: 0 }}
          scrollWheelZoom={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {wells.map((well) => (
            <React.Fragment key={well.wellId}>
              <Marker
                position={[well.location.latitude, well.location.longitude]}
                icon={getStatusIcon(well.status)}
                eventHandlers={{
                  click: () => setSelectedWell(well),
                }}
              >
                <Popup>
                  <Box>
                    <Typography variant="h6" fontWeight="bold" gutterBottom>
                      {well.wellName}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      <strong>Well ID:</strong> {well.wellId}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      <strong>Field:</strong> {well.location.field}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      <strong>Status:</strong>{' '}
                      <Chip
                        label={well.status}
                        size="small"
                        sx={{
                          bgcolor: getStatusColor(well.status),
                          color: 'white',
                          height: 20,
                          fontSize: '0.7rem',
                        }}
                      />
                    </Typography>
                    <Typography variant="body2">
                      <strong>Flow Rate:</strong> {well.flowRate.toFixed(2)} bbl/day
                    </Typography>
                    <Typography variant="body2">
                      <strong>Pressure:</strong> {well.pressure.toFixed(2)} PSI
                    </Typography>
                    <Typography variant="body2">
                      <strong>Reserves:</strong> {well.reserves.toLocaleString()} bbl
                    </Typography>
                  </Box>
                </Popup>
              </Marker>
              <Circle
                center={[well.location.latitude, well.location.longitude]}
                radius={50000}
                pathOptions={{
                  color: getStatusColor(well.status),
                  fillColor: getStatusColor(well.status),
                  fillOpacity: 0.1,
                  weight: 2,
                }}
              />
            </React.Fragment>
          ))}
        </MapContainer>
      </Paper>

      {selectedWell && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          style={{ marginTop: 16 }}
        >
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom fontWeight="bold">
                {selectedWell.wellName}
              </Typography>
              <Box display="flex" flexWrap="wrap" gap={2} mt={2}>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Flow Rate
                  </Typography>
                  <Typography variant="h6" fontWeight="bold">
                    {selectedWell.flowRate.toFixed(2)} bbl/day
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Pressure
                  </Typography>
                  <Typography variant="h6" fontWeight="bold">
                    {selectedWell.pressure.toFixed(2)} PSI
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Reserves
                  </Typography>
                  <Typography variant="h6" fontWeight="bold">
                    {selectedWell.reserves.toLocaleString()} bbl
                  </Typography>
                </Box>
                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Status
                  </Typography>
                  <Chip
                    label={selectedWell.status}
                    sx={{
                      bgcolor: getStatusColor(selectedWell.status),
                      color: 'white',
                      mt: 0.5,
                    }}
                  />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </Box>
  );
};

export default MapPage;

