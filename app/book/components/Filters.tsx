"use client";

import { Check } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { categories } from "@/app/registerForms/data";
import { Button, cx, Panel, PanelHeader } from "@/app/components/ui/ui";
import FilterSection from "./FitlerSection";

export default function Filters() {
  const searchParams = useSearchParams();
  const selected = searchParams.getAll("serviceCategory");
  const selectedCategory = selected[0] ?? null;
  const router = useRouter();
  const pathname = usePathname();

  const createCategoryQuery = (categoryName: string) => {
    const params = new URLSearchParams(searchParams);
    // A new filter changes the result set, so go back to the first page
    params.delete("page");

    if (selectedCategory === categoryName) {
      params.delete("serviceCategory");
    } else {
      params.set("serviceCategory", categoryName);
    }

    return `?${params.toString()}`;
  };

  const removeParams = () => {
    const params = new URLSearchParams(searchParams);
    params.delete("serviceCategory");
    params.delete("page");
    const query = params.toString();
    router.replace(query ? `${pathname}?${query}` : pathname, {
      scroll: false,
    });
  };

  return (
    <Panel className="lg:sticky lg:top-20 lg:w-60 lg:shrink-0">
      <PanelHeader
        title="Filters"
        action={
          selectedCategory && (
            <Button variant="transparent" size="xs" onClick={removeParams}>
              Clear
            </Button>
          )
        }
      />
      <FilterSection title="Professions" scrollable>
        {categories.map((category) => {
          const isSelected = selected.includes(category.name);
          return (
            <Link
              key={category.id}
              scroll={false}
              href={createCategoryQuery(category.name)}
              aria-current={isSelected ? "true" : undefined}
              className={cx(
                "flex h-8 w-full items-center gap-2 rounded-[5px] px-2 text-left text-sm transition-colors",
                isSelected
                  ? "bg-primary-muted font-medium text-primary"
                  : "text-foreground hover:bg-surface-hover"
              )}
            >
              <span className="flex h-4 w-4 shrink-0 items-center justify-center">
                {isSelected && <Check className="h-4 w-4" />}
              </span>
              <span className="flex-1 truncate">{category.name}</span>
            </Link>
          );
        })}
      </FilterSection>
    </Panel>
  );
}
