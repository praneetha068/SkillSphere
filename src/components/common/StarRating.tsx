// Star Rating Component
import React from 'react';

interface StarRatingProps {
  rating: number;
  maxStars?: number;
  size?: 'sm' | 'md' | 'lg';
  interactive?: boolean;
  onRate?: (stars: number) => void;
}

const StarRating = ({ rating, maxStars = 5, size = 'md', interactive = false, onRate }: StarRatingProps) => {
  const [hover, setHover] = React.useState(0);

  const sizeClasses = { sm: 'text-sm', md: 'text-base', lg: 'text-xl' };

  return (
    <div className="flex items-center gap-0.5">
      {Array.from({ length: maxStars }).map((_, i) => {
        const filled = interactive ? (hover || rating) > i : rating > i;
        return (
          <span
            key={i}
            className={`${sizeClasses[size]} transition-transform ${interactive ? 'cursor-pointer hover:scale-125' : ''} ${filled ? 'text-yellow-400' : 'text-gray-300 dark:text-gray-600'}`}
            onClick={() => interactive && onRate && onRate(i + 1)}
            onMouseEnter={() => interactive && setHover(i + 1)}
            onMouseLeave={() => interactive && setHover(0)}
          >
            ★
          </span>
        );
      })}
    </div>
  );
};

export default StarRating;
