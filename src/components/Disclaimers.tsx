import React from 'react';
import { Typography, Card, CardContent, Box } from '@mui/material';
import { privacyPolicyText } from '@/config/privacypolicy';
import { termsOfService } from '@/config/termsOfService';

interface ContentPageProps {
  title: string;
  content: string;
}

const ContentPage: React.FC<ContentPageProps> = ({ title, content }) => {
  // Split the content into paragraphs
  const paragraphs = content.split('\n').map((paragraph, idx) => (
    <Typography key={idx} variant="body1" paragraph>
      {paragraph}
    </Typography>
  ));

  return (
    <Box paddingX={1} paddingTop={1}>
      <Card sx={{ maxWidth: '900px', margin: 'auto' }}>
        <CardContent>
          <Typography textAlign={'center'} variant="h1" marginBottom={2}>
            {title}
          </Typography>
          {paragraphs}
        </CardContent>
      </Card>
    </Box>
  );
};

export const PrivacyPolicy: React.FC = () => {
  return <ContentPage title="Privacy Policy" content={privacyPolicyText} />;
};

export const TermsOfService: React.FC = () => {
  return <ContentPage title="Terms of Service" content={termsOfService} />;
};
