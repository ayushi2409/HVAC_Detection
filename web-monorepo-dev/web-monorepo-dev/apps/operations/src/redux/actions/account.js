import { toast } from "@nclarity/ui";

import userService from "../../utils/account";
import userConstants from "../constants/users";

function logout() {
  userService.logout();

  return { type: userConstants.LOGOUT };
}

function register(user) {
  function request(userParam) {
    return { type: userConstants.REGISTER_REQUEST, user: userParam };
  }
  function success(userParam) {
    return { type: userConstants.REGISTER_SUCCESS, user: userParam };
  }
  function failure(error) {
    return { type: userConstants.REGISTER_FAILURE, error };
  }

  return (dispatch) => {
    dispatch(request(user));

    userService.register(user).then(
      () => {
        dispatch(success());
        toast.success("You are registered successfully");
      },
      (error) => {
        dispatch(failure(error.toString()));
        toast.error(error.toString());
      },
    );
  };
}

function reset(user) {
  function request(userParam) {
    return { type: userConstants.RESET_REQUEST, user: userParam };
  }
  function success(userParam) {
    return { type: userConstants.RESET_SUCCESS, user: userParam };
  }
  function failure(error) {
    return { type: userConstants.RESET_FAILURE, error };
  }

  return (dispatch) => {
    dispatch(request(user));

    userService.reset(user).then(
      () => {
        dispatch(success());
        toast.success("Password successfully Changed!");
      },
      (error) => {
        dispatch(failure(error.toString()));
        toast.error(error.toString());
      },
    );
  };
}

function forgotPassword(user) {
  function request(userParam) {
    return { type: userConstants.FORGET_REQUEST, user: userParam };
  }
  function success(userParam) {
    return { type: userConstants.FORGET_SUCCESS, user: userParam };
  }
  function failure(error) {
    return { type: userConstants.FORGET_FAILURE, error };
  }

  return (dispatch) => {
    dispatch(request(user));

    userService.forgotPassword(user).then(
      () => {
        dispatch(success());
        toast.success("Password reset link has been emailed to you.!");
      },
      (error) => {
        dispatch(failure(error.toString()));
        toast.error(error.toString());
      },
    );
  };
}

function changePassword(payload) {
  function request(payloadParam) {
    return { type: userConstants.CHANGE_REQUEST, payload: payloadParam };
  }
  function success(payloadParam) {
    return { type: userConstants.CHANGE_SUCCESS, payload: payloadParam };
  }
  function failure(error) {
    return { type: userConstants.CHANGE_FAILURE, error };
  }

  return (dispatch) => {
    dispatch(request(payload));

    userService.changePassword(payload).then(
      () => {
        dispatch(success());
        toast.success("A temporary password has been emailed to you.!");
      },
      (error) => {
        dispatch(failure(error.toString()));
        toast.error(error.toString());
      },
    );
  };
}

function getAccountDetail() {
  function request(param) {
    return { type: userConstants.GET_ACCOUNT_DETAIL_REQUEST, param };
  }
  function success(payload) {
    return { type: userConstants.GET_ACCOUNT_DETAIL_SUCCESS, payload };
  }
  function failure(error) {
    return { type: userConstants.GET_ACCOUNT_DETAIL_FAILURE, error };
  }

  return (dispatch) => {
    dispatch(request());

    userService.getAccountDetail().then(
      (payload) => {
        dispatch(success(payload));
      },
      (error) => {
        dispatch(failure(error.toString()));
      },
    );
  };
}

function updateAccountDetail(changedPassword, userDetails) {
  function request(param) {
    return { type: userConstants.UPDATE_ACCOUNT_DETAIL_REQUEST, param };
  }
  function success(payload) {
    return { type: userConstants.UPDATE_ACCOUNT_DETAIL_SUCCESS, payload };
  }
  function failure(error) {
    return { type: userConstants.UPDATE_ACCOUNT_DETAIL_FAILURE, error };
  }

  return (dispatch) => {
    dispatch(request());

    userService.updateAccountDetail(changedPassword, userDetails).then(
      (payload) => {
        dispatch(success(payload));
        toast.success(payload.message);
      },
      (error) => {
        dispatch(failure(error.toString()));
        toast.error(error.toString());
      },
    );
  };
}

// prefixed function name with underscore because delete is a reserved word in javascript
function remove(id) {
  function request(idParam) {
    return { type: userConstants.DELETE_REQUEST, id: idParam };
  }
  function success(idParam) {
    return { type: userConstants.DELETE_SUCCESS, id: idParam };
  }
  function failure(idParam, error) {
    return { type: userConstants.DELETE_FAILURE, id: idParam, error };
  }

  return (dispatch) => {
    dispatch(request(id));

    userService.delete(id).then(
      () => dispatch(success(id)),
      (error) => dispatch(failure(id, error.toString())),
    );
  };
}

export {
  changePassword,
  forgotPassword,
  getAccountDetail,
  logout,
  register,
  remove,
  reset,
  updateAccountDetail,
};
