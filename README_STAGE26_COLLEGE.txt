THE RAVEN'S NOOK — STAGE 26: COLLEGE PLANNER

Adds a College Planner with academic terms (Fall, Spring, Summer, Winter, or custom), courses, assignments, reading assignments, projects/exams, manually entered grades, and an overview dashboard for upcoming deadlines, overdue coursework, current courses, and recently entered grades.

Data uses six new localStorage collections and is included in the existing Supabase cloud sync mapping. Existing app data and sections are retained.

Install: upload the contents of this folder to the root of the existing GitHub Pages repository, replacing matching files. Keep an export backup before publishing. The service worker cache version is incremented so the new files can be fetched.

Limitations in this stage: grade records show the entered score and percentage per assessment; automatic weighted course averages are not calculated. Academic due dates are shown in the College Planner dashboard and are not yet mirrored into the personal Calendar.
