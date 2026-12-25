## Journal

This repo keeps usage journals. When a journaled subject changes a decision, causes friction, fails a lookup, or needs a quality score, append a compact finding to that journal's `pending.md`. Leave durable logs closed. Entry format and flush threshold live in the journal's `journal.md`. When hooks are not installed, flush `pending.md` into the current log when it reaches that threshold, before a commit, before a report or compare, and when finishing a long stretch of work.
