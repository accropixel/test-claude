CREATE TABLE task (
    id         VARCHAR(36)  PRIMARY KEY,
    title      VARCHAR(200) NOT NULL,
    done       BOOLEAN      NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL
);
