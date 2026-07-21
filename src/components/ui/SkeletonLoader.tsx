import React from 'react';

interface SkeletonLoaderProps {
  className?: string;
  width?: string;
  height?: string;
  rounded?: boolean;
}

/** Shimmer skeleton placeholder — matches dashboard card aesthetic */
export const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({
  className = '',
  width,
  height = '20px',
  rounded = false,
}) => {
  return (
    <div
      className={`animate-shimmer bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 dark:from-gray-700 dark:via-gray-600 dark:to-gray-700 bg-[length:200%_100%] ${
        rounded ? 'rounded-full' : 'rounded-md'
      } ${className}`}
      style={{ width, height }}
    />
  );
};
