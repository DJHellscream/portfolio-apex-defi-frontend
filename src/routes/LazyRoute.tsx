import Fallback from '@/pages/Fallback/Fallback';
import { Suspense } from 'react';
import ResettableErrorBoundary from './ResettableErrorBoundary';

const LazyRoute = ({
  Component,
  fallback = <Fallback />,
}: {
  Component: React.LazyExoticComponent<any>;
  fallback?: React.ReactNode;
}) => {
  return (
    <Suspense fallback={fallback}>
      <ResettableErrorBoundary>
        <Component />
      </ResettableErrorBoundary>
    </Suspense>
  );
};

export default LazyRoute;
