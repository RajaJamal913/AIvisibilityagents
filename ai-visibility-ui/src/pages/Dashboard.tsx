import { Link } from 'react-router-dom';
import { motion, type Variants } from 'framer-motion';
import { PlusCircle } from 'lucide-react';
import { useProfiles } from '../hooks/useProfiles';
import { ProfileCard } from '../components/ProfileCard/ProfileCard';
import { Skeleton, EmptyState, ErrorState } from '../components/ui/Feedback';
import { Button } from '../components/ui/Button';

const gridVariants: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05 } },
};
const itemVariants: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.25, ease: 'easeOut' } },
};

export function Dashboard() {
  const { profiles, isLoading, error, refetch } = useProfiles();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-semibold text-ink dark:text-ink-dark">Dashboard</h1>
          <p className="text-sm text-muted dark:text-muted-dark">
            Business profiles being tracked for AI visibility
          </p>
        </div>
      </div>

      {isLoading && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[...Array(6)].map((_, i) => (
            <Skeleton key={i} className="h-40" />
          ))}
        </div>
      )}

      {!isLoading && error && <ErrorState message={error.message} onRetry={refetch} />}

      {!isLoading && !error && profiles.length === 0 && (
        <EmptyState
          title="No profiles yet"
          description="Register a business profile to start discovering how it shows up in AI-generated answers."
          action={
            <Link to="/profiles/new">
              <Button icon={<PlusCircle size={16} />}>Create your first profile</Button>
            </Link>
          }
        />
      )}

      {!isLoading && !error && profiles.length > 0 && (
        <motion.div
          variants={gridVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
        >
          {profiles.map((profile) => (
            <motion.div key={profile.profile_uuid} variants={itemVariants}>
              <ProfileCard profile={profile} />
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
}
