import { isAuthenticated } from '../../utils/authenticated';
import userConstants from '../constants/users';

const initialState = {
  registering: false,
  loggedIn: isAuthenticated(),
  statusText: '',
};

export default function registration(state = initialState, action) {
  switch (action.type) {
    case userConstants.REGISTER_REQUEST:
      return {
        ...state,
        registering: true,
        statusText: '',
      };
    case userConstants.REGISTER_SUCCESS:
      return {
        ...state,
        loggedIn: true,
        registering: false,
      };
    case userConstants.REGISTER_FAILURE:
      return {
        ...state,
        registering: false,
        statusText: action.error,
      };
    default:
      return state;
  }
}
