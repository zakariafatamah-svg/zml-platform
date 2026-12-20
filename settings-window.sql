BEGIN;

-- Open registration now, and schedule the exam window: Thursday 24 Dec 2026,
-- 08:00 to 20:00 Asia/Aden. Applied once; later admin edits are preserved.
UPDATE settings SET
  registration_open = true,
  exam_open = true,
  exam_opens_at = '2026-12-24T08:00:00+03:00',
  exam_closes_at = '2026-12-24T20:00:00+03:00'
WHERE id = 1 AND exam_opens_at IS NULL;

COMMIT;
