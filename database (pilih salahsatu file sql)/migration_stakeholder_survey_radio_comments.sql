CREATE TABLE IF NOT EXISTS stakeholder_survey_comments (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  response_id INT UNSIGNED NOT NULL,
  question_id INT UNSIGNED NOT NULL,
  comment TEXT NOT NULL,
  created_at DATETIME NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_response_question_comment (response_id, question_id),
  KEY idx_comment_question (question_id),
  CONSTRAINT fk_survey_comment_response FOREIGN KEY (response_id)
    REFERENCES stakeholder_survey_responses(id) ON DELETE CASCADE,
  CONSTRAINT fk_survey_comment_question FOREIGN KEY (question_id)
    REFERENCES stakeholder_survey_questions(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8;
