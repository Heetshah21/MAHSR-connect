import type { Train } from '../types';
import { stations } from './stations';

export const trains: Train[] = [
  {
    id: 'mahsr-101',
    name: 'Sabarmati Express Bullet',
    number: 'MAHSR 101',
    type: 'Rapid Bullet (Limited Stops)',
    origin: 'mumbai-bkc',
    destination: 'ahmedabad',
    departureTime: '06:00',
    arrivalTime: '07:58',
    duration: '1h 58m',
    status: 'On Time',
    stops: [
      { station: 'mumbai-bkc', arrivalTime: '06:00', departureTime: '06:00', platform: 1, stopDuration: '-' },
      { station: 'thane', arrivalTime: '06:14', departureTime: '06:16', platform: 2, stopDuration: '2m' },
      { station: 'vapi', arrivalTime: '06:44', departureTime: '06:46', platform: 1, stopDuration: '2m' },
      { station: 'surat', arrivalTime: '07:06', departureTime: '07:09', platform: 3, stopDuration: '3m' },
      { station: 'vadodara', arrivalTime: '07:34', departureTime: '07:37', platform: 2, stopDuration: '3m' },
      { station: 'ahmedabad', arrivalTime: '07:58', departureTime: '07:58', platform: 1, stopDuration: '-' },
    ],
    classes: [
      { type: 'business', name: 'Business Class', fare: 5200, available: 14, total: 36 },
      { type: 'firstClass', name: 'First Class', fare: 3600, available: 28, total: 64 },
      { type: 'standard', name: 'Standard Class', fare: 2200, available: 142, total: 420 },
    ],
  },
  {
    id: 'mahsr-103',
    name: 'Western Bullet',
    number: 'MAHSR 103',
    type: 'All-Stop Corridor Bullet',
    origin: 'mumbai-bkc',
    destination: 'ahmedabad',
    departureTime: '09:15',
    arrivalTime: '11:30',
    duration: '2h 15m',
    status: 'Delayed 7m',
    delayMinutes: 7,
    stops: [
      { station: 'mumbai-bkc', arrivalTime: '09:15', departureTime: '09:15', platform: 2, stopDuration: '-' },
      { station: 'thane', arrivalTime: '09:29', departureTime: '09:31', platform: 1, stopDuration: '2m' },
      { station: 'virar', arrivalTime: '09:44', departureTime: '09:46', platform: 2, stopDuration: '2m' },
      { station: 'boisar', arrivalTime: '09:57', departureTime: '09:59', platform: 1, stopDuration: '2m' },
      { station: 'vapi', arrivalTime: '10:11', departureTime: '10:13', platform: 2, stopDuration: '2m' },
      { station: 'bilimora', arrivalTime: '10:25', departureTime: '10:27', platform: 1, stopDuration: '2m' },
      { station: 'surat', arrivalTime: '10:39', departureTime: '10:42', platform: 2, stopDuration: '3m' },
      { station: 'bharuch', arrivalTime: '10:53', departureTime: '10:55', platform: 1, stopDuration: '2m' },
      { station: 'vadodara', arrivalTime: '11:08', departureTime: '11:11', platform: 3, stopDuration: '3m' },
      { station: 'anand', arrivalTime: '11:20', departureTime: '11:22', platform: 1, stopDuration: '2m' },
      { station: 'ahmedabad', arrivalTime: '11:30', departureTime: '11:30', platform: 3, stopDuration: '-' },
    ],
    classes: [
      { type: 'business', name: 'Business Class', fare: 5000, available: 9, total: 36 },
      { type: 'firstClass', name: 'First Class', fare: 3400, available: 19, total: 64 },
      { type: 'standard', name: 'Standard Class', fare: 2000, available: 98, total: 420 },
    ],
  },
  {
    id: 'mahsr-105',
    name: 'Gujarat Superfast',
    number: 'MAHSR 105',
    type: 'Evening Executive Bullet',
    origin: 'mumbai-bkc',
    destination: 'ahmedabad',
    departureTime: '17:30',
    arrivalTime: '19:35',
    duration: '2h 05m',
    status: 'On Time',
    stops: [
      { station: 'mumbai-bkc', arrivalTime: '17:30', departureTime: '17:30', platform: 4, stopDuration: '-' },
      { station: 'thane', arrivalTime: '17:44', departureTime: '17:46', platform: 3, stopDuration: '2m' },
      { station: 'virar', arrivalTime: '17:58', departureTime: '18:00', platform: 1, stopDuration: '2m' },
      { station: 'vapi', arrivalTime: '18:18', departureTime: '18:20', platform: 2, stopDuration: '2m' },
      { station: 'surat', arrivalTime: '18:40', departureTime: '18:43', platform: 1, stopDuration: '3m' },
      { station: 'bharuch', arrivalTime: '18:55', departureTime: '18:57', platform: 2, stopDuration: '2m' },
      { station: 'vadodara', arrivalTime: '19:11', departureTime: '19:14', platform: 1, stopDuration: '3m' },
      { station: 'ahmedabad', arrivalTime: '19:35', departureTime: '19:35', platform: 2, stopDuration: '-' },
    ],
    classes: [
      { type: 'business', name: 'Business Class', fare: 5500, available: 6, total: 36 },
      { type: 'firstClass', name: 'First Class', fare: 3800, available: 22, total: 64 },
      { type: 'standard', name: 'Standard Class', fare: 2350, available: 115, total: 420 },
    ],
  },
  {
    id: 'mahsr-102',
    name: 'Mumbai Executive Bullet',
    number: 'MAHSR 102',
    type: 'Rapid Bullet (Limited Stops)',
    origin: 'ahmedabad',
    destination: 'mumbai-bkc',
    departureTime: '07:00',
    arrivalTime: '08:59',
    duration: '1h 59m',
    status: 'On Time',
    stops: [
      { station: 'ahmedabad', arrivalTime: '07:00', departureTime: '07:00', platform: 2, stopDuration: '-' },
      { station: 'vadodara', arrivalTime: '07:20', departureTime: '07:23', platform: 1, stopDuration: '3m' },
      { station: 'surat', arrivalTime: '07:48', departureTime: '07:51', platform: 4, stopDuration: '3m' },
      { station: 'vapi', arrivalTime: '08:11', departureTime: '08:13', platform: 3, stopDuration: '2m' },
      { station: 'thane', arrivalTime: '08:42', departureTime: '08:44', platform: 2, stopDuration: '2m' },
      { station: 'mumbai-bkc', arrivalTime: '08:59', departureTime: '08:59', platform: 3, stopDuration: '-' },
    ],
    classes: [
      { type: 'business', name: 'Business Class', fare: 5400, available: 11, total: 36 },
      { type: 'firstClass', name: 'First Class', fare: 3750, available: 31, total: 64 },
      { type: 'standard', name: 'Standard Class', fare: 2300, available: 156, total: 420 },
    ],
  },
  {
    id: 'mahsr-104',
    name: 'Konkan-Gujarat Bullet',
    number: 'MAHSR 104',
    type: 'All-Stop Corridor Bullet',
    origin: 'ahmedabad',
    destination: 'mumbai-bkc',
    departureTime: '12:30',
    arrivalTime: '14:45',
    duration: '2h 15m',
    status: 'Delayed 5m',
    delayMinutes: 5,
    stops: [
      { station: 'ahmedabad', arrivalTime: '12:30', departureTime: '12:30', platform: 4, stopDuration: '-' },
      { station: 'anand', arrivalTime: '12:39', departureTime: '12:41', platform: 2, stopDuration: '2m' },
      { station: 'vadodara', arrivalTime: '12:51', departureTime: '12:54', platform: 2, stopDuration: '3m' },
      { station: 'bharuch', arrivalTime: '13:07', departureTime: '13:09', platform: 2, stopDuration: '2m' },
      { station: 'surat', arrivalTime: '13:21', departureTime: '13:24', platform: 3, stopDuration: '3m' },
      { station: 'bilimora', arrivalTime: '13:36', departureTime: '13:38', platform: 2, stopDuration: '2m' },
      { station: 'vapi', arrivalTime: '13:50', departureTime: '13:52', platform: 1, stopDuration: '2m' },
      { station: 'boisar', arrivalTime: '14:04', departureTime: '14:06', platform: 2, stopDuration: '2m' },
      { station: 'virar', arrivalTime: '14:17', departureTime: '14:19', platform: 1, stopDuration: '2m' },
      { station: 'thane', arrivalTime: '14:31', departureTime: '14:33', platform: 4, stopDuration: '2m' },
      { station: 'mumbai-bkc', arrivalTime: '14:45', departureTime: '14:45', platform: 5, stopDuration: '-' },
    ],
    classes: [
      { type: 'business', name: 'Business Class', fare: 4950, available: 16, total: 36 },
      { type: 'firstClass', name: 'First Class', fare: 3350, available: 27, total: 64 },
      { type: 'standard', name: 'Standard Class', fare: 2050, available: 174, total: 420 },
    ],
  },
  {
    id: 'mahsr-106',
    name: 'Coastal Express Bullet',
    number: 'MAHSR 106',
    type: 'Evening Corridor Bullet',
    origin: 'ahmedabad',
    destination: 'mumbai-bkc',
    departureTime: '18:45',
    arrivalTime: '20:52',
    duration: '2h 07m',
    status: 'On Time',
    stops: [
      { station: 'ahmedabad', arrivalTime: '18:45', departureTime: '18:45', platform: 1, stopDuration: '-' },
      { station: 'anand', arrivalTime: '18:54', departureTime: '18:56', platform: 1, stopDuration: '2m' },
      { station: 'vadodara', arrivalTime: '19:06', departureTime: '19:09', platform: 4, stopDuration: '3m' },
      { station: 'surat', arrivalTime: '19:33', departureTime: '19:36', platform: 2, stopDuration: '3m' },
      { station: 'bilimora', arrivalTime: '19:48', departureTime: '19:50', platform: 1, stopDuration: '2m' },
      { station: 'vapi', arrivalTime: '20:02', departureTime: '20:04', platform: 4, stopDuration: '2m' },
      { station: 'virar', arrivalTime: '20:23', departureTime: '20:25', platform: 3, stopDuration: '2m' },
      { station: 'thane', arrivalTime: '20:37', departureTime: '20:39', platform: 1, stopDuration: '2m' },
      { station: 'mumbai-bkc', arrivalTime: '20:52', departureTime: '20:52', platform: 6, stopDuration: '-' },
    ],
    classes: [
      { type: 'business', name: 'Business Class', fare: 5300, available: 8, total: 36 },
      { type: 'firstClass', name: 'First Class', fare: 3650, available: 24, total: 64 },
      { type: 'standard', name: 'Standard Class', fare: 2250, available: 132, total: 420 },
    ],
  },
];

export function getTrainById(id: string): Train | undefined {
  return trains.find((train) => train.id === id);
}

function resolveStationId(query: string): string | undefined {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return undefined;

  const match = stations.find(
    (s) =>
      s.id.toLowerCase() === normalized ||
      s.code.toLowerCase() === normalized ||
      s.name.toLowerCase() === normalized ||
      s.city.toLowerCase() === normalized
  );
  return match?.id;
}

export function searchTrains(from: string, to: string, date: string): Train[] {
  void date;
  const fromId = resolveStationId(from);
  const toId = resolveStationId(to);

  if (fromId && toId) {
    const exactMatches = trains.filter((train) => {
      const fromIndex = train.stops.findIndex((stop) => stop.station === fromId);
      const toIndex = train.stops.findIndex((stop) => stop.station === toId);
      return fromIndex !== -1 && toIndex !== -1 && fromIndex < toIndex;
    });

    if (exactMatches.length > 0) {
      return exactMatches;
    }

    const fromStationIndex = stations.findIndex((s) => s.id === fromId);
    const toStationIndex = stations.findIndex((s) => s.id === toId);

    if (fromStationIndex !== -1 && toStationIndex !== -1 && fromStationIndex !== toStationIndex) {
      const isNorthbound = fromStationIndex < toStationIndex;
      const corridorMatches = trains.filter((train) =>
        isNorthbound ? train.origin === 'mumbai-bkc' : train.origin === 'ahmedabad'
      );
      if (corridorMatches.length > 0) {
        return corridorMatches;
      }
    }
  }

  if (fromId) {
    const byOrigin = trains.filter((train) =>
      train.stops.some((stop) => stop.station === fromId)
    );
    if (byOrigin.length > 0) {
      return byOrigin;
    }
  }

  if (toId) {
    const byDest = trains.filter((train) =>
      train.stops.some((stop) => stop.station === toId)
    );
    if (byDest.length > 0) {
      return byDest;
    }
  }

  return trains;
}
