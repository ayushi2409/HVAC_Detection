import { isAuthenticated } from '../../utils/authenticated';
import userConstants from '../constants/users';

// hub-006 US3 (T053): sessions are minted by the Google OIDC flow now, but
// the session JWT contract is unchanged, so `isAuthenticated()` (the stored
// accessToken) keeps working as-is. The user's role stays the stored column —
// access itself is gated server-side by current group membership on every
// request (per-role tiers deliberately deferred, 2026-07-24).
const initialState = {
  loggingIn: false,
  loggedIn: isAuthenticated(),
  statusText: '',
};

export default function authentication(state = initialState, action) {
  switch (action.type) {
    case userConstants.LOGIN_SUCCESS:
      return {
        ...state,
        loggedIn: true,
        user: action.user,
        loggingIn: false,
      };
    case userConstants.RESET_REQUEST:
      return state;
    case userConstants.RESET_SUCCESS:
      return state;
    case userConstants.RESET_FAILURE:
      return state;
    case userConstants.LOGOUT:
      return {};
    default:
      return state;
  }
}
