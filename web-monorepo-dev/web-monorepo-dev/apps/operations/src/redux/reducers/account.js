import { isAuthenticated } from '../../utils/authenticated';
import userConstants from '../constants/users';

const initialState = {
  loading: false,
  loggedIn: isAuthenticated(),
  statusText: '',
  status: true,
  accountDetail: {},
};

export default function account(state = initialState, action) {
  switch (action.type) {
    case userConstants.GET_ACCOUNT_DETAIL_REQUEST:
      return {
        ...state,
        loading: true,
        status: false,
        accountDetail: {},
      };
    case userConstants.GET_ACCOUNT_DETAIL_SUCCESS:
      // eslint-disable-next-line no-case-declarations
      const { status, results } = action.payload;
      return {
        ...state,
        loading: false,
        status: false,
        statusText: status,
        accountDetail: results,
      };
    case userConstants.GET_ACCOUNT_DETAIL_FAILURE:
      return {
        ...state,
        loading: false,
        status: false,
        statusText: action.error,
        accountDetail: {},
      };
    case userConstants.UPDATE_ACCOUNT_DETAIL_REQUEST:
      return {
        ...state,
        loading: true,
        status: false,
      };
    case userConstants.UPDATE_ACCOUNT_DETAIL_SUCCESS:
      // eslint-disable-next-line no-case-declarations
      const { message } = action.payload;
      return {
        ...state,
        loading: false,
        status: false,
        statusText: message,
      };
    case userConstants.UPDATE_ACCOUNT_DETAIL_FAILURE:
      return {
        ...state,
        loading: false,
        status: false,
        statusText: action.error,
      };
    default:
      return state;
  }
}
