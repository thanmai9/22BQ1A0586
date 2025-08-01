import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AppBar, Toolbar, Typography, Container, Link } from '@mui/material';
import ShortenerPage from './components/ShortenerPage';
import StatsPage from './components/StatsPage';

function App() {
  return (
    <Router>
      <AppBar position="static">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            URL Shortener
          </Typography>
          <Link href="/" color="inherit" sx={{ mr: 2 }}>
            Shortener
          </Link>
          <Link href="/stats" color="inherit">
            Statistics
          </Link>
        </Toolbar>
      </AppBar>
      
      <Container>
        <Routes>
          <Route path="/" element={<ShortenerPage />} />
          <Route path="/stats" element={<StatsPage />} />
        </Routes>
      </Container>
    </Router>
  );
}

export default App;