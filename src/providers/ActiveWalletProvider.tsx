import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { Address } from 'thirdweb';
import { avalanche, ChainOptions } from 'thirdweb/chains';
import { useActiveWallet, useActiveWalletChain, useActiveWalletConnectionStatus } from 'thirdweb/react';
import { Account, Wallet, WalletId } from 'thirdweb/wallets';
import { useSwitchChain } from 'wagmi';

interface ActiveWalletContextType {
  account: Account | undefined;
  address: Address | undefined;
  isConnected: boolean;
  wallet: Wallet<WalletId> | undefined; // You can define a more specific type based on thirdweb's wallet structure
  chain: Readonly<
    ChainOptions & {
      rpc: string;
    }
  >;
  chainId: number;
}

const ActiveWalletContext = createContext<ActiveWalletContextType | undefined>(undefined);

export const useActiveWalletContext = (): ActiveWalletContextType => {
  const context = useContext(ActiveWalletContext);
  if (!context) {
    throw new Error('useActiveWalletContext must be used within an ActiveWalletProvider');
  }
  return context;
};

interface ActiveWalletProviderProps {
  children: ReactNode;
}

export const ActiveWalletProvider: React.FC<ActiveWalletProviderProps> = ({ children }) => {
  const wallet = useActiveWallet(); // Get the active wallet from thirdweb
  const status = useActiveWalletConnectionStatus(); // Get the connection status
  const chain = useActiveWalletChain(); // Get the active chain ID
  const [account, setAccount] = useState<Account | undefined>(undefined);
  const [address, setAddress] = useState<Address | undefined>(undefined);

  const isConnected = status === 'connected';
  const activeChain = chain ? chain : avalanche;

  const { switchChain } = useSwitchChain();

  useEffect(() => {
    if (wallet && status === 'connected') {
      setAddress(wallet.getAccount()?.address as Address); // Update the wallet address when connected
      setAccount(wallet.getAccount());
    } else {
      setAddress(undefined); // Clear the address when disconnected
    }
  }, [wallet, status, chain]);

  wallet?.subscribe('chainChanged', (chain) => {
    switchChain({
      chainId: chain.id,
    });
  });

  wallet?.subscribe('accountChanged', (account) => {
    setAddress(account.address as Address);
  });

  return (
    <ActiveWalletContext.Provider
      value={{ account, address, isConnected, wallet, chain: activeChain, chainId: activeChain.id }}
    >
      {children}
    </ActiveWalletContext.Provider>
  );
};
