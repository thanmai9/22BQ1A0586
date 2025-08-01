import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  TextField,
  Button,
  Card,
  CardContent,
  Box,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import Grid from '@mui/material/Grid';
import { Search } from '@mui/icons-material';
import { apiLogger, responseLogger, errorLogger } from './LoggingMiddleware';
import axios from 'axios';

const API_URL = 'http://localhost:3001';

axios.interceptors.request.use(apiLogger);
axios.interceptors.response.use(responseLogger, errorLogger);

const StatsPage = () => {
  const [shortcode, setShortcode] = useState('');
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async () => {
    if (!shortcode.trim()) {
      setError('Please enter a shortcode');
      return;
    }
    
    setLoading(true);
    setError('');
    
    try {
      const response = await axios.get(`${API_URL}/shorturls/${shortcode}`);
      setStats(response.data);
    } catch (err) {
      setError('Short URL not found or expired');
      setStats(null);
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    { field: 'timestamp', headerName: 'Timestamp', width: 200,
      valueFormatter: (params) => new Date(params.value).toLocaleString() },
    { field: 'referrer', headerName: 'Source', width: 150 },
    { field: 'ip', headerName: 'IP Address', width: 150 }
  ];

  return (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      <Typography variant="h4" gutterBottom>
        URL Statistics
      </Typography>
      
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Box sx={{ display: 'flex', gap: 2 }}>
            <TextField
              fullWidth
              label="Enter Shortcode"
              value={shortcode}
              onChange={(e) => setShortcode(e.target.value)}
              error={!!error}
              helperText={error}
            />
            <Button 
              variant="contained" 
              onClick={handleSearch}
              disabled={loading}
              startIcon={<Search />}
            >
              Search
            </Button>
          </Box>
        </CardContent>
      </Card>
      
      {stats && (
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom>
              Statistics for {shortcode}
            </Typography>
            
            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid item xs={12} md={6}>
                <Typography variant="body1">
                  <strong>Original URL:</strong> {stats.longUrl}
                </Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="body1">
                  <strong>Total Clicks:</strong> {stats.clickCount}
                </Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="body1">
                  <strong>Created:</strong> {new Date(stats.createdAt).toLocaleString()}
                </Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="body1">
                  <strong>Expires:</strong> {new Date(stats.expiresAt).toLocaleString()}
                </Typography>
              </Grid>
            </Grid>
            
            <Typography variant="h6" gutterBottom>
              Click Details
            </Typography>
            <div style={{ height: 400, width: '100%' }}>
              <DataGrid
                rows={stats.clicks.map((click, index) => ({ id: index, ...click }))}
                columns={columns}
                pageSize={5}
                rowsPerPageOptions={[5]}
              />
            </div>
          </CardContent>
        </Card>
      )}
    </Container>
  );
};

export default StatsPage;