CREATE TABLE alembic_version (
    version_num VARCHAR(32) NOT NULL, 
    CONSTRAINT alembic_version_pkc PRIMARY KEY (version_num)
);

-- Running upgrade  -> c9e94a497ce1

CREATE TABLE `limit` (
    id INTEGER NOT NULL AUTO_INCREMENT, 
    ip VARCHAR(64), 
    stamp INTEGER, 
    PRIMARY KEY (id)
);

CREATE INDEX ix_limit_ip ON `limit` (ip);

CREATE INDEX ix_limit_stamp ON `limit` (stamp);

CREATE TABLE users (
    id INTEGER NOT NULL AUTO_INCREMENT, 
    email VARCHAR(190) NOT NULL, 
    password VARCHAR(256) NOT NULL, 
    recovery VARCHAR(64), 
    version INTEGER, 
    prefs JSON NOT NULL, 
    created DATETIME, 
    PRIMARY KEY (id), 
    UNIQUE (email)
);

CREATE TABLE applications (
    id INTEGER NOT NULL AUTO_INCREMENT, 
    owner INTEGER NOT NULL, 
    created DATETIME, 
    updated DATETIME, 
    completed DATE, 
    name VARCHAR(255), 
    `role` VARCHAR(255), 
    status VARCHAR(255), 
    link VARCHAR(1500), 
    date DATE, 
    deadline DATE, 
    priority VARCHAR(255), 
    logo VARCHAR(1500), 
    description TEXT, 
    source VARCHAR(255), 
    duration VARCHAR(255), 
    stipend VARCHAR(255), 
    location VARCHAR(255), 
    mode VARCHAR(255), 
    skills VARCHAR(255), 
    resume VARCHAR(255), 
    recruiter VARCHAR(255), 
    notes TEXT, 
    archived BOOL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(owner) REFERENCES users (id) ON DELETE CASCADE
);

CREATE INDEX ix_applications_owner ON applications (owner);

CREATE TABLE badges (
    id INTEGER NOT NULL AUTO_INCREMENT, 
    owner INTEGER NOT NULL, 
    created DATETIME, 
    updated DATETIME, 
    completed DATE, 
    name VARCHAR(255), 
    date DATE, 
    PRIMARY KEY (id), 
    FOREIGN KEY(owner) REFERENCES users (id) ON DELETE CASCADE, 
    UNIQUE (owner, name)
);

CREATE INDEX ix_badges_owner ON badges (owner);

CREATE TABLE categories (
    id INTEGER NOT NULL AUTO_INCREMENT, 
    owner INTEGER NOT NULL, 
    created DATETIME, 
    updated DATETIME, 
    completed DATE, 
    name VARCHAR(255), 
    weight INTEGER, 
    PRIMARY KEY (id), 
    FOREIGN KEY(owner) REFERENCES users (id) ON DELETE CASCADE, 
    UNIQUE (owner, name)
);

CREATE INDEX ix_categories_owner ON categories (owner);

CREATE TABLE events (
    id INTEGER NOT NULL AUTO_INCREMENT, 
    owner INTEGER NOT NULL, 
    created DATETIME, 
    updated DATETIME, 
    completed DATE, 
    name VARCHAR(255), 
    deadline DATE, 
    time VARCHAR(255), 
    kind VARCHAR(255), 
    notes TEXT, 
    PRIMARY KEY (id), 
    FOREIGN KEY(owner) REFERENCES users (id) ON DELETE CASCADE
);

CREATE INDEX ix_events_owner ON events (owner);

CREATE TABLE notifications (
    id INTEGER NOT NULL AUTO_INCREMENT, 
    owner INTEGER NOT NULL, 
    created DATETIME, 
    updated DATETIME, 
    completed DATE, 
    name VARCHAR(255), 
    status VARCHAR(255), 
    until DATE, 
    PRIMARY KEY (id), 
    FOREIGN KEY(owner) REFERENCES users (id) ON DELETE CASCADE, 
    UNIQUE (owner, name)
);

CREATE INDEX ix_notifications_owner ON notifications (owner);

CREATE TABLE projects (
    id INTEGER NOT NULL AUTO_INCREMENT, 
    owner INTEGER NOT NULL, 
    created DATETIME, 
    updated DATETIME, 
    completed DATE, 
    name VARCHAR(255), 
    status VARCHAR(255), 
    stack VARCHAR(255), 
    github VARCHAR(1500), 
    deployment VARCHAR(1500), 
    date DATE, 
    deadline DATE, 
    kind VARCHAR(255), 
    description TEXT, 
    notes TEXT, 
    PRIMARY KEY (id), 
    FOREIGN KEY(owner) REFERENCES users (id) ON DELETE CASCADE
);

CREATE INDEX ix_projects_owner ON projects (owner);

CREATE TABLE questions (
    id INTEGER NOT NULL AUTO_INCREMENT, 
    owner INTEGER NOT NULL, 
    created DATETIME, 
    updated DATETIME, 
    completed DATE, 
    name VARCHAR(255), 
    kind VARCHAR(255), 
    answer TEXT, 
    notes TEXT, 
    done BOOL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(owner) REFERENCES users (id) ON DELETE CASCADE
);

CREATE INDEX ix_questions_owner ON questions (owner);

CREATE TABLE reflections (
    id INTEGER NOT NULL AUTO_INCREMENT, 
    owner INTEGER NOT NULL, 
    created DATETIME, 
    updated DATETIME, 
    completed DATE, 
    date DATE, 
    accomplished TEXT, 
    struggles TEXT, 
    tomorrow TEXT, 
    PRIMARY KEY (id), 
    FOREIGN KEY(owner) REFERENCES users (id) ON DELETE CASCADE
);

CREATE INDEX ix_reflections_owner ON reflections (owner);

CREATE TABLE roadmaps (
    id INTEGER NOT NULL AUTO_INCREMENT, 
    owner INTEGER NOT NULL, 
    created DATETIME, 
    updated DATETIME, 
    completed DATE, 
    name VARCHAR(255), 
    `role` VARCHAR(255), 
    position INTEGER, 
    deadline DATE, 
    resource VARCHAR(1500), 
    done BOOL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(owner) REFERENCES users (id) ON DELETE CASCADE
);

CREATE INDEX ix_roadmaps_owner ON roadmaps (owner);

CREATE TABLE xp (
    id INTEGER NOT NULL AUTO_INCREMENT, 
    owner INTEGER NOT NULL, 
    created DATETIME, 
    updated DATETIME, 
    completed DATE, 
    name VARCHAR(255), 
    points INTEGER, 
    date DATE, 
    PRIMARY KEY (id), 
    FOREIGN KEY(owner) REFERENCES users (id) ON DELETE CASCADE, 
    UNIQUE (owner, name)
);

CREATE INDEX ix_xp_owner ON xp (owner);

CREATE TABLE followups (
    id INTEGER NOT NULL AUTO_INCREMENT, 
    owner INTEGER NOT NULL, 
    created DATETIME, 
    updated DATETIME, 
    completed DATE, 
    application INTEGER, 
    name VARCHAR(255), 
    deadline DATE, 
    communication TEXT, 
    done BOOL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(application) REFERENCES applications (id) ON DELETE CASCADE, 
    FOREIGN KEY(owner) REFERENCES users (id) ON DELETE CASCADE
);

CREATE INDEX ix_followups_application ON followups (application);

CREATE INDEX ix_followups_owner ON followups (owner);

CREATE TABLE history (
    id INTEGER NOT NULL AUTO_INCREMENT, 
    owner INTEGER NOT NULL, 
    created DATETIME, 
    updated DATETIME, 
    completed DATE, 
    application INTEGER, 
    name VARCHAR(255), 
    date DATE, 
    PRIMARY KEY (id), 
    FOREIGN KEY(application) REFERENCES applications (id) ON DELETE CASCADE, 
    FOREIGN KEY(owner) REFERENCES users (id) ON DELETE CASCADE
);

CREATE INDEX ix_history_application ON history (application);

CREATE INDEX ix_history_owner ON history (owner);

CREATE TABLE interviews (
    id INTEGER NOT NULL AUTO_INCREMENT, 
    owner INTEGER NOT NULL, 
    created DATETIME, 
    updated DATETIME, 
    completed DATE, 
    application INTEGER, 
    name VARCHAR(255), 
    deadline DATE, 
    time VARCHAR(255), 
    format VARCHAR(255), 
    link VARCHAR(1500), 
    interviewer VARCHAR(255), 
    prepare TEXT, 
    outcome VARCHAR(255), 
    questions TEXT, 
    difficulty VARCHAR(255), 
    struggles TEXT, 
    feedback TEXT, 
    lessons TEXT, 
    `nextSteps` TEXT, 
    PRIMARY KEY (id), 
    FOREIGN KEY(application) REFERENCES applications (id) ON DELETE CASCADE, 
    FOREIGN KEY(owner) REFERENCES users (id) ON DELETE CASCADE
);

CREATE INDEX ix_interviews_application ON interviews (application);

CREATE INDEX ix_interviews_owner ON interviews (owner);

CREATE TABLE logs (
    id INTEGER NOT NULL AUTO_INCREMENT, 
    owner INTEGER NOT NULL, 
    created DATETIME, 
    updated DATETIME, 
    completed DATE, 
    name VARCHAR(255), 
    category INTEGER, 
    minutes INTEGER, 
    date DATE, 
    focus BOOL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(category) REFERENCES categories (id) ON DELETE CASCADE, 
    FOREIGN KEY(owner) REFERENCES users (id) ON DELETE CASCADE
);

CREATE INDEX ix_logs_category ON logs (category);

CREATE INDEX ix_logs_owner ON logs (owner);

CREATE TABLE milestones (
    id INTEGER NOT NULL AUTO_INCREMENT, 
    owner INTEGER NOT NULL, 
    created DATETIME, 
    updated DATETIME, 
    completed DATE, 
    project INTEGER, 
    name VARCHAR(255), 
    status VARCHAR(255), 
    deadline DATE, 
    notes TEXT, 
    PRIMARY KEY (id), 
    FOREIGN KEY(owner) REFERENCES users (id) ON DELETE CASCADE, 
    FOREIGN KEY(project) REFERENCES projects (id) ON DELETE CASCADE
);

CREATE INDEX ix_milestones_owner ON milestones (owner);

CREATE INDEX ix_milestones_project ON milestones (project);

CREATE TABLE topics (
    id INTEGER NOT NULL AUTO_INCREMENT, 
    owner INTEGER NOT NULL, 
    created DATETIME, 
    updated DATETIME, 
    completed DATE, 
    category INTEGER, 
    name VARCHAR(255), 
    target INTEGER, 
    deadline DATE, 
    revision DATE, 
    `lastRevised` DATE, 
    confidence VARCHAR(255), 
    resource VARCHAR(1500), 
    questions TEXT, 
    notes TEXT, 
    done BOOL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(category) REFERENCES categories (id) ON DELETE CASCADE, 
    FOREIGN KEY(owner) REFERENCES users (id) ON DELETE CASCADE
);

CREATE INDEX ix_topics_category ON topics (category);

CREATE INDEX ix_topics_owner ON topics (owner);

CREATE TABLE practice (
    id INTEGER NOT NULL AUTO_INCREMENT, 
    owner INTEGER NOT NULL, 
    created DATETIME, 
    updated DATETIME, 
    completed DATE, 
    topic INTEGER, 
    attempted INTEGER, 
    correct INTEGER, 
    minutes INTEGER, 
    date DATE, 
    difficulty VARCHAR(255), 
    PRIMARY KEY (id), 
    FOREIGN KEY(owner) REFERENCES users (id) ON DELETE CASCADE, 
    FOREIGN KEY(topic) REFERENCES topics (id) ON DELETE CASCADE
);

CREATE INDEX ix_practice_owner ON practice (owner);

CREATE INDEX ix_practice_topic ON practice (topic);

CREATE TABLE problems (
    id INTEGER NOT NULL AUTO_INCREMENT, 
    owner INTEGER NOT NULL, 
    created DATETIME, 
    updated DATETIME, 
    completed DATE, 
    name VARCHAR(255), 
    topic INTEGER, 
    status VARCHAR(255), 
    difficulty VARCHAR(255), 
    date DATE, 
    revision DATE, 
    link VARCHAR(1500), 
    platform VARCHAR(255), 
    minutes INTEGER, 
    attempts INTEGER, 
    language VARCHAR(255), 
    confidence VARCHAR(255), 
    notes TEXT, 
    code TEXT, 
    `lastRevised` DATE, 
    PRIMARY KEY (id), 
    FOREIGN KEY(owner) REFERENCES users (id) ON DELETE CASCADE, 
    FOREIGN KEY(topic) REFERENCES topics (id) ON DELETE CASCADE
);

CREATE INDEX ix_problems_owner ON problems (owner);

CREATE INDEX ix_problems_topic ON problems (topic);

CREATE TABLE tasks (
    id INTEGER NOT NULL AUTO_INCREMENT, 
    owner INTEGER NOT NULL, 
    created DATETIME, 
    updated DATETIME, 
    completed DATE, 
    name VARCHAR(255), 
    deadline DATE, 
    priority VARCHAR(255), 
    category INTEGER, 
    `repeat` VARCHAR(255), 
    estimated INTEGER, 
    actual INTEGER, 
    notes TEXT, 
    topic INTEGER, 
    application INTEGER, 
    interview INTEGER, 
    milestone INTEGER, 
    roadmap INTEGER, 
    done BOOL, 
    PRIMARY KEY (id), 
    FOREIGN KEY(application) REFERENCES applications (id) ON DELETE CASCADE, 
    FOREIGN KEY(category) REFERENCES categories (id) ON DELETE CASCADE, 
    FOREIGN KEY(interview) REFERENCES interviews (id) ON DELETE CASCADE, 
    FOREIGN KEY(milestone) REFERENCES milestones (id) ON DELETE CASCADE, 
    FOREIGN KEY(owner) REFERENCES users (id) ON DELETE CASCADE, 
    FOREIGN KEY(roadmap) REFERENCES roadmaps (id) ON DELETE CASCADE, 
    FOREIGN KEY(topic) REFERENCES topics (id) ON DELETE CASCADE
);

CREATE INDEX ix_tasks_application ON tasks (application);

CREATE INDEX ix_tasks_category ON tasks (category);

CREATE INDEX ix_tasks_interview ON tasks (interview);

CREATE INDEX ix_tasks_milestone ON tasks (milestone);

CREATE INDEX ix_tasks_owner ON tasks (owner);

CREATE INDEX ix_tasks_roadmap ON tasks (roadmap);

CREATE INDEX ix_tasks_topic ON tasks (topic);

INSERT INTO alembic_version (version_num) VALUES ('c9e94a497ce1');

