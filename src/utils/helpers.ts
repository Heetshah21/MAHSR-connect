export function formatTime(time: string): string {
  if (!time) return '';
  const trimmed = time.trim();
  if (trimmed.toUpperCase().includes('AM') || trimmed.toUpperCase().includes('PM')) {
    return trimmed;
  }

  const parts = trimmed.split(':');
  if (parts.length < 2) return trimmed;

  const hoursNum = Number.parseInt(parts[0], 10);
  const minutesNum = Number.parseInt(parts[1], 10);

  if (Number.isNaN(hoursNum) || Number.isNaN(minutesNum)) {
    return trimmed;
  }

  const period = hoursNum >= 12 ? 'PM' : 'AM';
  const displayHour = hoursNum % 12 === 0 ? 12 : hoursNum % 12;
  const paddedHour = String(displayHour).padStart(2, '0');
  const paddedMin = String(minutesNum).padStart(2, '0');

  return `${paddedHour}:${paddedMin} ${period}`;
}

export function formatDate(date: string): string {
  if (!date) return '';
  const parsed = new Date(date);
  if (Number.isNaN(parsed.getTime())) {
    return date;
  }

  return new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}

export function formatCurrency(amount: number): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  return `₹${new Intl.NumberFormat('en-IN').format(Math.round(safeAmount))}`;
}

export function generateBookingId(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let suffix = '';
  for (let i = 0; i < 6; i += 1) {
    suffix += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `MHSR${suffix}`;
}

export function generatePNR(): string {
  let digits = '';
  for (let i = 0; i < 8; i += 1) {
    digits += Math.floor(Math.random() * 10).toString();
  }
  return `PNR${digits}`;
}

export function generateQRData(booking: unknown): string {
  if (booking && typeof booking === 'object') {
    const record = booking as Record<string, unknown>;
    const essentials = {
      id: record.id ?? null,
      pnr: record.pnr ?? null,
      trainNumber: record.trainNumber ?? null,
      from: record.from ?? null,
      to: record.to ?? null,
      date: record.date ?? null,
      departureTime: record.departureTime ?? null,
      travelClass: record.travelClass ?? null,
      seats: record.seats ?? null,
      status: record.status ?? 'confirmed',
    };
    return JSON.stringify(essentials);
  }
  return JSON.stringify({ booking });
}

export function calculateDuration(dep: string, arr: string): string {
  const depParts = dep.split(':').map((p) => Number.parseInt(p, 10));
  const arrParts = arr.split(':').map((p) => Number.parseInt(p, 10));

  if (
    depParts.length < 2 ||
    arrParts.length < 2 ||
    Number.isNaN(depParts[0]) ||
    Number.isNaN(depParts[1]) ||
    Number.isNaN(arrParts[0]) ||
    Number.isNaN(arrParts[1])
  ) {
    return '--';
  }

  const depMins = depParts[0] * 60 + depParts[1];
  let arrMins = arrParts[0] * 60 + arrParts[1];

  if (arrMins < depMins) {
    arrMins += 24 * 60;
  }

  const diff = arrMins - depMins;
  const hours = Math.floor(diff / 60);
  const minutes = diff % 60;

  if (hours === 0) return `${minutes}m`;
  if (minutes === 0) return `${hours}h`;
  return `${hours}h ${String(minutes).padStart(2, '0')}m`;
}

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
}

export function cn(...classes: (string | undefined | false | null)[]): string {
  return classes.filter(Boolean).join(' ');
}
