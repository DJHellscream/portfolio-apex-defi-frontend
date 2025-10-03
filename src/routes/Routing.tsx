import React, { lazy } from 'react';
import { Routes, Route, Outlet } from 'react-router-dom';
import { PrivacyPolicy, TermsOfService } from '@/components/Disclaimers';
import { BurstFactoryTokensProvider } from '@/providers/BurstFactoryTokensProvider';
import { useChainId } from 'wagmi';
import ADDRESSES from '@/config/constants/contracts';
import { ChainId } from '@/config/chains';
import { burstChainList, premierChainList } from '@/config/constants/constants';
import LazyRoute from './LazyRoute';
import Home from '@/pages/Home/Home';
import ResettableErrorBoundary from './ResettableErrorBoundary';
import { PremierFactoryProvider } from '@/providers/PremierFactoryProvider';

// Lazy load the route components
const Factory = lazy(() => import('@/pages/Factory/Factory'));
const Trade = lazy(() => import('@/pages/Trade/Trade'));
const Dashboard = lazy(() => import('@/pages/Dashboard/Dashboard'));
const Locker = lazy(() => import('@/pages/Locker/Locker'));
const WrapFactory = lazy(() => import('@/pages/Factory/WrapFactory'));
const Farms = lazy(() => import('@/pages/Earn/Farms'));
const Analytics = lazy(() => import('@/pages/Analytics/Analytics'));
const ApexManagement = lazy(() => import('@/pages/Management/ApexManagement'));
const Burst = lazy(() => import('@/pages/Burst/Burst'));
const BurstToken = lazy(() => import('@/components/Burst/BurstToken'));
const BurstCreate = lazy(() => import('@/pages/Burst/BurstCreate'));
const BurstNotAvailable = lazy(() => import('@/pages/Burst/BurstNotAvailable'));
const ApexPremier = lazy(() => import('@/pages/Premier/ApexPremier'));
const Premier = lazy(() => import('@/components/Premier/Event/Premier'));
const PremierApply = lazy(() => import('@/components/Premier/PremierApply'));
const PremierManage = lazy(() => import('@/components/Premier/Manage/PremierManage'));
const PremierBulletinBoard = lazy(() => import('@/components/Premier/BulletinBoard/PremierBulletinBoard'));
const PremierNotAvailable = lazy(() => import('@/pages/Premier/PremierNotAvailable'));
const SwapV2 = lazy(() => import('@/components/TradeV2/SwapV2'));

const Routing = () => {
  const activeChainId: ChainId = useChainId();
  const burstFactoryAddress = ADDRESSES.BURST_FACTORY_ADDRESS[activeChainId];
  const isBurstAvailable = burstChainList.includes(activeChainId);
  const premierFactoryAddress = ADDRESSES.PREMIER_FACTORY_ADDRESS[activeChainId];
  const isPremierAvailable = premierChainList.includes(activeChainId);

  return (
    <Routes>
      {/* Home Route (Non-Lazy) */}
      <Route
        path="*"
        element={
          <ResettableErrorBoundary>
            <Home />
          </ResettableErrorBoundary>
        }
      />
      {/* Lazy-Loaded Routes */}
      <Route path="/factory" element={<LazyRoute Component={Factory} />} />
      <Route path="/trade" element={<LazyRoute Component={Trade} />} />
      <Route path="/swap" element={<LazyRoute Component={SwapV2} />} />
      <Route path="/trade/:tokenAddress" element={<LazyRoute Component={Trade} />} />
      <Route path="/dashboard" element={<LazyRoute Component={Dashboard} />} />
      <Route path="/dashboard/:tokenAddress" element={<LazyRoute Component={Dashboard} />} />
      <Route path="/privacy-policy" element={<PrivacyPolicy />} />
      <Route path="/terms-of-service" element={<TermsOfService />} />
      <Route path="/locker" element={<LazyRoute Component={Locker} />} />
      <Route path="/apex-it" element={<LazyRoute Component={WrapFactory} />} />
      <Route path="/earn" element={<LazyRoute Component={Farms} />} />
      <Route
        path="/burst/*"
        element={
          isBurstAvailable ? (
            <BurstFactoryTokensProvider burstFactoryAddress={burstFactoryAddress}>
              <Routes>
                <Route path="" element={<LazyRoute Component={Burst} />} />
                <Route path=":tokenAddress" element={<LazyRoute Component={BurstToken} />} />
              </Routes>
            </BurstFactoryTokensProvider>
          ) : (
            <LazyRoute Component={BurstNotAvailable} />
          )
        }
      />
      <Route
        path="/burstFactory"
        element={isBurstAvailable ? <LazyRoute Component={BurstCreate} /> : <LazyRoute Component={BurstNotAvailable} />}
      />
      {isPremierAvailable ? (
        <>
          {/* Routes that need the PremierFactoryProvider */}
          <Route
            element={
              <PremierFactoryProvider premierFactoryAddress={premierFactoryAddress}>
                <Outlet />
              </PremierFactoryProvider>
            }
          >
            {/* Only these routes get the provider */}
            <Route path="/premier" element={<LazyRoute Component={ApexPremier} />} />
            <Route path="/premier/manage" element={<LazyRoute Component={PremierManage} />} />
            <Route path="/premier/bulletin-board" element={<LazyRoute Component={PremierBulletinBoard} />} />
            <Route path="/premier/:tokenAddress" element={<LazyRoute Component={Premier} />} />
          </Route>

          {/* Routes that do not need the PremierFactoryProvider */}
          <Route path="/premier/apply" element={<LazyRoute Component={PremierApply} />} />
        </>
      ) : (
        <Route path="/premier/*" element={<LazyRoute Component={PremierNotAvailable} />} />
      )}
      <Route path="/analytics" element={<LazyRoute Component={Analytics} />} />
      <Route path="/throne" element={<LazyRoute Component={ApexManagement} />} />
    </Routes>
  );
};

export default Routing;
