import ErrorBoundary from '@/routes/ErrorBoundary';
import React, { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';

const ResettableErrorBoundary = ({ children }: { children: ReactNode }) => {
  const location = useLocation();

  return <ErrorBoundary key={location.pathname}>{children}</ErrorBoundary>;
};

export default ResettableErrorBoundary;
