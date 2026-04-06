"use client";

import * as React from "react";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarIcon, Loader2, X } from "lucide-react";
import { format } from "date-fns";

import { cn } from "@/lib/utils";
import { createTransactionSchema, type CreateTransactionInput } from "@/lib/validations/transaction";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface CategoryOption {
  id: string;
  name: string;
  type: "income" | "expense" | "both";
}

interface TransactionFormData {
  type: "income" | "expense";
  amount: number;
  currency: string;
  date: string;
  description?: string;
  categoryId?: string;
  vendor?: string;
  source?: string;
  isTaxDeductible: boolean;
  taxRate?: number;
  taxAmount?: number;
  notes?: string;
  tags?: string[];
}

interface TransactionFormProps {
  /** Called when the form is submitted with validated data */
  onSubmit: (data: CreateTransactionInput) => Promise<void>;
  /** Pre-populated values for editing an existing transaction */
  initialData?: Partial<TransactionFormData>;
  /** Disables the form while a submission is in progress */
  isLoading?: boolean;
  /** Available categories fetched from the API */
  categories?: CategoryOption[];
  className?: string;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function TransactionForm({
  onSubmit,
  initialData,
  isLoading = false,
  categories = [],
  className,
}: TransactionFormProps) {
  const [tagInput, setTagInput] = React.useState("");

  const form = useForm<CreateTransactionInput, unknown, CreateTransactionInput>({
    resolver: zodResolver(createTransactionSchema) as Resolver<CreateTransactionInput>,
    defaultValues: {
      type: initialData?.type ?? "expense",
      amount: initialData?.amount ?? (undefined as unknown as number),
      currency: initialData?.currency ?? "USD",
      date: initialData?.date ?? format(new Date(), "yyyy-MM-dd"),
      description: initialData?.description ?? "",
      categoryId: initialData?.categoryId ?? undefined,
      vendor: initialData?.vendor ?? "",
      source: initialData?.source ?? "",
      isTaxDeductible: initialData?.isTaxDeductible ?? false,
      taxRate: initialData?.taxRate ?? undefined,
      taxAmount: initialData?.taxAmount ?? undefined,
      notes: initialData?.notes ?? "",
      tags: initialData?.tags ?? [],
    },
  });

  const selectedType = form.watch("type");
  const isTaxDeductible = form.watch("isTaxDeductible");
  const tags = form.watch("tags") ?? [];

  // Filter categories to those matching the selected transaction type
  const filteredCategories = React.useMemo(
    () =>
      categories.filter(
        (c) => c.type === selectedType || c.type === "both"
      ),
    [categories, selectedType]
  );

  /** Add a tag from the text input on Enter or comma */
  const handleTagKeyDown = React.useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key !== "Enter" && e.key !== ",") return;
      e.preventDefault();
      const value = tagInput.trim();
      if (value.length === 0) return;
      const current = form.getValues("tags") ?? [];
      if (current.includes(value)) {
        setTagInput("");
        return;
      }
      form.setValue("tags", [...current, value], { shouldValidate: true });
      setTagInput("");
    },
    [tagInput, form]
  );

  /** Remove a tag by value */
  const removeTag = React.useCallback(
    (tagToRemove: string) => {
      const current = form.getValues("tags") ?? [];
      form.setValue(
        "tags",
        current.filter((t) => t !== tagToRemove),
        { shouldValidate: true }
      );
    },
    [form]
  );

  const handleFormSubmit = React.useCallback(
    async (data: CreateTransactionInput) => {
      await onSubmit(data);
    },
    [onSubmit]
  );

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(handleFormSubmit)}
        className={cn("space-y-6", className)}
      >
        {/* Type toggle */}
        <FormField
          control={form.control}
          name="type"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Type</FormLabel>
              <FormControl>
                <Tabs
                  value={field.value}
                  onValueChange={(v) => {
                    field.onChange(v);
                    // Reset category when type changes since categories are type-specific
                    form.setValue("categoryId", undefined);
                  }}
                >
                  <TabsList className="w-full">
                    <TabsTrigger value="income" className="flex-1">
                      Income
                    </TabsTrigger>
                    <TabsTrigger value="expense" className="flex-1">
                      Expense
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Amount + Date row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="amount"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Amount</FormLabel>
                <FormControl>
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder="0.00"
                    className="font-mono"
                    {...field}
                    value={field.value ?? ""}
                    onChange={(e) => {
                      const val = e.target.value;
                      field.onChange(val === "" ? undefined : parseFloat(val));
                    }}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="date"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Date</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        variant="outline"
                        className={cn(
                          "w-full justify-start text-left font-normal",
                          !field.value && "text-muted-foreground"
                        )}
                      >
                        <CalendarIcon className="h-4 w-4 mr-2" />
                        {field.value
                          ? format(new Date(field.value + "T00:00:00"), "PPP")
                          : "Pick a date"}
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={
                        field.value
                          ? new Date(field.value + "T00:00:00")
                          : undefined
                      }
                      onSelect={(day) => {
                        if (day) {
                          field.onChange(format(day, "yyyy-MM-dd"));
                        }
                      }}
                    />
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {/* Category */}
        <FormField
          control={form.control}
          name="categoryId"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Category</FormLabel>
              <Select
                value={field.value ?? ""}
                onValueChange={(v) => field.onChange(v || undefined)}
              >
                <FormControl>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  {filteredCategories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.id}>
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Description */}
        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description</FormLabel>
              <FormControl>
                <Input
                  placeholder="What was this transaction for?"
                  {...field}
                  value={field.value ?? ""}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Vendor (expense only) */}
        {selectedType === "expense" ? (
          <FormField
            control={form.control}
            name="vendor"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Vendor</FormLabel>
                <FormControl>
                  <Input
                    placeholder="e.g. Amazon, Staples"
                    {...field}
                    value={field.value ?? ""}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        ) : null}

        {/* Source (income only) */}
        {selectedType === "income" ? (
          <FormField
            control={form.control}
            name="source"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Source</FormLabel>
                <FormControl>
                  <Input
                    placeholder="e.g. Client name, Stripe"
                    {...field}
                    value={field.value ?? ""}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        ) : null}

        {/* Tax deductible checkbox + conditional tax fields */}
        <FormField
          control={form.control}
          name="isTaxDeductible"
          render={({ field }) => (
            <FormItem className="flex flex-row items-start space-x-3 space-y-0">
              <FormControl>
                <Checkbox
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              </FormControl>
              <div className="space-y-1 leading-none">
                <FormLabel>Tax deductible</FormLabel>
                <FormDescription>
                  Mark this transaction as tax deductible
                </FormDescription>
              </div>
            </FormItem>
          )}
        />

        {isTaxDeductible ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="taxRate"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tax Rate (%)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      max="100"
                      placeholder="e.g. 7.5"
                      className="font-mono"
                      {...field}
                      value={field.value ?? ""}
                      onChange={(e) => {
                        const val = e.target.value;
                        field.onChange(
                          val === "" ? undefined : parseFloat(val)
                        );
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="taxAmount"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tax Amount</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0.00"
                      className="font-mono"
                      {...field}
                      value={field.value ?? ""}
                      onChange={(e) => {
                        const val = e.target.value;
                        field.onChange(
                          val === "" ? undefined : parseFloat(val)
                        );
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        ) : null}

        {/* Notes */}
        <FormField
          control={form.control}
          name="notes"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notes</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Additional notes..."
                  className="min-h-20"
                  {...field}
                  value={field.value ?? ""}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Tags */}
        <FormField
          control={form.control}
          name="tags"
          render={() => (
            <FormItem>
              <FormLabel>Tags</FormLabel>
              <FormControl>
                <Input
                  placeholder="Type a tag and press Enter"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyDown={handleTagKeyDown}
                />
              </FormControl>
              {tags.length > 0 ? (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {tags.map((tag) => (
                    <Badge key={tag} variant="secondary" className="gap-1">
                      {tag}
                      <button
                        type="button"
                        onClick={() => removeTag(tag)}
                        className="ml-0.5 rounded-full outline-none hover:text-destructive focus-visible:ring-1 focus-visible:ring-ring"
                        aria-label={`Remove tag ${tag}`}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              ) : null}
              <FormDescription>
                Press Enter or comma to add a tag
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Submit */}
        <Button type="submit" disabled={isLoading} className="w-full sm:w-auto">
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            initialData ? "Update Transaction" : "Add Transaction"
          )}
        </Button>
      </form>
    </Form>
  );
}
