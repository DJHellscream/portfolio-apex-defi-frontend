import Apex from '@/components/Management/Apex';
import { allowedWallets } from '@/config/constants/constants';
import { useActiveWalletContext } from '@/providers/ActiveWalletProvider';

const ApexManagement = () => {
  const account = useActiveWalletContext();
  const canViewManagement = allowedWallets.includes(account.address ?? '');

  return <>{canViewManagement ? <Apex /> : null}</>;
};

export default ApexManagement;
