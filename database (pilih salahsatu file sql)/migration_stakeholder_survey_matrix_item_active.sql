ALTER TABLE stakeholder_survey_question_items
  ADD COLUMN is_active ENUM('Y','N') NOT NULL DEFAULT 'Y' AFTER sort_order;
