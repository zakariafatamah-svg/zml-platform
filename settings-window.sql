BEGIN;

-- Open registration now, and schedule the exam window: Thursday 24 Dec 2026.
-- Entry opens 08:00 and closes 23:00 (Asia/Aden). Applied once; later admin
-- edits are preserved.
UPDATE settings SET
  registration_open = true,
  exam_open = true,
  exam_opens_at = '2026-12-24T08:00:00+03:00',
  exam_closes_at = '2026-12-24T23:00:00+03:00'
WHERE id = 1 AND exam_opens_at IS NULL;

-- Correct an earlier 20:00 closing time to 23:00.
UPDATE settings SET exam_closes_at = '2026-12-24T23:00:00+03:00'
WHERE id = 1 AND exam_closes_at = '2026-12-24T20:00:00+03:00';

-- Registration closes Thursday 24 Dec 2026 at 08:00 (Asia/Aden), the moment the exam opens.
UPDATE settings SET registration_closes_at = '2026-12-24T08:00:00+03:00'
WHERE id = 1 AND registration_closes_at IS NULL;

-- Correct an earlier 20:00 registration closing time to 08:00.
UPDATE settings SET registration_closes_at = '2026-12-24T08:00:00+03:00'
WHERE id = 1 AND registration_closes_at = '2026-12-24T20:00:00+03:00';

COMMIT;
