// Skill Card Component
import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import StarRating from '../common/StarRating';
import { Skill, CATEGORY_ICONS, CATEGORY_COLORS } from '../../utils/types';

interface SkillCardProps {
  skill: Partial<Skill>;
  index?: number;
}

const SkillCard = ({ skill, index = 0 }: SkillCardProps) => {
  const icon = CATEGORY_ICONS[skill.category!] || '⭐';
  const color = CATEGORY_COLORS[skill.category!] || 'from-gray-500 to-slate-600';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      className="skill-card group"
    >
      {/* Category Badge */}
      <div className="flex items-start justify-between mb-4">
        <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center text-xl shadow-lg`}>
          {icon}
        </div>
        <div className="flex flex-col items-end gap-1">
          <span className={`badge ${skill.priceType === 'free' ? 'badge-green' : 'badge-primary'}`}>
            {skill.priceType === 'free' ? '🆓 Free' : '🔄 Exchange'}
          </span>
          <span className="badge badge-blue">{skill.sessionDuration}min</span>
        </div>
      </div>

      {/* Title & Description */}
      <h3 className="font-semibold text-gray-900 dark:text-white text-base mb-2 line-clamp-2 group-hover:text-primary-500 transition-colors">
        {skill.title}
      </h3>
      <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mb-4">
        {skill.description}
      </p>

      {/* Tags */}
      {skill.tags && skill.tags.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-4">
          {skill.tags.slice(0, 3).map(tag => (
            <span key={tag} className="px-2 py-0.5 rounded-lg text-xs bg-gray-100 dark:bg-white/10 text-gray-600 dark:text-gray-300">
              {tag}
            </span>
          ))}
          {skill.tags.length > 3 && (
            <span className="px-2 py-0.5 rounded-lg text-xs bg-gray-100 dark:bg-white/10 text-gray-500">
              +{skill.tags.length - 3}
            </span>
          )}
        </div>
      )}

      {/* Divider */}
      <div className="border-t border-gray-100 dark:border-white/10 pt-4">
        {/* Mentor Info */}
        <div className="flex items-center justify-between">
          <Link
            to={`/profile/${skill.userId}`}
            className="flex items-center gap-2 group/mentor"
          >
            <img
              src={skill.userPhoto || `https://api.dicebear.com/7.x/avataaars/svg?seed=${skill.userId}`}
              alt={skill.userName}
              className="w-8 h-8 rounded-full border-2 border-primary-500/30 group-hover/mentor:border-primary-500 transition-colors"
            />
            <div>
              <p className="text-xs font-semibold text-gray-800 dark:text-gray-200 group-hover/mentor:text-primary-500 transition-colors line-clamp-1">
                {skill.userName}
              </p>
              <div className="flex items-center gap-1">
                <StarRating rating={skill.userRating || 0} size="sm" />
                <span className="text-xs text-gray-500">({skill.userRating?.toFixed(1)})</span>
              </div>
            </div>
          </Link>

          <Link
            to={`/booking/${skill.userId}`}
            className="btn-primary text-xs px-3 py-2 rounded-lg"
          >
            Book Session
          </Link>
        </div>
      </div>
    </motion.div>
  );
};

export default SkillCard;
