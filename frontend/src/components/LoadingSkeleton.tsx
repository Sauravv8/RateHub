interface Props {
  rows?: number;
  cols?: number;
  className?: string;
}

function SkeletonBlock({ className = '' }: { className?: string }) {
  return (
    <div className={`bg-slate-800 animate-pulse rounded-lg ${className}`} />
  );
}

export function TableSkeleton({ rows = 5, cols = 4 }: Props) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-800">
      <table className="w-full">
        <thead className="bg-slate-900/80">
          <tr>
            {Array.from({ length: cols }).map((_, i) => (
              <th key={i} className="table-th">
                <SkeletonBlock className="h-3 w-24" />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }).map((_, i) => (
            <tr key={i} className="border-t border-slate-800">
              {Array.from({ length: cols }).map((_, j) => (
                <td key={j} className="table-td">
                  <SkeletonBlock className={`h-3 ${j === 0 ? 'w-32' : 'w-20'}`} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function CardSkeleton({ className = '' }: { className?: string }) {
  return (
    <div className={`card animate-pulse ${className}`}>
      <SkeletonBlock className="h-4 w-24 mb-3" />
      <SkeletonBlock className="h-8 w-16" />
    </div>
  );
}

export function FormSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      {[1, 2, 3].map((i) => (
        <div key={i}>
          <SkeletonBlock className="h-3 w-20 mb-2" />
          <SkeletonBlock className="h-11 w-full rounded-xl" />
        </div>
      ))}
    </div>
  );
}
