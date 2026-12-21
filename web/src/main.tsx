import React from 'react';
import ReactDOM from 'react-dom/client';
import { QueryProvider } from '@tanstack/react-query';
import queryClient from './queryClient';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './index.css';
import './App.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <BrowserRouter>
      <QueryProvider provider={queryClient}>
        <App />
      </QueryProvider>
    </BrowserRouter>
  </React.StrictMode>
);