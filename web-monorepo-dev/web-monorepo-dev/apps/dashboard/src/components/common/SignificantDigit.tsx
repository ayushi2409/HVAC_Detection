import React, { Fragment } from "react";

import { signifyDigit } from "../../core/factories/signify";

type SignificantDigitProps = {
  children: number;
  unit: string;
};
/**
 * Takes a digit and makes that significant.
 * @param children the digit that needs to be significant.
 * @param unit the mainUnit.
 * @returns renders (jsx) the significant value.
 */
function SignificantDigitLow({ children, unit }: SignificantDigitProps) {
  return <Fragment>{signifyDigit(children, unit)}</Fragment>;
}

export const SignificantDigit = React.memo(SignificantDigitLow);
export default SignificantDigit;
