/* eslint-disable react/jsx-sort-props */
"use client";

import { Button } from "@nclarity/ui";
import { ArrowUpTrayIcon, TrashIcon } from "@heroicons/react/24/outline";
import React, { useRef, useState } from "react";
import { Controller } from "react-hook-form";

import { ImageField } from "../../../components/imagePreview";

export type BuildingPictureFieldProps = {
  onFileChange: (file: File) => void;
  fileError: string | null;
  onRemovePicture?: () => void;
  building?: {
    name: string;
    image?: string | null;
  };
};

export function BuildingPictureField({
  onFileChange,
  fileError,
  building,
  onRemovePicture,
}: BuildingPictureFieldProps) {
  const [isImageRemoved, setIsImageRemoved] = useState(false);
  const [hasLocalImage, setHasLocalImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const hasImage = (!!building?.image && !isImageRemoved) || hasLocalImage;

  return (
    <React.Fragment>
      <p className="mb-3 text-xs text-gray-800">Building Picture</p>
      <Controller
        name="image"
        render={({ field, fieldState }) => {
          const handleRemove = () => {
            setIsImageRemoved(true);
            field.onChange(undefined);
            onRemovePicture?.();
          };

          return (
            <div className="flex items-center gap-4">
              <ImageField
                key={isImageRemoved ? "removed" : "active"}
                ref={fileInputRef}
                showUploadButton={!hasImage}
                alt={building?.name ?? "Add image"}
                imageSrc={
                  isImageRemoved ? undefined : building?.image ?? undefined
                }
                error={!!fieldState.error || !!fileError}
                helperText={fieldState.error?.message ?? fileError ?? undefined}
                onChange={field.onChange}
                onBlur={field.onBlur}
                onFileChange={(file) => {
                  setHasLocalImage(true);
                  onFileChange(file);
                }}
              />
              <div>
                {hasImage ? (
                  <div className="mb-3 flex gap-2">
                    <Button
                      type="button"
                      variant="filled"
                      size="small"
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <ArrowUpTrayIcon className="mr-1 h-4 w-4" />
                      Change Picture
                    </Button>
                    <Button
                      type="button"
                      variant="filled"
                      size="small"
                      className="border-red-500 bg-red-500 text-white data-[hover]:bg-red-600"
                      onClick={() => {
                        setIsImageRemoved(true);
                        setHasLocalImage(false);
                        handleRemove();
                      }}
                    >
                      <TrashIcon className="mr-1 h-4 w-4" />
                      Remove Picture
                    </Button>
                  </div>
                ) : null}
                <ul className="space-y-1 pl-4 text-xs text-gray-800">
                  <li>Picture will be cropped to 3:4 ratio</li>
                  <li>only jpg, jpeg or png files are allowed.</li>
                  <li>File must be less then 500 kb.</li>
                </ul>
              </div>
            </div>
          );
        }}
      />
    </React.Fragment>
  );
}
