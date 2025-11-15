import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Calendar as CalendarIcon, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { CompletionHistory } from "@shared/schema";

interface CompletionHistoryProps {
  habitId: string;
}

export default function CompletionHistoryComponent({ habitId }: CompletionHistoryProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const { data: history, isLoading, error } = useQuery<CompletionHistory[]>({
    queryKey: [`/api/habits/${habitId}/history`],
    enabled: isExpanded,
  });

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div className="border-t mt-4 pt-4">
      <Button
        variant="ghost"
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full justify-between h-auto py-2"
        data-testid={`button-toggle-history-${habitId}`}
      >
        <span className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <CalendarIcon className="w-4 h-4" />
          Completion History
          {history && history.length > 0 && (
            <Badge variant="secondary" className="ml-2">
              {history.length} {history.length === 1 ? "day" : "days"}
            </Badge>
          )}
        </span>
        {isExpanded ? (
          <ChevronUp className="w-4 h-4 text-muted-foreground" />
        ) : (
          <ChevronDown className="w-4 h-4 text-muted-foreground" />
        )}
      </Button>

      {isExpanded && (
        <div className="mt-3 space-y-2" data-testid={`history-list-${habitId}`}>
          {isLoading ? (
            <>
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-full" />
              <Skeleton className="h-8 w-full" />
            </>
          ) : error ? (
            <p className="text-sm text-destructive text-center py-4" data-testid={`history-error-${habitId}`}>
              Failed to load completion history. Please try again.
            </p>
          ) : history && history.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2">
              {history.map((record) => (
                <div
                  key={record.id}
                  className="flex items-center gap-2 px-3 py-2 rounded-md bg-muted text-sm"
                  data-testid={`history-item-${record.id}`}
                >
                  <div className="w-2 h-2 rounded-full bg-primary flex-shrink-0" />
                  <span className="text-foreground">{formatDate(record.completedDate)}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground text-center py-4" data-testid={`history-empty-${habitId}`}>
              No completion history yet. Complete this habit to start tracking!
            </p>
          )}
        </div>
      )}
    </div>
  );
}
