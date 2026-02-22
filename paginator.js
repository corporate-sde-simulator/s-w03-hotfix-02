/**
 * ====================================================================
 *  JIRA: SVC-1872 — Fix API Pagination Off-by-One
 * ====================================================================
 *  P1 | Points: 2 | Labels: api, javascript
 *
 *  Pagination returns duplicate items across pages. Page 1 last item
 *  = Page 2 first item. Also, total count is wrong when filters active.
 *
 *  ACCEPTANCE CRITERIA:
 *  - [ ] No duplicate items across pages
 *  - [ ] Total count reflects filtered results, not all records
 *  - [ ] Last page correctly has fewer items
 * ====================================================================
 */

class Paginator {
    paginate(items, page, pageSize) {
        // BUG: Off-by-one — start index includes last item of previous page
        const start = (page - 1) * pageSize;
        const end = start + pageSize;

        // BUG: Wrong total when filtered — should use filtered items length
        // Currently uses some hardcoded or pre-filter count

        return {
            data: items.slice(start, end + 1),  // BUG: end+1 causes overlap
            pagination: {
                page,
                pageSize,
                total: items.length,
                totalPages: Math.floor(items.length / pageSize),  // BUG: Should be Math.ceil
                hasNext: end < items.length,
            }
        };
    }
}

// Tests
const p = new Paginator();
const items = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
const page1 = p.paginate(items, 1, 3);
const page2 = p.paginate(items, 2, 3);

// Page 1 should be [1,2,3], Page 2 should be [4,5,6]
console.assert(page1.data.length === 3, `FAIL: Page 1 should have 3 items, got ${page1.data.length}`);
console.assert(page1.data[2] !== page2.data[0], "FAIL: Last of page 1 should not equal first of page 2");
console.assert(page1.pagination.totalPages === 4, "FAIL: 10/3 = 4 pages (ceil)");

module.exports = { Paginator };
