-- ═══════════════════════════════════════════════════════════
-- GyanGen — Supabase Database Setup
-- Run this ENTIRE script in Supabase SQL Editor (Dashboard → SQL Editor → New Query)
-- ═══════════════════════════════════════════════════════════

-- 1. PROFILES (auto-created on signup via trigger)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users ON DELETE CASCADE PRIMARY KEY,
  name TEXT NOT NULL DEFAULT 'User',
  email TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('student','teacher')) DEFAULT 'student',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. CLASSES (created by teachers)
CREATE TABLE IF NOT EXISTS classes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  subject TEXT NOT NULL,
  teacher_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  join_code TEXT UNIQUE NOT NULL,
  color TEXT DEFAULT '#6C63FF',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. CLASS ENROLLMENTS (students join classes)
CREATE TABLE IF NOT EXISTS class_enrollments (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  class_id UUID REFERENCES classes(id) ON DELETE CASCADE NOT NULL,
  student_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  enrolled_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(class_id, student_id)
);

-- 4. TOPICS per class
CREATE TABLE IF NOT EXISTS topics (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  class_id UUID REFERENCES classes(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  sort_order INT DEFAULT 0
);

-- 5. QUIZZES
CREATE TABLE IF NOT EXISTS quizzes (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  class_id UUID REFERENCES classes(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  time_limit INT DEFAULT 300,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. QUIZ QUESTIONS
CREATE TABLE IF NOT EXISTS quiz_questions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  quiz_id UUID REFERENCES quizzes(id) ON DELETE CASCADE NOT NULL,
  question_text TEXT NOT NULL,
  options JSONB NOT NULL,
  correct_index INT NOT NULL,
  topic TEXT,
  sort_order INT DEFAULT 0
);

-- 7. QUIZ ATTEMPTS (student submissions)
CREATE TABLE IF NOT EXISTS quiz_attempts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  quiz_id UUID REFERENCES quizzes(id) ON DELETE CASCADE NOT NULL,
  student_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  score INT NOT NULL DEFAULT 0,
  total INT NOT NULL DEFAULT 0,
  time_taken INT DEFAULT 0,
  confusion_score REAL DEFAULT 0,
  completed_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. QUIZ ANSWERS (per-question answers)
CREATE TABLE IF NOT EXISTS quiz_answers (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  attempt_id UUID REFERENCES quiz_attempts(id) ON DELETE CASCADE NOT NULL,
  question_id UUID REFERENCES quiz_questions(id) ON DELETE CASCADE NOT NULL,
  selected_index INT,
  is_correct BOOLEAN NOT NULL DEFAULT FALSE
);

-- 9. CONFUSION SIGNALS (real-time)
CREATE TABLE IF NOT EXISTS confusion_signals (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  student_id UUID REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  class_id UUID REFERENCES classes(id) ON DELETE CASCADE NOT NULL,
  topic TEXT,
  message TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ═══════════════════════════════════════════════════════════
-- ROW LEVEL SECURITY
-- ═══════════════════════════════════════════════════════════

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE classes ENABLE ROW LEVEL SECURITY;
ALTER TABLE class_enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE topics ENABLE ROW LEVEL SECURITY;
ALTER TABLE quizzes ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE quiz_answers ENABLE ROW LEVEL SECURITY;
ALTER TABLE confusion_signals ENABLE ROW LEVEL SECURITY;

-- PROFILES
CREATE POLICY "profiles_select" ON profiles FOR SELECT USING (true);
CREATE POLICY "profiles_insert" ON profiles FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "profiles_update" ON profiles FOR UPDATE USING (auth.uid() = id);

-- CLASSES
CREATE POLICY "classes_select" ON classes FOR SELECT USING (true);
CREATE POLICY "classes_insert" ON classes FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'teacher')
);
CREATE POLICY "classes_update" ON classes FOR UPDATE USING (teacher_id = auth.uid());
CREATE POLICY "classes_delete" ON classes FOR DELETE USING (teacher_id = auth.uid());

-- CLASS ENROLLMENTS
CREATE POLICY "enrollments_select" ON class_enrollments FOR SELECT USING (true);
CREATE POLICY "enrollments_insert" ON class_enrollments FOR INSERT WITH CHECK (student_id = auth.uid());
CREATE POLICY "enrollments_delete" ON class_enrollments FOR DELETE USING (student_id = auth.uid());

-- TOPICS
CREATE POLICY "topics_select" ON topics FOR SELECT USING (true);
CREATE POLICY "topics_insert" ON topics FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM classes WHERE id = class_id AND teacher_id = auth.uid())
);
CREATE POLICY "topics_update" ON topics FOR UPDATE USING (
  EXISTS (SELECT 1 FROM classes WHERE id = class_id AND teacher_id = auth.uid())
);
CREATE POLICY "topics_delete" ON topics FOR DELETE USING (
  EXISTS (SELECT 1 FROM classes WHERE id = class_id AND teacher_id = auth.uid())
);

-- QUIZZES  
CREATE POLICY "quizzes_select" ON quizzes FOR SELECT USING (true);
CREATE POLICY "quizzes_insert" ON quizzes FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM classes WHERE id = class_id AND teacher_id = auth.uid())
);
CREATE POLICY "quizzes_update" ON quizzes FOR UPDATE USING (
  EXISTS (SELECT 1 FROM classes WHERE id = class_id AND teacher_id = auth.uid())
);
CREATE POLICY "quizzes_delete" ON quizzes FOR DELETE USING (
  EXISTS (SELECT 1 FROM classes WHERE id = class_id AND teacher_id = auth.uid())
);

-- QUIZ QUESTIONS
CREATE POLICY "questions_select" ON quiz_questions FOR SELECT USING (true);
CREATE POLICY "questions_insert" ON quiz_questions FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM quizzes q JOIN classes c ON q.class_id = c.id WHERE q.id = quiz_id AND c.teacher_id = auth.uid())
);

-- QUIZ ATTEMPTS
CREATE POLICY "attempts_select" ON quiz_attempts FOR SELECT USING (true);
CREATE POLICY "attempts_insert" ON quiz_attempts FOR INSERT WITH CHECK (student_id = auth.uid());

-- QUIZ ANSWERS
CREATE POLICY "answers_select" ON quiz_answers FOR SELECT USING (true);
CREATE POLICY "answers_insert" ON quiz_answers FOR INSERT WITH CHECK (
  EXISTS (SELECT 1 FROM quiz_attempts a WHERE a.id = attempt_id AND a.student_id = auth.uid())
);

-- CONFUSION SIGNALS
CREATE POLICY "signals_select" ON confusion_signals FOR SELECT USING (true);
CREATE POLICY "signals_insert" ON confusion_signals FOR INSERT WITH CHECK (student_id = auth.uid());

-- ═══════════════════════════════════════════════════════════
-- TRIGGER: Auto-create profile on user signup
-- ═══════════════════════════════════════════════════════════

CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, name, email, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'name', 'User'),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'role', 'student')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ═══════════════════════════════════════════════════════════
-- REALTIME: Enable for live confusion signals
-- ═══════════════════════════════════════════════════════════

ALTER PUBLICATION supabase_realtime ADD TABLE confusion_signals;
ALTER PUBLICATION supabase_realtime ADD TABLE quiz_attempts;
