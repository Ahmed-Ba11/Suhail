import React from 'react';
import {Composition} from 'remotion';
import {Film} from './Film';

export const Root: React.FC = () => (
  <Composition id="Suhail16x9" component={Film} width={1920} height={1080} fps={60} durationInFrames={3600} defaultProps={{voice: true}} />
);
