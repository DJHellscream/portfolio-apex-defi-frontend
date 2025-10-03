import { ThemeProvider, createTheme, responsiveFontSizes } from '@mui/material/styles';
import { useAppSelector } from '@/app/store';
import { PaletteMode } from '@mui/material';
import React from 'react';
import { blue } from '@mui/material/colors';
import RubikScribble from '@/assets/fonts/RubikScribble-Regular.ttf';
import IntegralCF from '@/assets/fonts/Fontspring-integralcf-extrabold.otf';
import RobotoSlabVariable from '@/assets/fonts/RobotoSlab-VariableFont_wght.ttf';
import RubikeMonoOne from '@/assets/fonts/RubikMonoOne-Regular.ttf';

export const secondaryColor = '#fc8719';

type Props = {
  children?: React.ReactNode;
};

declare module '@mui/material/styles' {
  // index signature type gradients

  interface TypeGradient {
    [key: string]: string;
  }

  interface Palette {
    gradient: TypeGradient;
    text: TypeText2;
  }
  interface TypeColor {
    Darkest?: string;
    Darker?: string;
    Dark?: string;
    Base?: string;
    Light?: string;
    Lighter?: string;
    Lightest?: string;
    White?: string;
  }
  interface TypeText2 {
    primary: string;
    secondary: string;
    disabled: string;
  }
  interface PaletteOptions {
    gradient: TypeGradient;
    Ink: TypeColor;
    Sky: TypeColor;
    Red: TypeColor;
    Green: TypeColor;
    Orange: TypeColor;
  }

  interface TypeBackground {
    opposite: string;
  }
  interface TypographyVariants {
    CTA1: React.CSSProperties;
    CTA2: React.CSSProperties;
    CTA3: React.CSSProperties;
    body3: React.CSSProperties;
    body4: React.CSSProperties;
    Body1: React.CSSProperties;
    Body2: React.CSSProperties;
    Body3: React.CSSProperties;
    Body1Medium: React.CSSProperties;
    Body1SemiBold: React.CSSProperties;
  }

  // allow configuration using `createTheme`
  interface TypographyVariantsOptions {
    CTA1?: React.CSSProperties;
    CTA2?: React.CSSProperties;
    CTA3?: React.CSSProperties;
    body3?: React.CSSProperties;
    body4?: React.CSSProperties;
    Body1?: React.CSSProperties;
    Body2?: React.CSSProperties;
    Body3?: React.CSSProperties;
    Body1Medium?: React.CSSProperties;
    Body1SemiBold?: React.CSSProperties;
  }
}
declare module '@mui/material/Typography' {
  interface TypographyPropsVariantOverrides {
    CTA1: true;
    CTA2: true;
    CTA3: true;
    body3: true;
    body4: true;
    Body1: true;
    Body2: true;
    Body3: true;
    Body1Medium: true;
    Body1SemiBold: true;
  }
}
export const AppThemeProvider: React.FC<Props> = ({ children }) => {
  const mode = useAppSelector((state) => state.user.mode);
  const theme = responsiveFontSizes(
    createTheme({
      palette: {
        mode: mode as PaletteMode,
        primary: {
          main: blue['A400'],
        },
        secondary: {
          main: '#fc8719',
        },
        Ink: {
          Darkest: '#000000',
          Darker: '#222222',
          Dark: '#303437',
          Base: '#404446',
          Light: '#6C7072',
          Lighter: '#72777A',
        },
        Sky: {
          Dark: '#979C9E',
          Base: '#CDCFD0',
          Light: '#E3E5E5',
          Lighter: '#F2F4F5',
          Lightest: '#F7F9FA',
          White: '#FFFFFF',
        },
        Red: {
          Darkest: '#6B0206',
          Base: '#E8282B',
          Light: '#F94739',
          Lighter: '#FF9898',
          Lightest: '#FFE5E5',
        },
        Green: {
          Darkest: '#0A4C0A',
          Base: '#0F8B0F',
          Light: '#1EB01E',
          Lighter: '#7FF77F',
          Lightest: '#E5FFE5',
        },
        Orange: {
          Darkest: '#6B0206',
          Base: '#DF9000',
          Light: '#F94739',
          Lighter: '#FF9898',
          Lightest: '#FFE5E5',
        },
        background: {
          default: 'rgb(22, 27, 34)',
          opposite: '#FCFBFA',
          paper: '#131313',
        },
        text: {
          primary: '#FFFFFF',
          secondary: '#999999',
          disabled: '#C3C1BD',
        },

        grey: {
          50: mode === 'dark' ? 'hsl(0, 0%, 10%)' : 'hsl(0, 5%, 95%)',
          100: mode === 'dark' ? 'hsl(0, 0%, 20%)' : 'hsl(0, 0%, 90%)',
          200: mode === 'dark' ? 'hsl(0, 0%, 30%)' : 'hsl(0, 0%, 80%)',
          300: mode === 'dark' ? 'hsl(0, 0%, 40%)' : 'hsl(0, 0%, 70%)',
          400: mode === 'dark' ? 'hsl(0, 0%, 50%)' : 'hsl(0, 0%, 60%)',
          500: mode === 'dark' ? 'hsl(0, 0%, 60%)' : 'hsl(0, 0%, 50%)',
          600: mode === 'dark' ? 'hsl(0, 0%, 70%)' : 'hsl(0, 0%, 40%)',
          700: mode === 'dark' ? 'hsl(0, 0%, 80%)' : 'hsl(0, 0%, 30%)',
          800: mode === 'dark' ? 'hsl(0, 0%, 90%)' : 'hsl(0, 0%, 20%)',
          900: mode === 'dark' ? 'hsl(0, 5%, 95%)' : 'hsl(0, 0%, 10%)',
        },
        gradient: {
          bronze: 'linear-gradient(180deg, #9C6D3E 0%, #E8C8A9 100%)',
          silver: 'linear-gradient(180deg, #808080 0%, #DFDFDF 100%)',
          gold: 'linear-gradient(180deg, #A3873C 0%, #E3D294 100%)',
        },
      },

      typography: {
        fontFamily: 'RobotoSlabVariable, sans-serif',

        h1: {
          fontSize: '26px',
          fontWeight: '600',
          // lineHeight: '33px',
        },
        h2: {
          fontSize: '22px',
          fontWeight: '600',
          // lineHeight: '28px',
        },
        h3: {
          fontSize: '20px',
          fontWeight: '600',
          // lineHeight: '25px',
        },
        h4: {
          fontSize: '18px',
          fontWeight: '600',
          // lineHeight: '23px',
        },
        h5: {
          fontSize: '16px',
          fontWeight: '500',
          // lineHeight: '20px',
        },

        CTA1: {
          fontSize: '28px',
          fontWeight: '500',
          // lineHeight: '35px',
        },
        CTA2: {
          fontSize: '18px',
          fontWeight: '500',
          // lineHeight: '23px',
        },
        CTA3: {
          fontSize: '16px',
          fontWeight: '400',
          // lineHeight: '20px',
        },
        Body1: {
          fontFamily: 'Lato, sans-serif',
          fontSize: '14px',
          fontWeight: '400',
          // lineHeight: '18px',
        },
        Body2: {
          fontFamily: 'Lato, sans-serif',
          fontSize: '13px',
          fontWeight: '400',
          // lineHeight: '16px',
        },
        Body3: {
          fontFamily: 'Lato, sans-serif',
          fontSize: '12px',
          fontWeight: '400',
          // lineHeight: '14px',
        },
        Body1Medium: {
          fontFamily: 'Lato, sans-serif',
          fontSize: '14px',
          fontWeight: '500',
          // lineHeight: '17px',
        },
        Body1SemiBold: {
          fontFamily: 'Lato, sans-serif',
          fontSize: '14px',
          fontWeight: '600',
          // lineHeight: '17px',
        },
        body3: {
          fontSize: '12px',
          // lineHeight: '16px',
          display: 'block',
        },
        body4: {
          fontSize: '10px',
          // lineHeight: '14px',
          display: 'block',
        },
      },
      components: {
        MuiButton: {
          variants: [
            {
              props: { variant: 'premier' },
              style: ({ theme }) => ({
                background: 'linear-gradient(45deg, #FF8F00 30%, #FFD700 90%)',
                borderRadius: '8px',
                height: '48px',
                boxShadow: '0 3px 5px 2px rgba(255, 143, 0, 0.3)',
                color: '#1A1A1A',
                fontWeight: 600,
                textTransform: 'none',
                transition: 'all 0.3s ease-in-out',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: '0 6px 10px 4px rgba(255, 143, 0, 0.3)',
                  background: 'linear-gradient(45deg, #FFD700 30%, #FFA726 90%)',
                },
                '& .MuiButton-endIcon': {
                  marginLeft: 1,
                  transition: 'transform 0.3s ease-in-out',
                },
                '&:hover .MuiButton-endIcon': {
                  transform: 'translateX(4px)',
                },
                '&.Mui-disabled': {
                  background: 'linear-gradient(45deg, rgba(255, 143, 0, 0.12) 30%, rgba(255, 215, 0, 0.12) 90%)',
                  color: 'rgba(0, 0, 0, 0.26)',
                  boxShadow: 'none',
                  cursor: 'not-allowed',
                },
              }),
            },
          ],
          styleOverrides: {
            root: ({ theme }) => ({
              backgroundColor: theme.palette.primary.main,
              borderRadius: '33px', // Rounded corners for the button
              // Enhanced box shadow for a stronger 3D effect
              boxShadow: '0 4px 10px rgba(0, 0, 0, 0.8)', // Softer shadow
              height: '45px',
              // Text color
              color: '#fff',
              fontWeight: 'bold',
              fontSize: '16px',
              // Padding and transition for a better feel on click
              padding: '10px 20px',
              transition: 'all 0.3s ease',
              '&:hover': {
                backgroundColor: theme.palette.secondary.main,
                transform: 'translateY(-1px)',
                boxShadow: '0 6px 12px rgba(0, 0, 0, 0.3)', // Consistent shadow depth
              },
              '&:active': {
                boxShadow: '0 2px 4px rgba(0, 0, 0, 0.15)',
                transform: 'translateY(1px)',
              },
            }),
            contained: {
              ':disabled': {
                color: 'rgba(255, 255, 255, 0.3)',
                backgroundColor: 'rgba(255, 255, 255, 0.12)',
              },
            },
          },
        },
        MuiContainer: {
          styleOverrides: {
            root: {
              padding: '0px', // No padding for the container
            },
          },
        },
        MuiToggleButton: {
          styleOverrides: {
            root: ({ theme }) => ({
              borderColor: 'rgba(255, 255, 255, 0.12)', // Light border for light mode
              borderRadius: '12px', // Rounded corners for the toggle button
              color: 'white',
              transition: 'transform 0.1s ease-in-out, box-shadow 0.1s ease-in-out',
              '&:hover': {
                // Darken the background a bit on hover
                backgroundColor: theme.palette.secondary.main,
                // More pronounced shadow on hover
                boxShadow: '0 12px 20px rgba(0, 0, 0, 0.4)',
                transform: 'translateY(-2px)', // Move button up slightly to enhance the 3D effect
              },
              '&:active': {
                // Push the button down a bit when clicked
                boxShadow: '0 4px 6px rgba(0, 0, 0, 0.2), inset 0 2px 4px rgba(0, 0, 0, 0.1)',
                transform: 'translateY(2px)',
              },
            }),
          },
        },
        MuiSlider: {
          styleOverrides: {
            root: ({ theme }) => ({
              '&:hover': {
                // Darken the background a bit on hover
                color: theme.palette.secondary.main,
              },
            }),
          },
        },
        MuiCard: {
          styleOverrides: {
            root: ({ theme }) => ({
              background: 'rgba(31, 41, 55, 0.4)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              boxShadow: '0 2px 8px black', // Reduced shadow
              borderRadius: '12px', // Rounded corners for the card
              padding: '0px', // Padding inside the card
              color: '#FFF', // Text color based on mode
              '&:hover': {
                boxShadow: `0 0 10px ${theme.palette.primary.main}`, // Glow effect
              },
            }),
          },
        },
        MuiCardHeader: {
          styleOverrides: {
            root: {
              padding: '10px', // Padding inside the card header
            },
          },
        },
        MuiCardContent: {
          styleOverrides: {
            root: {
              padding: '15px !important', // Padding inside the card content
            },
          },
        },
        MuiDialog: {
          styleOverrides: {
            paper: ({ theme }) => ({
              background: 'rgba(31, 41, 55)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              boxShadow: '0 2px 8px black', // Reduced shadow
              borderRadius: '12px', // Rounded corners for the dialog
              color: '#FFF', // Text color based on mode
              overflow: 'hidden',
            }),
          },
        },
        MuiDialogTitle: {
          styleOverrides: {
            root: {
              padding: '16px 24px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
              background: 'rgba(31, 41, 55, 0.6)',
            },
          },
        },
        MuiDialogContent: {
          styleOverrides: {
            root: {
              padding: '16px 24px',
              background: 'transparent',
            },
          },
        },
        MuiDialogActions: {
          styleOverrides: {
            root: {
              padding: '16px 24px',
              borderTop: '1px solid rgba(255, 255, 255, 0.1)',
              background: 'rgba(31, 41, 55, 0.6)',
            },
          },
        },
        MuiTab: {
          styleOverrides: {
            root: ({ theme }) => ({
              boxShadow: 'inset 0 0 10px #000000', // Inset shadow for a depth effect
              borderRadius: '12px', // Rounded corners for the card
              padding: '0px', // Padding inside the card
              color: '#FFF', // Text color based on mode
              border: '1px solid rgba(255, 255, 255, 0.1)', // Default border
              borderBottom: 'none', // No bottom border
              backgroundColor: 'rgb(22, 27, 34)',
              '&:hover': {
                boxShadow: `inset 0 0 20px ${theme.palette.primary.main}`, // Glow effect
                color: theme.palette.secondary.main,
              },
            }),
          },
        },
        MuiList: {
          styleOverrides: {
            root: {
              padding: '10px', // Padding for the list
              backgroundColor: '#1A202C', // Transparent background
            },
          },
        },
        MuiListItemButton: {
          styleOverrides: {
            root: {
              // Add a border to the list item
              border: '1px solid rgba(255, 255, 255, 0.3)', // Light border for light mode
              borderRadius: '5px', // Rounded corners for the list item
              padding: '10px', // Padding inside the list item
              marginX: '5px',
              marginBottom: '5px',
            },
          },
        },
        MuiCssBaseline: {
          styleOverrides: `
    body {
    }


    @font-face {
      font-family: "RubikScribble";
      src: local("RubikScribble-Regular"),
           url(${RubikScribble}) format('truetype');
      font-weight: normal;
      font-style: normal;
    }

    @font-face {
      font-family: "RubikMonoOne";
      src: local("RubikMonoOne-Regular"),
           url(${RubikeMonoOne}) format('truetype');
      font-weight: normal;
      font-style: normal;
    }

    @font-face {
      font-family: "IntegralCF-ExtraBold";
      src: local("Fontspring-integralcf-extrabold"),
           url(${IntegralCF}) format('opentype');
      font-weight: 800;
      font-style: normal;
    }

    @font-face {
      font-family: "RobotoSlabVariable";
      src: local("RobotoSlab-VariableFont_wght"),
           url(${RobotoSlabVariable}) format('truetype');
      font-weight: 100 900;
      font-style: normal;
    }
  `,
        },
        MuiLink: {
          styleOverrides: {
            root: {
              cursor: 'pointer',
              textDecoration: 'none',
              lineHeight: '16px',
              transition: 'all 0.1s ease-in-out',
              '&:hover': {
                opacity: 0.8,
              },
            },
          },
        },
        MuiIconButton: {
          styleOverrides: {
            root: {
              aspectRatio: '1/1',
            },
          },
        },
        MuiTooltip: {
          styleOverrides: {
            tooltip: {
              fontSize: '12px',
              backgroundColor: '#2e2e33',
              border: '1px solid #fff',
              boxShadow: '0 0 10px rgba(0, 0, 0, 0.3)',
            },
          },
        },
        MuiTableCell: {
          styleOverrides: {
            root: {
              borderBottom: 'none',
              border: '1px solid rgba(255, 255, 255, 0.12)',
              padding: '3px 5px',
              backgroundColor: '#131313',
            },
            head: {
              backgroundColor: '#2e2e33',
            },
          },
        },
        MuiOutlinedInput: {
          styleOverrides: {
            root: ({ theme }) => ({
              border: 'none',
              backgroundColor: 'rgb(55, 65, 81, 0.5)',
              borderRadius: '12px',
              '&:hover .MuiOutlinedInput-notchedOutline': {
                border: '1px solid',
                borderColor: theme.palette.secondary.main,
              },
              '& .MuiOutlinedInput-input': {
                padding: '10px',
                alignItems: 'center',
              },
            }),
            notchedOutline: {
              borderWidth: '0px',
              borderRadius: '12px',
              borderColor: 'rgba(255, 255, 255, 0.3)',
            },
          },
        },
        MuiSelect: {
          styleOverrides: {
            iconOpen: ({ theme }) => ({
              color: theme.palette.primary.main,
            }),
            iconOutlined: {
              color: 'rgba(255, 255, 255, 0.3)',
            },
          },
        },
        MuiTextField: {
          styleOverrides: {
            root: ({ theme }) => ({
              backgroundColor: 'rgb(55, 65, 81, 0.5)',
              borderWidth: '0px',
              borderRadius: '12px',
              '& .MuiOutlinedInput-root': {
                '& fieldset': {
                  borderColor: 'none',
                },
                '&:hover fieldset': {
                  borderColor: theme.palette.secondary.main,
                },
                '&.Mui-focused fieldset': {
                  borderColor: theme.palette.primary.main,
                },
              },
            }),
          },
          defaultProps: {
            autoComplete: 'off',
          },
          variants: [
            {
              props: { variant: 'outlined' },
              style: ({ theme }) => ({
                '& .MuiOutlinedInput-root': {
                  '& fieldset': {
                    borderColor: 'rgba(255, 255, 255, 0.3)',
                    border: 'none',
                  },
                  '&:hover fieldset': {
                    borderRadius: '12px',
                    border: '1px solid',
                    borderColor: theme.palette.secondary.main,
                  },
                  '&.Mui-focused fieldset': {
                    borderColor: theme.palette.primary.main,
                  },
                  '&.Mui-error fieldset': {
                    borderColor: 'red',
                  },
                },
              }),
            },
            {
              props: { variant: 'filled' },
              style: ({ theme }) => ({
                '& .MuiFilledInput-root': {
                  borderTopLeftRadius: '12px',
                  borderTopRightRadius: '12px',
                  borderBottomLeftRadius: '0px',
                  borderBottomRightRadius: '0px',
                },
                '& .MuiInputLabel-root': {
                  color: 'white', // Default color
                },
                '& .MuiInputLabel-root.Mui-focused': {
                  color: theme.palette.primary.main, // Color when focused
                },
              }),
            },
          ],
        },
        MuiButtonBase: {
          styleOverrides: {
            root: {
              cursor: 'pointer',
            },
          },
        },
      },
    }),
  );

  return <ThemeProvider theme={theme}>{children}</ThemeProvider>;
};
