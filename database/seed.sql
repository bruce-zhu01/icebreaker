-- Demo data for Icebreaker.
--   admin    / admin       (Administrator) -- change after first login
--   student1 / Demo1234!   (Bob Student)
--
-- Run as root after schema.sql:
--   mysql -u root < database/seed.sql

USE icebreaker;

INSERT INTO users (username, password_hash, role, display_name) VALUES
  (
    'admin',
    'pbkdf2_sha256$390000$9dbcdcb3947915e9940baed6872f54ba$81c4a6cb89b23f03e228dd6cdeed95753bd8c8817811f1795ee7b64505a64976',
    'admin',
    'Administrator'
  ),
  (
    'student1',
    'pbkdf2_sha256$390000$ee5c430b55c7b386f15457b1b8394ec4$4ac7779706159f33e3aea0e6eea07ec77ae6f610aef90c693ccd5068112e0245',
    'student',
    'Bob Student'
  )
ON DUPLICATE KEY UPDATE users.id = users.id;

INSERT INTO courses (course_code, name, description, semester, instructor) VALUES
  (
    'CS101',
    'Introduction to Computer Science',
    'A first course in computing fundamentals: algorithms, data, and the web.',
    '2026-Fall',
    'Dr. Alice Nguyen'
  )
ON DUPLICATE KEY UPDATE courses.id = courses.id;

INSERT INTO schedules (course_id, day_of_week, start_time, end_time, room)
SELECT c.id, 1, '09:00:00', '10:30:00', 'A-101'
FROM courses c
WHERE c.course_code = 'CS101' AND c.semester = '2026-Fall'
ON DUPLICATE KEY UPDATE schedules.id = schedules.id;

INSERT INTO schedules (course_id, day_of_week, start_time, end_time, room)
SELECT c.id, 3, '09:00:00', '10:30:00', 'B-102'
FROM courses c
WHERE c.course_code = 'CS101' AND c.semester = '2026-Fall'
ON DUPLICATE KEY UPDATE schedules.id = schedules.id;
