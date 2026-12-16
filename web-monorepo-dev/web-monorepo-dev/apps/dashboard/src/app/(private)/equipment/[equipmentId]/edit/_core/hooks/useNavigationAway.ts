import {
  Children,
  PropsWithChildren,
  ReactElement,
  cloneElement,
  useEffect,
  useRef,
  useState,
} from "react";
import { useFormContext } from "react-hook-form";
// @ts-expect-error - this was because we were using react-router-dom
// eslint-disable-next-line import/no-unresolved
import { unstable_useBlocker } from "react-router-dom";

export function useNavigationAway(
  props: PropsWithChildren<Record<string, unknown>>,
) {
  const form = useFormContext();
  const { children } = props;
  const formElement = Children.only(children) as ReactElement<
    Record<string, unknown>,
    "form"
  >;
  const formRef = useRef<HTMLFormElement>();
  const childrenCloned = cloneElement(formElement, {
    ...formElement.props,
    ref: formRef,
  });

  const { dirtyFields, isSubmitSuccessful } = form.formState;
  const formIsDirty = Object.keys(dirtyFields).length > 0;

  const blocker = unstable_useBlocker(formIsDirty);
  const [shouldShowNavigationPrompt, setShouldShowNavigationPrompt] = useState(
    blocker.state === "blocked",
  );

  useEffect(() => {
    if (blocker.state === "blocked" && !form.formState.isDirty) {
      blocker.reset();
    }

    if (blocker.state === "blocked") {
      setShouldShowNavigationPrompt(true);
    }
  }, [blocker, form.formState.isDirty, isSubmitSuccessful]);

  const onConfirmNavigationAway = () => {
    if (blocker.state === "blocked") {
      blocker.proceed();
      blocker.reset();
    }
  };

  const onCancelNavigationAway = async () => {
    if (blocker.state === "blocked") {
      const validationPassed = await form.trigger();

      if (validationPassed) {
        const event = new Event("submit", { cancelable: true, bubbles: true });

        formRef.current?.dispatchEvent(event);
        blocker.proceed();
      } else {
        setShouldShowNavigationPrompt(false);
        const invalidElement = formRef.current?.querySelector(
          'input[aria-invalid="true"]',
        ) as HTMLInputElement;

        invalidElement?.focus();
        blocker.reset();
      }
    }
  };

  return {
    onConfirmNavigationAway,
    onCancelNavigationAway,
    shouldShowNavigationPrompt,
    children: childrenCloned,
  };
}
