"use client";

import * as React from "react";
import { format } from "date-fns";
import { CalendarIcon, Search, X } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface TransactionFilters {
  type?: "income" | "expense" | "all";
  categoryId?: string;
  dateFrom?: string;
  dateTo?: string;
  search?: string;
}

interface Category {
  id: string;
  name: string;
  type: "income" | "expense" | "both";
}

interface TransactionFiltersProps {
  onFilterChange: (filters: TransactionFilters) => void;
  isLoading?: boolean;
}

const EMPTY_FILTERS: TransactionFilters = {};

export function TransactionFilters({ onFilterChange, isLoading }: TransactionFiltersProps) {
  const [searchInput, setSearchInput] = React.useState("");
  const [localFilters, setLocalFilters] = React.useState<TransactionFilters>(EMPTY_FILTERS);
  const [categories, setCategories] = React.useState<Category[]>([]);

  const filtersRef = React.useRef<TransactionFilters>(EMPTY_FILTERS);
  const onFilterChangeRef = React.useRef(onFilterChange);
  React.useEffect(() => {
    onFilterChangeRef.current = onFilterChange;
  });

  React.useEffect(() => {
    fetch("/api/categories")
      .then((r) => r.json())
      .then((data: Category[]) => setCategories(data))
      .catch(() => {});
  }, []);

  const applyFilter = React.useCallback((next: TransactionFilters) => {
    filtersRef.current = next;
    setLocalFilters(next);
    onFilterChangeRef.current(next);
  }, []);

  const setTypeFilter = (v: string) => {
    const next = { ...filtersRef.current, type: v as "income" | "expense" | "all" };
    applyFilter(next);
  };

  const setCategoryFilter = (v: string) => {
    const next = { ...filtersRef.current };
    if (v && v !== "all") {
      next.categoryId = v;
    } else {
      delete next.categoryId;
    }
    applyFilter(next);
  };

  const setDateFromFilter = (day: Date | undefined) => {
    const next = { ...filtersRef.current };
    if (day) {
      next.dateFrom = format(day, "yyyy-MM-dd");
    } else {
      delete next.dateFrom;
    }
    applyFilter(next);
  };

  const setDateToFilter = (day: Date | undefined) => {
    const next = { ...filtersRef.current };
    if (day) {
      next.dateTo = format(day, "yyyy-MM-dd");
    } else {
      delete next.dateTo;
    }
    applyFilter(next);
  };

  React.useEffect(() => {
    const timer = setTimeout(() => {
      const next = { ...filtersRef.current };
      if (searchInput.trim()) {
        next.search = searchInput.trim();
      } else {
        delete next.search;
      }
      applyFilter(next);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput, applyFilter]);

  const clearFilters = () => {
    setSearchInput("");
    applyFilter(EMPTY_FILTERS);
  };

  const hasActiveFilters =
    (localFilters.type && localFilters.type !== "all") ||
    localFilters.categoryId ||
    localFilters.dateFrom ||
    localFilters.dateTo ||
    searchInput.trim();

  const disabled = !!isLoading;

  return (
    <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center flex-wrap">
      <div className="relative w-full sm:max-w-xs">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
        <Input
          placeholder="Search transactions..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          className="pl-9"
          disabled={disabled}
        />
      </div>

      <Select
        value={localFilters.type ?? "all"}
        onValueChange={setTypeFilter}
        disabled={disabled}
      >
        <SelectTrigger className="w-[130px]">
          <SelectValue placeholder="Type" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All types</SelectItem>
          <SelectItem value="income">Income</SelectItem>
          <SelectItem value="expense">Expense</SelectItem>
        </SelectContent>
      </Select>

      <Select
        value={localFilters.categoryId ?? "all"}
        onValueChange={setCategoryFilter}
        disabled={disabled}
      >
        <SelectTrigger className="w-[160px]">
          <SelectValue placeholder="All categories" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">All categories</SelectItem>
          {categories.map((cat) => (
            <SelectItem key={cat.id} value={cat.id}>
              {cat.name}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className={cn(
              "justify-start text-left font-normal",
              !localFilters.dateFrom && "text-muted-foreground"
            )}
            disabled={disabled}
          >
            <CalendarIcon className="h-4 w-4 mr-2" />
            {localFilters.dateFrom
              ? format(new Date(localFilters.dateFrom + "T00:00:00"), "MMM d, yyyy")
              : "From date"}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={
              localFilters.dateFrom
                ? new Date(localFilters.dateFrom + "T00:00:00")
                : undefined
            }
            onSelect={setDateFromFilter}
          />
        </PopoverContent>
      </Popover>

      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className={cn(
              "justify-start text-left font-normal",
              !localFilters.dateTo && "text-muted-foreground"
            )}
            disabled={disabled}
          >
            <CalendarIcon className="h-4 w-4 mr-2" />
            {localFilters.dateTo
              ? format(new Date(localFilters.dateTo + "T00:00:00"), "MMM d, yyyy")
              : "To date"}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="single"
            selected={
              localFilters.dateTo
                ? new Date(localFilters.dateTo + "T00:00:00")
                : undefined
            }
            onSelect={setDateToFilter}
          />
        </PopoverContent>
      </Popover>

      {hasActiveFilters ? (
        <Button
          variant="ghost"
          size="sm"
          onClick={clearFilters}
          disabled={disabled}
        >
          <X className="h-4 w-4 mr-1" />
          Clear filters
        </Button>
      ) : null}
    </div>
  );
}
