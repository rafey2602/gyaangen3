-- ═══════════════════════════════════════════════════════════
-- GyanGen — Doubts & OCR Notes Migration
-- Run this in Supabase SQL Editor
-- ═══════════════════════════════════════════════════════════

-- 10. STUDENT DOUBTS
CREATE TABLE IF NOT EXISTS doubts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  student_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  class_id UUID REFERENCES classes(id) ON DELETE CASCADE NOT NULL,
  question TEXT NOT NULL,
  topic TEXT,
  answer TEXT,
  answered_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending','answered')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  answered_at TIMESTAMPTZ
);

-- 11. OCR NOTES (persisted extracted text)
CREATE TABLE IF NOT EXISTS ocr_notes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  student_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  class_id UUID REFERENCES classes(id) ON DELETE CASCADE,
  extracted_text TEXT NOT NULL,
  detected_topics TEXT[],
  image_name TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 12. QUIZ QUESTION TIMES (per-question timing for hesitation tracking)
CREATE TABLE IF NOT EXISTS quiz_question_times (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  attempt_id UUID REFERENCES quiz_attempts(id) ON DELETE CASCADE NOT NULL,
  question_id UUID REFERENCES quiz_questions(id) ON DELETE CASCADE NOT NULL,
  time_spent INT NOT NULL DEFAULT 0,
  is_hesitation BOOLEAN DEFAULT FALSE
);

-- ═══════════════════════════════════════════════════════════
-- ROW LEVEL SECURITY
-- ═══════════════════════════════════════════════════════════

ALTER TABLE doubts ENABLE ROW LEVEL SECURITY;
ALTER TABLE ocr_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_question_times ENABLE ROW LEVEL SECURITY;

-- DOUBTS
CREATE POLICY "doubts_select" ON doubts FOR SELECT USING (true);
CREATE POLICY "doubts_insert" ON doubts FOR INSERT WITH CHECK (student_id = auth.uid());
CREATE POLICY "doubts_update" ON doubts FOR UPDATE USING (true);

-- OCR NOTES
CREATE POLICY "ocr_notes_select" ON ocr_notes FOR SELECT USING (true);
CREATE POLICY "ocr_notes_insert" ON ocr_notes FOR INSERT WITH CHECK (student_id = auth.uid());

-- QUIZ QUESTION TIMES
CREATE POLICY "question_times_select" ON quiz_question_times FOR SELECT USING (true);
CREATE POLICY "question_times_insert" ON quiz_question_times FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM quiz_attempts a WHERE a.id = attempt_id AND a.student_id = auth.uid())
);

-- REALTIME for doubts
ALTER PUBLICATION supabase_realtime ADD TABLE doubts;
