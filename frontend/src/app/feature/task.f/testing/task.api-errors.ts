// Inventaire des erreurs HTTP connues par route. Le miroir côté backend est TaskApiTest.
export const taskApiErrors = {
  list: [500],
  create: [400, 500],
  update: [400, 404, 500],
  toggle: [404, 500],
  remove: [404, 500],
} as const;

export type TaskRoute = keyof typeof taskApiErrors;
