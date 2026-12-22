import { auditDtoSchema } from './audit.dto.schema';
import { auditSchema } from './audit.schema';

const valid = { createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-02T00:00:00Z' };

describe('Audit schemas', () => {
  describe('[Read] parse the audit of a response', () => {
    describe('[Error]', () => {
      it.each([
        { cause: 'a date is not ISO', body: { ...valid, createdAt: 'hier' } },
        { cause: 'a date has an offset instead of Z', body: { ...valid, createdAt: '2026-01-01T01:00:00+01:00' } },
        { cause: 'a date is a number', body: { ...valid, updatedAt: 1 } },
        { cause: 'updatedAt is missing', body: { createdAt: valid.createdAt } },
        { cause: 'the body is null', body: null },
      ])('error when $cause', ({ body }) => {
        expect(auditSchema.safeParse(body).success).toBe(false);
      });
    });
  });

  describe('[Update] serialise the audit of a request', () => {
    describe('[Error]', () => {
      it.each([
        { cause: 'the date is a string', body: { updatedAt: '2026-01-01T00:00:00Z' } },
        { cause: 'the date is missing', body: {} },
      ])('error when $cause', ({ body }) => {
        expect(auditDtoSchema.safeParse(body).success).toBe(false);
      });
    });
  });
});
