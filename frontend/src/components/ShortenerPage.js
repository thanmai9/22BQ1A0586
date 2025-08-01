import React, { useState } from 'react';
import {
  Container,
  Typography,
  TextField,
  Button,
  Grid,
  Card,
  CardContent,
  Box,
  CircularProgress,
  Alert,
  IconButton,
  InputAdornment,
  Paper
} from '@mui/material';
import { Add, Delete, ContentCopy, Link } from '@mui/icons-material';
import { apiLogger, responseLogger, errorLogger } from './LoggingMiddleware';
import axios from 'axios';

const API_URL = 'http://localhost:3001';

axios.interceptors.request.use(apiLogger);
axios.interceptors.response.use(responseLogger, errorLogger);

const ShortenerPage = () => {
  const [urls, setUrls] = useState([
    { longUrl: '', validityMinutes: 30, customShortcode: '', error: '' }
  ]);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');

    const handleInputChange = (index, field, value) => {
    const newUrls = [...urls];
    newUrls[index][field] = value;
    newUrls[index].error = '';
    setUrls(newUrls);
  };

  const addUrlField = () => {
    if (urls.length < 5) {
      setUrls([...urls, { longUrl: '', validityMinutes: 30, customShortcode: '', error: '' }]);
    }
  };

  const removeUrlField = (index) => {
    if (urls.length > 1) {
      const newUrls = [...urls];
      newUrls.splice(index, 1);
      setUrls(newUrls);
    }
  };

  const validateUrl = (url) => {
    try {
      new URL(url);
      return true;
    } catch (e) {
      return false;
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    setApiError('');
    
    // Validate all URLs
    const validationErrors = urls.map(url => {
      if (!url.longUrl) return 'URL is required';
      if (!validateUrl(url.longUrl)) return 'Invalid URL format';
      if (url.customShortcode && !/^[a-zA-Z0-9]+$/.test(url.customShortcode)) {
        return 'Custom shortcode must be alphanumeric';
      }
      return '';
    });

    if (validationErrors.some(error => error)) {
      const newUrls = urls.map((url, i) => ({
        ...url,
        error: validationErrors[i]
      }));
      setUrls(newUrls);
      setLoading(false);
      return;
    }

    try {
      const promises = urls.map(url => 
        axios.post(`${API_URL}/shorturls`, {
          longUrl: url.longUrl,
          validityMinutes: url.validityMinutes,
          customShortcode: url.customShortcode || undefined
        })
      );

      const responses = await Promise.all(promises);
      setResults(responses.map(res => res.data));
    } catch (error) {
      setApiError('Failed to create short URLs. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };
  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Paper elevation={0} sx={{ p: 3, mb: 3, backgroundColor: 'background.paper' }}>
        <Typography variant="h4" gutterBottom sx={{ fontWeight: 600, color: 'primary.main' }}>
          <Link color="primary" sx={{ verticalAlign: 'middle', mr: 1 }} />
          URL Shortener
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
          Create short, memorable links for your long URLs
        </Typography>
        
        {apiError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {apiError}
          </Alert>
        )}
      </Paper>

      <Card sx={{ mb: 3, boxShadow: 3 }}>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2, fontWeight: 500 }}>
            URL Details
          </Typography>
          
          {urls.map((url, index) => (
            <Box key={index} sx={{ mb: 3, p: 2, backgroundColor: 'background.default', borderRadius: 1 }}>
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Long URL"
                    variant="outlined"
                    size="small"
                    value={url.longUrl}
                    onChange={(e) => handleInputChange(index, 'longUrl', e.target.value)}
                    error={!!url.error}
                    helperText={url.error}
                  />
                </Grid>
                <Grid item xs={6} md={2}>
                  <TextField
                    fullWidth
                    label="Validity (minutes)"
                    type="number"
                    variant="outlined"
                    size="small"
                    value={url.validityMinutes}
                    onChange={(e) => handleInputChange(index, 'validityMinutes', e.target.value)}
                    InputProps={{ inputProps: { min: 1 } }}
                  />
                </Grid>
                <Grid item xs={5} md={3}>
                  <TextField
                    fullWidth
                    label="Custom Shortcode"
                    variant="outlined"
                    size="small"
                    value={url.customShortcode}
                    onChange={(e) => handleInputChange(index, 'customShortcode', e.target.value)}
                  />
                </Grid>
                <Grid item xs={1}>
                  <IconButton 
                    onClick={() => removeUrlField(index)} 
                    disabled={urls.length === 1}
                    color="error"
                    sx={{ '&:hover': { backgroundColor: 'error.light' } }}
                  >
                    <Delete />
                  </IconButton>
                </Grid>
              </Grid>
            </Box>
          ))}
          
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
            <Button 
              variant="text"
              startIcon={<Add />}
              onClick={addUrlField}
              disabled={urls.length >= 5}
              sx={{ textTransform: 'none' }}
            >
              Add another URL
            </Button>
            <Button 
              variant="contained"
              color="primary"
              onClick={handleSubmit}
              disabled={loading}
              startIcon={loading ? <CircularProgress size={20} /> : null}
              sx={{ 
                textTransform: 'none',
                px: 3,
                '&:hover': { boxShadow: 2 }
              }}
            >
              {loading ? 'Processing...' : 'Shorten URLs'}
            </Button>
          </Box>
        </CardContent>
      </Card>
      
      {results.length > 0 && (
        <Card sx={{ boxShadow: 3 }}>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 2, fontWeight: 500 }}>
              Your Shortened URLs
            </Typography>
            {results.map((result, index) => (
              <Paper key={index} elevation={0} sx={{ 
                mb: 2, 
                p: 2, 
                border: '1px solid',
                borderColor: 'divider',
                borderRadius: 1,
                '&:hover': { borderColor: 'primary.main' }
              }}>
                <Grid container spacing={2} alignItems="center">
                  <Grid item xs={12} md={8}>
                    <Typography variant="subtitle1" sx={{ fontWeight: 500 }}>
                      {result.shortUrl}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                      Original: {urls[index].longUrl}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Expires: {new Date(result.expiresAt).toLocaleString()}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} md={4} sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <Button 
                      variant="outlined"
                      size="small"
                      startIcon={<ContentCopy />}
                      onClick={() => copyToClipboard(result.shortUrl)}
                      sx={{ textTransform: 'none' }}
                    >
                      Copy
                    </Button>
                  </Grid>
                </Grid>
              </Paper>
            ))}
          </CardContent>
        </Card>
      )}
    </Container>
  );
};

export default ShortenerPage;