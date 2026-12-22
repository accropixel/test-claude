import { Audit } from './domain/audit';
import { auditDtoSchema } from './infrastructure/audit.dto.schema';
import { auditSchema } from './infrastructure/audit.schema';

// Jeu simple : cas nominaux. Les erreurs sont dans infrastructure/audit.schema.spec.ts.
describe('Audit smoke', () => {
  describe('[Read] parse the audit of a response', () => {
    it('[Response] returns an Audit with Date fields', () => {
      const audit = auditSchema.parse({ createdAt: '2026-01-01T00:00:00Z', updatedAt: '2026-01-02T00:00:00Z' });
      expect(audit).toBeInstanceOf(Audit);
      expect(audit.createdAt).toEqual(new Date('2026-01-01T00:00:00Z'));
      expect(audit.updatedAt).toEqual(new Date('2026-01-02T00:00:00Z'));
    });
  });

  describe('[Update] serialise the audit of a request', () => {
    it('[Call] sends the date as an ISO string', () => {
      expect(auditDtoSchema.parse({ updatedAt: new Date('2026-01-01T00:00:00Z') })).toEqual({
        updatedAt: '2026-01-01T00:00:00.000Z',
      });
    });
  });
});
