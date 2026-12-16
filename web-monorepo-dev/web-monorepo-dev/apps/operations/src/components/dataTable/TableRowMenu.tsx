import { EllipsisVerticalIcon } from "@heroicons/react/20/solid";
import { IconButton, Menu, MenuItem } from "@mui/material";
import React, { Fragment, useState } from "react";

type TableRowMenuProps = {
  handleEdit: () => void;
  handleDelete: () => void;
  handleReset?: () => void;
  isDeleteDisable?: boolean;
  isResetPasswordEnable?: boolean;
  isEditDisabled?: boolean;
};

export default function TableRowMenu(props: TableRowMenuProps) {
  const {
    handleEdit,
    handleDelete,
    handleReset = () => {},
    isDeleteDisable = false,
    isResetPasswordEnable = false,
    isEditDisabled = false,
  } = props;
  const [anchorEl, setAnchorEl] = useState<HTMLButtonElement | null>(null);
  const open = Boolean(anchorEl);

  const handleClick = (event: React.SyntheticEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleDeleteAction = () => {
    handleClose();
    handleDelete();
  };

  const handleEditAction = () => {
    handleClose();
    handleEdit();
  };

  const handleResetAction = () => {
    handleClose();
    handleReset();
  };

  return (
    <Fragment>
      <IconButton
        aria-label="more"
        aria-controls="long-menu"
        aria-haspopup="true"
        style={{ padding: "0" }}
        size="large"
        onClick={handleClick}
      >
        <EllipsisVerticalIcon className="h-5 w-5" />
      </IconButton>
      <Menu
        keepMounted
        id="action-menu"
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
      >
        {!isEditDisabled ? (
          <MenuItem key="Edit_Option" onClick={handleEditAction}>
            Edit
          </MenuItem>
        ) : null}
        {!isDeleteDisable ? (
          <MenuItem key="Delete_Option" onClick={handleDeleteAction}>
            Delete
          </MenuItem>
        ) : null}
        {isResetPasswordEnable ? (
          <MenuItem key="Reset_Option" onClick={handleResetAction}>
            Reset Password
          </MenuItem>
        ) : null}
      </Menu>
    </Fragment>
  );
}
