THE RAVEN'S NOOK — STAGE 38
The Reading Nook

Added
- A Reading Nook tab alongside Book Library and Series.
- Existing Book Library records can be linked to Reading Nook tracking without duplicating book metadata.
- Reading statuses: Up Next, Currently Reading, Paused, Finished, DNF.
- Basic progress fields: current page, total pages, current chapter, start/finish dates, and notes/reason.
- Integrated per-book journal: first impressions, reading thoughts, favorite quotes, characters, favorite moments, predictions/theories, Things I Need to Scream About, final review, personal rating.
- Separate DNF shelf/filter.
- Reading challenge creation, editing and deletion with annual/monthly/genre/series/bingo/seasonal/custom types, book or page goals, dates and descriptions.
- Reading overview counts and progress summaries.
- Added reading records and challenges to cloud sync mapping and the existing full backup/restore collection set.
- No reading timers or session logging (basic tracking choice).
- Existing Book Library records and metadata are retained.

Important behavior
- A tracked record is linked by the existing book ID.
- Updating a tracked book to Finished or Currently Reading updates the corresponding Book Library status; Paused and DNF remain Reading Nook-specific.
- DNF books are not counted as finished.
- Annual goal summary uses a matching annual challenge if present; otherwise it displays a 52-book reference goal.
- Challenge progress is calculated from tracked-book completion or page positions; custom challenge requirements are stored as description text and are not automatically parsed.

Validation
- JavaScript syntax and ZIP integrity checks passed.
- No live GitHub Pages, Supabase account, or iPhone/Safari deployment test has been performed.
