/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * Create reducer, this is boiler plate code to reduce
 * complexity on the reducers, we don't want to have a 200
 * lines of code of switch.
 *
 * @param {Object} initialState Initial state for the reducer
 * @param {Object} handlers containing key, pair values of the
 * actions (key) and the function to reduce (pair)
 */

export type CreateReducerAction<TActionType = string, TPayload = any> = {
  payload: TPayload;
  type: TActionType;
};

export type CreateReducerFunction<
  TState extends Record<string, unknown>,
  TActionType extends string,
> = (state: TState, action: CreateReducerAction<TActionType, any>) => TState;

export type CreateReducerHandlers<
  TState extends Record<string, unknown> = any,
  TActionType extends string = string,
> = Record<TActionType, CreateReducerFunction<TState, TActionType>>;

export default function createReducer<
  TInitialState extends Record<string, unknown> = any,
  TActionType extends string = string,
>(
  initialState: TInitialState,
  handlers: CreateReducerHandlers<TInitialState, TActionType>,
): (
  state: TInitialState,
  reducerAction: CreateReducerAction<TActionType>,
) => TInitialState {
  return (state = initialState, reducerAction) => {
    if (Object.prototype.hasOwnProperty.call(handlers, reducerAction.type)) {
      return handlers[reducerAction.type](state, reducerAction);
    }

    return state;
  };
}
