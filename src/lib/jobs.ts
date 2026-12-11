/**
 * Pure, side-effect-free helpers for working with job postings.
 *
 * These operate on plain `Job[]` arrays (already loaded from the content
 * collection by the calling page) so they can be unit tested without the Astro
 * content runtime or a database.
 */
import type { Job } from '../types/job';

/**
 * Normalize one or more selected filter values to an array.
 *
 * @param selections - A single selection or a list of selections.
 * @returns The selected values as an array.
 */
function normalizeSelections(selections: string | string[]): string[] {
    return Array.isArray(selections) ? selections : selections ? [selections] : [];
}

/**
 * Return the unique departments represented by the jobs in alphabetical order.
 *
 * @param jobs - The roles from which to derive department values.
 * @returns The unique department names in alphabetical order.
 */
export function getDepartments(jobs: Job[]): string[] {
    return [...new Set(jobs.map((job) => job.department))].sort((a, b) =>
        a.localeCompare(b),
    );
}

/**
 * Return the unique locations represented by the jobs in alphabetical order.
 *
 * @param jobs - The roles from which to derive location values.
 * @returns The unique location names in alphabetical order.
 */
export function getLocations(jobs: Job[]): string[] {
    return [...new Set(jobs.map((job) => job.location))].sort((a, b) =>
        a.localeCompare(b),
    );
}

/**
 * Filter jobs by one or more selected departments.
 *
 * @param jobs - Roles to filter.
 * @param departments - A department or list of departments to match.
 * @returns Roles matching any selected department, or a copy of all roles when none are selected.
 */
export function filterByDepartment(
    jobs: Job[],
    departments: string | string[],
): Job[] {
    const selections = normalizeSelections(departments);
    if (selections.length === 0) {
        return [...jobs];
    }
    return jobs.filter((job) => selections.includes(job.department));
}

/**
 * Filter jobs by one or more selected locations.
 *
 * @param jobs - Roles to filter.
 * @param locations - A location or list of locations to match.
 * @returns Roles matching any selected location, or a copy of all roles when none are selected.
 */
export function filterByLocation(
    jobs: Job[],
    locations: string | string[],
): Job[] {
    const selections = normalizeSelections(locations);
    if (selections.length === 0) {
        return [...jobs];
    }
    return jobs.filter((job) => selections.includes(job.location));
}

/**
 * Filter jobs by department and location selections. Selections within one
 * group are combined with OR; department and location groups are combined with AND.
 *
 * @param jobs - Roles to filter.
 * @param departments - Optional department selections.
 * @param locations - Optional location selections.
 * @returns Roles matching the selected department and location criteria.
 */
export function filterJobs(
    jobs: Job[],
    departments: string | string[] = [],
    locations: string | string[] = [],
): Job[] {
    return filterByLocation(filterByDepartment(jobs, departments), locations);
}

/** Return jobs sorted by posted date, newest first (does not mutate input). */
export function sortByNewest(jobs: Job[]): Job[] {
    return [...jobs].sort(
        (a, b) => new Date(b.postedDate).getTime() - new Date(a.postedDate).getTime(),
    );
}

/**
 * Format an ISO-8601 date as a human-readable posted date,
 * e.g. "January 5, 2027". Falls back to the raw value if unparseable.
 */
export function formatPostedDate(iso: string): string {
    const date = new Date(iso);
    if (Number.isNaN(date.getTime())) {
        return iso;
    }
    return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        timeZone: 'UTC',
    });
}
