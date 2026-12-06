-- One-time setup: create the least-privilege application account.
-- Run as a MySQL user with GRANT privileges (e.g. local root):
--   mysql -u root < database/create_app_user.sql
--
-- The application only needs DML rights; schema DDL is applied separately.

CREATE USER IF NOT EXISTS 'icebreaker_app'@'localhost'
  IDENTIFIED BY 'icebreaker_dev_pw';

-- CREATE USER IF NOT EXISTS does not update an existing password.
ALTER USER 'icebreaker_app'@'localhost'
  IDENTIFIED BY 'icebreaker_dev_pw';

GRANT SELECT, INSERT, UPDATE, DELETE ON icebreaker.* TO 'icebreaker_app'@'localhost';

FLUSH PRIVILEGES;
