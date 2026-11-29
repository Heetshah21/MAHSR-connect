import { TrainFront } from 'lucide-react';

interface LoadingSpinnerProps {
  message?: string;
  size?: 'sm' | 'md' | 'lg';
}

const spinnerSizes = {
  sm: 'w-8 h-8',
  md: 'w-12 h-12',
  lg: 'w-16 h-16',
};

const iconSizes = {
  sm: 'w-3.5 h-3.5',
  md: 'w-5 h-5',
  lg: 'w-7 h-7',
};

export function LoadingSpinner({
  message = 'MAHSR Connect',
  size = 'md',
}: LoadingSpinnerProps) {
  return (
    <div className="flex flex-col items-center justify-center py-8 px-4">
      <div className="relative flex items-center justify-center">
        <div
          className={`${spinnerSizes[size]} rounded-full border-[3px] border-primary-100 border-t-primary-500 animate-spin`}
        />
        <div className="absolute inset-0 flex items-center justify-center">
          <TrainFront className={`${iconSizes[size]} text-primary-500`} />
        </div>
      </div>
      {message && (
        <div className="mt-3 text-center">
          <p className="text-xs font-semibold tracking-wider uppercase text-primary-600">
            {message}
          </p>
          <p className="text-[11px] text-gray-400 mt-0.5">
            High-Speed Rail Network
          </p>
        </div>
      )}
    </div>
  );
}
