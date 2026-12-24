import React from 'react';
import { Composition } from 'remotion';
import { MainComposition } from './MainComposition';
import { AUDIO_DURATION } from './scene/timeline';

export const DEFAULT_FPS = 30;
export const DEFAULT_DURATION_IN_FRAMES = Math.ceil(AUDIO_DURATION * DEFAULT_FPS);

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="DoomsdayReel"
      component={MainComposition}
      durationInFrames={DEFAULT_DURATION_IN_FRAMES}
      fps={DEFAULT_FPS}
      width={1920}
      height={1080}
    />
  );
};
