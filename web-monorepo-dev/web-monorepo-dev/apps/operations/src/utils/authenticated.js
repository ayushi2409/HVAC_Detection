
// eslint-disable-next-line import/prefer-default-export
export const isAuthenticated = () => {
  if (localStorage.getItem('accessToken')) return true;
  return false;
};
