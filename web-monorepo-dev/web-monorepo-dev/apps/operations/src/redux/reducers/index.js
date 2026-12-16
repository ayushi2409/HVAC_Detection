import { combineReducers } from 'redux';

import account from './account';
import authentication from './authentication';
import registration from './registration';

export default combineReducers({
  authentication,
  registration,
  account,
});
