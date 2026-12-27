import { describe, expect, test } from "bun:test";

import {
  getCatalogPage,
  getCatalogPageNumbers,
} from "../components/Objects/Catalog/catalogPaginationUtils.ts";

describe("course grid pages", () => {
  const courses = Array.from({ length: 77 }, (_, i) => 77 - i);

  test("shows all 77 courses exactly once over seven pages", () => {
    const pages = Array.from({ length: 7 }, (_, i) => getCatalogPage(courses, i + 1));
    expect(pages[0].pageNumbers).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(pages[0].paginatedItems).toHaveLength(12);
    expect(pages[6].startIndex).toBe(72);
    expect(pages[6].paginatedItems).toEqual([5, 4, 3, 2, 1]);
    expect(pages.flatMap(page => page.paginatedItems)).toEqual(courses);
  });

  test("handles empty, invalid and no-longer-available pages", () => {
    expect(getCatalogPage([], 3).pageNumbers).toEqual([]);
    expect(getCatalogPage(courses.slice(0, 12), 2).totalPages).toBe(1);
    for (const page of [NaN, Infinity, -1, 0, 2.5]) {
      expect(getCatalogPage(courses, page).currentPage).toBe(1);
    }
    expect(getCatalogPage(courses, 99).currentPage).toBe(7);
    expect(getCatalogPage(courses.slice(0, 13), 7).paginatedItems).toEqual([65]);
  });
});

describe("getCatalogPageNumbers", () => {
  test("returns no pages when there are no results", () => {
    expect(getCatalogPageNumbers(1, 0)).toEqual([]);
  });

  test("returns every page when the list fits in the visible window", () => {
    expect(getCatalogPageNumbers(1, 1)).toEqual([1]);
    expect(getCatalogPageNumbers(3, 5)).toEqual([1, 2, 3, 4, 5]);
  });

  test("keeps the first pages visible near the beginning", () => {
    expect(getCatalogPageNumbers(1, 10)).toEqual([1, 2, 3, 4, "...", 10]);
    expect(getCatalogPageNumbers(3, 10)).toEqual([1, 2, 3, 4, "...", 10]);
  });

  test("keeps the current page centered in the middle", () => {
    expect(getCatalogPageNumbers(5, 10)).toEqual([1, "...", 4, 5, 6, "...", 10]);
  });

  test("keeps the last pages visible near the end", () => {
    expect(getCatalogPageNumbers(8, 10)).toEqual([1, "...", 7, 8, 9, 10]);
    expect(getCatalogPageNumbers(10, 10)).toEqual([1, "...", 7, 8, 9, 10]);
  });
});
