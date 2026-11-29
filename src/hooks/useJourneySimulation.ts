import { useEffect } from 'react';
import { useAppStore } from '../store/useAppStore';

const CORRIDOR_STATIONS = [
  'Mumbai (BKC)',
  'Thane',
  'Virar',
  'Boisar',
  'Vapi',
  'Bilimora',
  'Surat',
  'Bharuch',
  'Vadodara',
  'Anand',
  'Ahmedabad',
  'Sabarmati',
];

export function useJourneySimulation() {
  const journeyActive = useAppStore((state) => state.journeyActive);
  const updateJourneyStatus = useAppStore((state) => state.updateJourneyStatus);

  useEffect(() => {
    if (!journeyActive) {
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      const current = useAppStore.getState().journeyStatus;
      if (!current) return;

      const totalDistance = current.distanceTotalKm || 508;
      const estimatedTotalMinutes = 127;

      const nextProgress = Math.min(100, (current.progressPercent ?? 0) + 4);
      const nextSpeed =
        nextProgress >= 100
          ? 0
          : Math.floor(295 + Math.random() * 26); // 295-320 km/h

      const nextDistanceLeft = Math.max(
        0,
        Math.round(totalDistance * (1 - nextProgress / 100))
      );
      const nextTimeLeft = Math.max(
        0,
        Math.round(estimatedTotalMinutes * (1 - nextProgress / 100))
      );

      const maxIndex = CORRIDOR_STATIONS.length - 1;
      const nextStopIndex = Math.min(
        maxIndex,
        Math.floor((nextProgress / 100) * maxIndex)
      );
      const nextStation =
        nextStopIndex < maxIndex
          ? CORRIDOR_STATIONS[nextStopIndex + 1]
          : CORRIDOR_STATIONS[maxIndex];

      updateJourneyStatus({
        currentSpeedKmh: nextSpeed,
        progressPercent: nextProgress,
        distanceLeftKm: nextDistanceLeft,
        timeLeftMinutes: nextTimeLeft,
        currentStopIndex: nextStopIndex,
        nextStation,
        status: nextProgress >= 100 ? 'arrived' : 'on-time',
      });
    }, 4000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [journeyActive, updateJourneyStatus]);
}
