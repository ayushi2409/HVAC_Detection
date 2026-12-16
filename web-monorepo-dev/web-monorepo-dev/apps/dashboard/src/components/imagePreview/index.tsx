import { Avatar, AvatarFallback, AvatarImage } from "@nclarity/ui";
import { ArrowUpTrayIcon } from "@heroicons/react/24/outline";
import { CameraIcon } from "@heroicons/react/24/solid";
import React, { Fragment } from "react";

type ImagePreviewProps = React.HTMLProps<HTMLInputElement> & {
  alt: string;
  label?: string;
  imageSrc?: string;
  error?: boolean;
  helperText?: string;
  onFileChange?: (file: File) => void;
  showUploadButton?: boolean;
};

export const ImageField = React.forwardRef<HTMLInputElement, ImagePreviewProps>(
  function ImagePreviewRenderer(props, ref) {
    const {
      label,
      imageSrc = "",
      alt,
      error,
      helperText,
      showUploadButton = true,
      onChange: onChangeProp,
      onFileChange: onFileChangeProp,
      ...inputProps
    } = props;
    const [localImage, setLocalImage] = React.useState<string>();

    return (
      <Fragment>
        {label ? (
          <h4 className="text-brand m-0 mb-4 text-base font-medium">{label}</h4>
        ) : null}
        <div className="relative h-48 w-48 overflow-hidden rounded-xl bg-zinc-200">
          <Avatar className="h-full w-full rounded-md bg-zinc-300">
            <AvatarFallback>
              <span className="-mt-8">
                <CameraIcon className="h-20 w-20 text-zinc-400" />
              </span>
            </AvatarFallback>
            <AvatarImage src={localImage ?? imageSrc} alt={alt} />
          </Avatar>
          {showUploadButton ? (
            <label
              htmlFor="image-upload"
              className="bg-brand absolute bottom-6 left-1/2 flex -translate-x-1/2 cursor-pointer items-center gap-1 whitespace-nowrap rounded-md px-3 py-1 text-xs font-medium text-white shadow"
            >
              <ArrowUpTrayIcon className="h-4 w-4" />
              Upload Image
            </label>
          ) : null}
          <input
            {...inputProps}
            ref={ref}
            id="image-upload"
            type="file"
            name="fileInput"
            accept="image/jpeg, image/jpg, image/png"
            className="hidden"
            onChange={(event) => {
              if (onChangeProp) onChangeProp(event);

              const file = event.target.files?.[0];

              if (file) {
                setLocalImage(URL.createObjectURL(file));
                if (onFileChangeProp) onFileChangeProp(file);
              }
            }}
          />
        </div>
        {error ? <p className="text-sm text-red-500">{helperText}</p> : null}
      </Fragment>
    );
  },
);
