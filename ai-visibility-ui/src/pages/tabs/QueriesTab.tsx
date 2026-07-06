import { useState } from 'react';
import { useQueries } from '../../hooks/useQueries';
import { QueryFiltersBar } from '../../components/QueryTable/QueryFilters';
import { QueryTable } from '../../components/QueryTable/QueryTable';
import { OpportunityChart } from '../../components/OpportunityChart/OpportunityChart';
import { Skeleton, ErrorState } from '../../components/ui/Feedback';
import { Button } from '../../components/ui/Button';
import type { VisibilityStatus } from '../../types';

export function QueriesTab({ profileUuid }: { profileUuid: string }) {
  const [minScore, setMinScore] = useState(0);
  const [status, setStatus] = useState<VisibilityStatus | ''>('');
  const [page, setPage] = useState(1);

  const { queries, pagination, isLoading, error, refetch, recheck, recheckingUuid, scoreHistory } = useQueries(profileUuid, {
    min_score: minScore || undefined,
    status: status || undefined,
    page,
    per_page: 10,
  });

  return (
    <div className="flex flex-col gap-5">
      <QueryFiltersBar
        minScore={minScore}
        status={status}
        onMinScoreChange={(v) => {
          setMinScore(v);
          setPage(1);
        }}
        onStatusChange={(v) => {
          setStatus(v);
          setPage(1);
        }}
      />

      {!isLoading && !error && queries.length > 0 && <OpportunityChart queries={queries} />}

      {isLoading && <Skeleton className="h-80" />}
      {!isLoading && error && <ErrorState message={error.message} onRetry={refetch} />}

      {!isLoading && !error && (
        <>
          <QueryTable queries={queries} onRecheck={recheck} recheckingUuid={recheckingUuid} scoreHistory={scoreHistory} />

          {pagination && pagination.total_pages > 1 && (
            <div className="flex items-center justify-between text-sm text-muted dark:text-muted-dark">
              <span>
                Page {pagination.page} of {pagination.total_pages} · {pagination.total_items} total
              </span>
              <div className="flex gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={page >= pagination.total_pages}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
