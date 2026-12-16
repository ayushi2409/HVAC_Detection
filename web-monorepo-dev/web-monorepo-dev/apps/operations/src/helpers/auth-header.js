export default function authHeader() {
  // return authorization header with jwt token
  // eslint-disable-next-line no-undef
  const user = JSON.parse(localStorage.getItem("user"));

  if (user && user.token) {
    return { Authorization: `Bearer ${user.token}` };
  }
  return {};
}
