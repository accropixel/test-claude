import contract from '../../../../../../contract/api-errors.json';

// Inventaire des erreurs HTTP connues par route : contract/api-errors.json, partagé avec TaskApiTest (backend).
export const taskApiErrors = contract as Record<'list' | 'create' | 'update' | 'toggle' | 'remove', readonly number[]>;

export type TaskRoute = keyof typeof taskApiErrors;
