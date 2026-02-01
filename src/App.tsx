import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppProvider } from '@/context/AppContext';
import { ToastProvider } from '@/context/ToastContext';
import { Layout } from '@/components/layout';
import {
  HomePage,
  BrowsePage,
  SearchPage,
  TermPage,
  AppendixPage,
  AdminPage,
  StatisticsPage,
  NotFoundPage,
} from '@/pages';

const App: React.FC = () => {
  return (
    <ToastProvider>
      <AppProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<HomePage />} />
              <Route path="browse" element={<BrowsePage />} />
              <Route path="search" element={<SearchPage />} />
              <Route path="term/:id" element={<TermPage />} />
              <Route path="appendix/:id" element={<AppendixPage />} />
              <Route path="admin" element={<AdminPage />} />
              <Route path="statistics" element={<StatisticsPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AppProvider>
    </ToastProvider>
  );
};

export default App;
