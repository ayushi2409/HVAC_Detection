import {
  Button,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
} from "@nclarity/ui";
import { XMarkIcon as CloseOutlined } from "@heroicons/react/24/outline";

export function ChangeDeviceWarning({
  open,
  setOpen,
  onConfirm,
}: {
  open: boolean;
  setOpen: (open: boolean) => void;
  onConfirm: () => void;
}) {
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="flex min-w-[600px] flex-col items-center p-4">
        <DialogTitle className="-m-4 flex min-w-[600px] items-center justify-between rounded-t-md bg-gray-200 p-4">
          Confirm device replacement
          <IconButton
            variant="outlined"
            onClick={() => {
              setOpen(false);
            }}
          >
            <CloseOutlined className="h-6 w-6" />
          </IconButton>
        </DialogTitle>
        <div className="mb-4 mt-8 w-full gap-3">
          <p className="m-0">
            Are you sure you want to change the device? Historical data will
            remain linked to the equipment.
          </p>
        </div>
        <div className="flex w-full justify-end gap-3">
          <Button
            variant="outlined"
            onClick={() => {
              setOpen(false);
            }}
          >
            Cancel
          </Button>
          <Button
            variant="filled"
            color="default"
            onClick={() => {
              onConfirm();
              setOpen(false);
            }}
          >
            Change Device
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
