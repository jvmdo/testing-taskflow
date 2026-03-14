import { Search, X } from "lucide-react";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { TaskStatus, User } from "../../types";
import { TASK_STATUSES } from "./taskUtils";

interface TaskFiltersProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  statusFilter: TaskStatus | "all";
  onStatusFilterChange: (status: TaskStatus | "all") => void;
  assigneeFilter: string | null;
  onAssigneeFilterChange: (userId: string | null) => void;
  users: User[];
}

export function TaskFilters({
  searchQuery,
  onSearchChange,
  statusFilter,
  onStatusFilterChange,
  assigneeFilter,
  onAssigneeFilterChange,
  users,
}: TaskFiltersProps) {
  const hasActiveFilters =
    searchQuery || statusFilter !== "all" || assigneeFilter;

  const clearFilters = () => {
    onSearchChange("");
    onStatusFilterChange("all");
    onAssigneeFilterChange(null);
  };

  return (
    <div className="mb-4 flex flex-wrap items-center gap-3">
      {/* Search */}
      <div className="relative flex-1 sm:max-w-xs">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          aria-label="search tasks"
          placeholder="Search tasks..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-9"
          data-testid="task-search"
        />
      </div>

      {/* Status Filter */}
      <select
        aria-label="status filter options"
        value={statusFilter}
        onChange={(e) =>
          onStatusFilterChange(e.target.value as TaskStatus | "all")
        }
        className="h-10 rounded-md border border-input bg-background px-3 text-sm"
        data-testid="status-filter"
      >
        <option value="all">All Statuses</option>
        {TASK_STATUSES.map(({ value, label }) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>

      {/* Assignee Filter */}
      <select
        aria-label="assignee filter options"
        value={assigneeFilter || ""}
        onChange={(e) => onAssigneeFilterChange(e.target.value || null)}
        className="h-10 rounded-md border border-input bg-background px-3 text-sm"
        data-testid="assignee-filter"
      >
        <option value="">All Assignees</option>
        {users.map((user) => (
          <option key={user.id} value={user.id}>
            {user.name}
          </option>
        ))}
      </select>

      {/* Clear Filters */}
      {hasActiveFilters && (
        <Button variant="ghost" size="sm" onClick={clearFilters}>
          <X className="mr-1 h-4 w-4" />
          Clear
        </Button>
      )}
    </div>
  );
}
