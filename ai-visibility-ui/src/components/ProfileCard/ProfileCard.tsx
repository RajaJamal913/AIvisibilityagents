import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import type { BusinessProfile } from '../../types';
import { Card } from '../ui/Feedback';
import { Badge } from '../ui/Badge';

const STATUS_TONE: Record<string, 'neutral' | 'positive' | 'signal'> = {
  created: 'neutral',
  running: 'signal',
  completed: 'positive',
};

export function ProfileCard({ profile }: { profile: BusinessProfile }) {
  const stats = profile.stats;
  const avgScore = stats?.avg_opportunity_score;

  return (
    <Link to={`/profiles/${profile.profile_uuid}`} className="group block">
      <motion.div whileHover={{ y: -3 }} whileTap={{ y: 0 }} transition={{ duration: 0.15, ease: 'easeOut' }}>
      <Card className="p-5 shadow-card transition-shadow duration-200 hover:shadow-card-hover dark:hover:shadow-card-hover-dark">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate font-display font-semibold text-ink dark:text-ink-dark">
              {profile.name}
            </h3>
            <p className="truncate text-sm text-muted dark:text-muted-dark">{profile.domain}</p>
          </div>
          <ArrowUpRight
            size={18}
            className="shrink-0 text-muted opacity-0 transition-opacity group-hover:opacity-100 dark:text-muted-dark"
          />
        </div>

        <div className="mt-3">
          <Badge tone={STATUS_TONE[profile.status] ?? 'neutral'}>{profile.industry}</Badge>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-4 border-t border-border pt-4 dark:border-border-dark">
          <div>
            <p className="text-xs text-muted dark:text-muted-dark">Queries</p>
            <p className="font-mono text-lg font-medium text-ink dark:text-ink-dark">
              {stats?.total_queries_discovered ?? 0}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted dark:text-muted-dark">Avg. Opportunity</p>
            <p className="font-mono text-lg font-medium text-ink dark:text-ink-dark">
              {avgScore != null ? avgScore.toFixed(2) : '—'}
            </p>
          </div>
        </div>
      </Card>
      </motion.div>
    </Link>
  );
}
