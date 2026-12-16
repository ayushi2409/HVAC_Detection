"use client";

import { DeleteForeverRounded } from "@mui/icons-material";
import {
  Collapse,
  Fade,
  IconButton,
  ImageList,
  ImageListItem,
  ImageListItemBar,
} from "@mui/material";
import clsx from "classnames";
import { Fragment } from "react";

import { GetEquipmentPhotosData } from "@/app/(private)/equipment/_core/service.client";
import CustomDialog from "@/components/Dialog/Dialog.component";
import Button from "@/components/common/Button";
import { usePhotos } from "../hooks/usePhotos";

export function EquipmentPhotos() {
  const {
    shouldShowUploadModal,
    setShouldShowUploadModal,
    fileInputRef,
    isDropping,
    eventHandlers,
    canSubmit,
    uploadFilesMutation,
    formRef,
    equipmentPhotosQuery,
    onDeletePhoto,
  } = usePhotos();

  if (equipmentPhotosQuery.isLoading) {
    return <p>Loading...</p>;
  }

  return (
    <Fragment>
      <Collapse in={!!equipmentPhotosQuery.data?.length}>
        {equipmentPhotosQuery.data?.length ? (
          <ImageList
            cols={3}
            rowHeight={100}
            classes={{ root: "w-full h-[300px] mt-0" }}
          >
            {(equipmentPhotosQuery.data as GetEquipmentPhotosData[])?.map(
              (photo) => (
                <ImageListItem key={photo.name}>
                  <img
                    src={photo.displayUrl}
                    alt={photo.name}
                    loading="lazy"
                    className="h-[150px] w-[150px] object-contain"
                  />
                  <ImageListItemBar
                    position="top"
                    actionPosition="right"
                    classes={{ root: "bg-transparent" }}
                    actionIcon={
                      <IconButton
                        aria-label="Delete photo"
                        onClick={() => {
                          onDeletePhoto(photo.metadata.fileid);
                        }}
                      >
                        <DeleteForeverRounded color="primary" />
                      </IconButton>
                    }
                  />
                </ImageListItem>
              ),
            )}
          </ImageList>
        ) : null}
      </Collapse>
      <Fade in={equipmentPhotosQuery.data?.length === 0}>
        <p className="mb-8 mt-0">No photos yet</p>
      </Fade>

      <Button size="large" onClick={() => setShouldShowUploadModal(true)}>
        Add Photos
      </Button>
      <CustomDialog
        disableEscapeKeyDown
        open={shouldShowUploadModal}
        title="Add equipment photos"
        maxWidth="lg"
        onClose={() => setShouldShowUploadModal(false)}
      >
        <div className="w-full">
          <form
            ref={formRef}
            className={clsx(
              "border-brand/25 flex w-full max-w-screen-sm flex-col items-center justify-evenly rounded-sm border-2 border-dashed px-24 py-20 transition-all",
              {
                "border-brand": isDropping,
                "border-brand/25": !isDropping,
                "bg-transparent": !isDropping,
                "bg-brand/10": isDropping,
              },
            )}
            onDrag={eventHandlers.drag}
            onDragStart={eventHandlers.dragstart}
            onDragEnd={eventHandlers.dragend}
            onDragOver={eventHandlers.dragover}
            onDragEnter={eventHandlers.dragenter}
            onDragLeave={eventHandlers.dragleave}
            onDrop={eventHandlers.drop}
            onSubmit={eventHandlers.submit}
          >
            <input
              ref={fileInputRef}
              multiple
              type="file"
              name="photos[]"
              id="photos"
              className="hidden"
              data-multiple-caption="{count} files selected"
              onChange={eventHandlers.onInputChange}
            />
            <label htmlFor="photos" className="cursor-pointer">
              <strong>Choose a file</strong>
              <span> or drag it here</span>.
            </label>
            <Button
              disabled={!canSubmit || uploadFilesMutation.isLoading}
              loading={uploadFilesMutation.isLoading}
              type="submit"
              classes={{ root: "mt-4" }}
            >
              Upload Photos
            </Button>
          </form>
        </div>
        <div className="mt-2 h-28">
          <h3 className="text-brand mb-2 text-sm font-semibold">Preview</h3>
          {fileInputRef.current?.files?.length ? (
            <div className="flex flex-wrap">
              {[...fileInputRef.current.files].map((file) => (
                <div
                  key={`${file.name}${Math.random() * 1000}`}
                  className="mr-2 w-20"
                >
                  <img
                    src={URL.createObjectURL(file)}
                    alt="preview"
                    className="h-full w-full object-contain"
                  />
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </CustomDialog>
    </Fragment>
  );
}
