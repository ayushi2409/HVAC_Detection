import { authHeader } from "../helpers";

// eslint-disable-next-line no-undef
const API_URL = process.env.NEXT_PUBLIC_API_URL;

function logout() {
  localStorage.removeItem("accessToken");
}

function handleResponse(response) {
  return response.text().then((text) => {
    const data = text && JSON.parse(text);

    if (!data.status) {
      if (response.status === 401) {
        logout();
      }

      const error = (data && data.message) || response.statusText;

      return Promise.reject(error);
    }

    localStorage.setItem("accessToken", data.user.token);

    return data;
  });
}

function handleAccountResponse(response) {
  return response.text().then((text) => {
    const data = text && JSON.parse(text);

    if (!data.status) {
      if (response.status === 401) {
        logout();
      }

      const error = (data && data.message) || response.statusText;

      return Promise.reject(error);
    }

    return data;
  });
}

function getAccountDetail() {
  const requestOptions = {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
    body: null,
  };

  const token = localStorage.getItem("accessToken");
  const currentUser = localStorage.getItem("current_user");
  const { email, username } = JSON.parse(currentUser);

  return fetch(
    `${API_URL}/User/getuserDetails/${email}/${username}?token=${token}`,
    requestOptions,
  )
    .then(handleAccountResponse)
    .then((data) => data);
}

function updateAccountDetail(changedPassword, userDetails) {
  const token = localStorage.getItem("accessToken");
  const requestOptions = {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      changedPassword,
      token,
      userDetails,
    }),
  };

  return fetch(
    `${API_URL}/User/updateUserDetails/${userDetails.username}`,
    requestOptions,
  )
    .then(handleAccountResponse)
    .then((data) => data);
}

function forgotPassword(user) {
  const token = localStorage.getItem("accessToken");
  const requestOptions = {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      token,
      userEmail: user.emailAddress,
    }),
  };

  return fetch(`${API_URL}/v3/User/forgotPassword`, requestOptions)
    .then(handleAccountResponse)
    .then((data) => data);
}

function changePassword(payload) {
  const requestOptions = {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  };

  return fetch(`${API_URL}/v3/User/resetPassword`, requestOptions)
    .then(handleAccountResponse)
    .then((data) => data);
}

function reset(userDetail) {
  const token = localStorage.getItem("accessToken");
  const requestOptions = {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      token,
      new_password: userDetail.password,
      user_id: userDetail.user_id,
    }),
  };

  return fetch(`${API_URL}/v3/User/changePassword`, requestOptions)
    .then(handleAccountResponse)
    .then((data) => data);
}

function getById(id) {
  const requestOptions = {
    method: "GET",
    headers: authHeader(),
  };

  return fetch(`${API_URL}/users/${id}`, requestOptions).then(handleResponse);
}

function register(user) {
  const userData = {
    ...user,
    confirm_pass: user.password,
    email: user.username,
    website: true,
  };
  const requestOptions = {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(userData),
  };

  return fetch(`${API_URL}/User/registerUser`, requestOptions).then(
    handleResponse,
  );
}

function update(user) {
  const requestOptions = {
    method: "PUT",
    headers: {
      ...authHeader(),
      "Content-Type": "application/json",
    },
    body: JSON.stringify(user),
  };

  return fetch(`${API_URL}/users/${user.id}`, requestOptions).then(
    handleResponse,
  );
}

function remove(id) {
  const requestOptions = {
    method: "DELETE",
    headers: authHeader(),
  };

  return fetch(`${API_URL}/users/${id}`, requestOptions).then(handleResponse);
}

const userService = {
  logout,
  register,
  reset,
  forgotPassword,
  changePassword,
  getAccountDetail,
  updateAccountDetail,
  getById,
  update,
  delete: remove,
};

export default userService;
