import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateTask1700000000000 implements MigrationInterface {
  name = 'CreateTask1700000000000';

  async up(runner: QueryRunner): Promise<void> {
    await runner.query(`CREATE TABLE task (
      id         VARCHAR(36)  PRIMARY KEY NOT NULL,
      title      VARCHAR(200) NOT NULL,
      done       BOOLEAN      NOT NULL,
      created_at DATETIME     NOT NULL
    )`);
  }

  async down(runner: QueryRunner): Promise<void> {
    await runner.query('DROP TABLE task');
  }
}
