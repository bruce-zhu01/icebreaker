-- Icebreaker course management schema.
-- Run as a MySQL user with DDL privileges (e.g. local root):
--   mysql -u root < database/schema.sql

CREATE DATABASE IF NOT EXISTS icebreaker
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_0900_ai_ci;

USE icebreaker;

CREATE TABLE IF NOT EXISTS users (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  username      VARCHAR(50)     NOT NULL,
  password_hash VARCHAR(255)    NOT NULL,
  role          ENUM('admin', 'student') NOT NULL,
  display_name  VARCHAR(100)    NOT NULL,
  created_at    TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_username (username)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS courses (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  course_code VARCHAR(20)     NOT NULL,
  name        VARCHAR(150)    NOT NULL,
  description TEXT            NULL,
  semester    VARCHAR(30)     NOT NULL,
  instructor  VARCHAR(100)    NULL,
  created_at  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP
                              ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_courses_code_semester (course_code, semester),
  KEY idx_courses_name (name)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS schedules (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  course_id   BIGINT UNSIGNED NOT NULL,
  day_of_week TINYINT UNSIGNED NOT NULL COMMENT '1=Monday .. 7=Sunday',
  start_time  TIME            NOT NULL,
  end_time    TIME            NOT NULL,
  room        VARCHAR(50)     NOT NULL,
  created_at  TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_schedules_course_day_start (course_id, day_of_week, start_time),
  KEY idx_schedules_course (course_id),
  CONSTRAINT fk_schedules_course
    FOREIGN KEY (course_id) REFERENCES courses (id) ON DELETE CASCADE,
  CONSTRAINT chk_schedules_day_of_week CHECK (day_of_week BETWEEN 1 AND 7),
  CONSTRAINT chk_schedules_time CHECK (end_time > start_time)
) ENGINE = InnoDB
  DEFAULT CHARSET = utf8mb4
  COLLATE = utf8mb4_0900_ai_ci;
