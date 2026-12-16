/**
 * Create reducer, this is boiler plate code to reduce
 * complexity on the reducers, we don't want to have a 200
 * lines of code of switch.
 *
 * @param {Object} initialState Initial state for the reducer
 * @param {Object} handlers containing key, pair values of the
 * actions (key) and the function to reduce (pair)
 */

 export default function createReducer(
  initialState,
  handlers,
) {
  return (state = initialState, action) => {
    if (Object.prototype.hasOwnProperty.call(handlers, action.type)) {
      return handlers[action.type](state, action);
    }
    return state;
  };
}
