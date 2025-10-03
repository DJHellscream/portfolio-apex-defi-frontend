import { ListItemText, Typography } from '@mui/material';
import { red } from '@mui/material/colors';

export const avaxBenefitOne = ({ secondaryColor }: { secondaryColor?: string }) => (
  <ListItemText
    primary={
      <Typography>
        <span style={{ color: secondaryColor }}>
          <b>BURST</b>
        </span>{' '}
        onto multiple DEXs
      </Typography>
    }
    secondary="Liquidity can be added to Apex, LFJ, Pharaoh and/or Pangolin"
  />
);

export const avaxBenefitTwo = (
  <ListItemText
    primary={
      <Typography>
        Receive <b>BONUS</b> <span style={{ color: red[400] }}> $AVAX</span>
      </Typography>
    }
    secondary={
      <Typography variant="subtitle2" color={'text.secondary'}>
        <b>0.25%</b> of all buys/sells, 4% of raised AVAX as bonus
      </Typography>
    }
  />
);

export const avaxBenefitFour = (
  <ListItemText
    primary={<Typography>Single-sided and LP Staking pools</Typography>}
    secondary="Stake tokens to earn LP and stake LP to earn $APEX"
  />
);

export const baseBenefitOne = ({ secondaryColor }: { secondaryColor?: string }) => (
  <ListItemText
    primary={
      <Typography>
        <span style={{ color: secondaryColor }}>
          <b>BURST</b>
        </span>{' '}
        onto multiple DEXs
      </Typography>
    }
    secondary="Liquidity can be added to Apex, Aerodrome, and/or Uniswap"
  />
);

export const baseBenefitTwo = ({ primaryColor }: { primaryColor?: string }) => (
  <ListItemText
    primary={
      <Typography>
        Receive <b>BONUS</b> <span style={{ color: primaryColor }}> $ETH</span>
      </Typography>
    }
    secondary={
      <Typography variant="subtitle2" color={'text.secondary'}>
        <b>0.25%</b> of all buys/sells, 4% of raised ETH as bonus
      </Typography>
    }
  />
);

export const baseBenefitFour = (
  <ListItemText primary={<Typography>Single-sided staking pool</Typography>} secondary="Stake tokens to earn LP" />
);
