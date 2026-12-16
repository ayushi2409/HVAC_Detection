import { applyMiddleware, compose, createStore } from "redux";
import thunk from "redux-thunk";

import reducers from "./reducers";

export default function setUpStore(initialState = {}) {
  let store;

  const createStoreWithMiddleware = compose(applyMiddleware(thunk))(
    createStore,
  );

  // eslint-disable-next-line no-undef
  if (process.env.NODE_ENV !== "production") {
    store = createStore(
      reducers,
      initialState,
      compose(
        applyMiddleware(thunk),
        window.__REDUX_DEVTOOLS_EXTENSION__ // eslint-disable-line
          ? window.__REDUX_DEVTOOLS_EXTENSION__() // eslint-disable-line
          : (f) => f,
      ),
    );
  } else {
    store = createStoreWithMiddleware(reducers, initialState);
  }

  return store;
}
