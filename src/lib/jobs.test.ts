import { describe, it, expect } from 'vitest';
import {
    filterByDepartment,
    filterByLocation,
    filterJobs,
    formatPostedDate,
    getDepartments,
    getLocations,
    sortByNewest,
} from './jobs';
import type { Job } from '../types/job';

/**
 * Create a role fixture with configurable department and location values.
 *
 * @param slug - The unique role slug.
 * @param postedDate - The role's ISO-8601 posting date.
 * @param department - The role's department.
 * @param location - The role's location.
 * @returns A role fixture for helper tests.
 */
function makeJob(
    slug: string,
    postedDate: string,
    department = 'Technology',
    location = 'Remote',
): Job {
    return {
        slug,
        title: `Role ${slug}`,
        department,
        location,
        type: 'Full-time',
        remote: true,
        postedDate,
        summary: 'A role.',
    };
}

describe('sortByNewest', () => {
    it('orders jobs by posted date, newest first', () => {
        const jobs = [
            makeJob('a', '2027-01-01'),
            makeJob('b', '2027-03-15'),
            makeJob('c', '2027-02-10'),
        ];
        expect(sortByNewest(jobs).map((j) => j.slug)).toEqual(['b', 'c', 'a']);
    });

    it('does not mutate the input array', () => {
        const jobs = [makeJob('a', '2027-01-01'), makeJob('b', '2027-03-15')];
        const original = jobs.map((j) => j.slug);
        sortByNewest(jobs);
        expect(jobs.map((j) => j.slug)).toEqual(original);
    });
});

describe('formatPostedDate', () => {
    it('formats an ISO date as a readable string', () => {
        expect(formatPostedDate('2027-01-05')).toBe('January 5, 2027');
    });

    it('returns the raw value when the date is unparseable', () => {
        expect(formatPostedDate('not-a-date')).toBe('not-a-date');
    });
});

describe('role filtering', () => {
    const jobs = [
        makeJob('frontend', '2027-01-06', 'Technology', 'Remote'),
        makeJob('platform', '2027-02-06', 'Technology', 'Remote'),
        makeJob('analyst', '2027-04-05', 'Finance', 'Woodinville'),
        makeJob('scientist', '2027-03-05', 'Research', 'Vancouver'),
    ];

    it('derives unique sorted departments and locations', () => {
        expect(getDepartments(jobs)).toEqual(['Finance', 'Research', 'Technology']);
        expect(getLocations(jobs)).toEqual(['Remote', 'Vancouver', 'Woodinville']);
    });

    it('filters by one department', () => {
        expect(filterByDepartment(jobs, 'Technology').map((job) => job.slug)).toEqual([
            'frontend',
            'platform',
        ]);
    });

    it('filters by one location', () => {
        expect(filterByLocation(jobs, 'Woodinville').map((job) => job.slug)).toEqual([
            'analyst',
        ]);
    });

    it('combines selections within a group with OR', () => {
        expect(
            filterByDepartment(jobs, ['Technology', 'Finance']).map((job) => job.slug),
        ).toEqual(['frontend', 'platform', 'analyst']);
    });

    it('combines department and location groups with AND', () => {
        expect(
            filterJobs(jobs, 'Technology', 'Remote').map((job) => job.slug),
        ).toEqual(['frontend', 'platform']);
        expect(filterJobs(jobs, 'Technology', 'Woodinville')).toEqual([]);
    });

    it('treats empty selections as a reset to all roles', () => {
        expect(filterJobs(jobs, [], [])).toEqual(jobs);
    });

    it('returns no roles for unknown selections', () => {
        expect(filterJobs(jobs, 'Unknown Department', 'Unknown Location')).toEqual([]);
    });
});
