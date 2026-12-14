// Token is kept in sessionStorage and never logged.
const KEY = 'cms.auth.token';

export const tokenStorage = {
  get: () => sessionStorage.getItem(KEY),
  set: (token: string) => sessionStorage.setItem(KEY, token),
  clear: () => sessionStorage.removeItem(KEY),
};

export const UNAUTHORIZED_EVENT = 'cms:unauthorized';
