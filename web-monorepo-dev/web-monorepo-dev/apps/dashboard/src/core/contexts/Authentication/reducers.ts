import { GetMeResponseData } from "../../services/auth.service";

export interface UserState {
  data: GetMeResponseData | null;
  isAuthenticated: boolean;
}

export interface InitialContextState {
  setShouldGetMe: React.Dispatch<React.SetStateAction<boolean>>;
  setState: React.Dispatch<React.SetStateAction<UserState>>;
  user: UserState;
}

export const initialAuthContextState: InitialContextState = {
  user: {
    isAuthenticated: false,
    data: null,
  },
  setState: (prevState) => ({ ...prevState }),
  setShouldGetMe: (prevState) => prevState,
};
