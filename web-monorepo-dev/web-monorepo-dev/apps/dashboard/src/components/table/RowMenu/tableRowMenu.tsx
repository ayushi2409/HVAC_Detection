import MoreVertIcon from "@mui/icons-material/MoreVert";
import { IconButton, Menu, MenuItem } from "@mui/material";
import { Fragment, useState } from "react";

interface TableRowMenuProps {
  handleEdit?: () => void;
  handleDelete?: () => void;
  handleReset?: () => void;
  handleDuplicateInsight?: () => void;
  handleResolveInsight?: () => void;
  handleAddPulse?: () => void;
}

function TableRowMenu(props: TableRowMenuProps) {
  const {
    handleEdit,
    handleDelete,
    handleReset,
    handleDuplicateInsight,
    handleResolveInsight,
    handleAddPulse,
  } = props;
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const open = Boolean(anchorEl);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleDeleteAction = () => {
    handleClose();
    setTimeout(() => {
      if (handleDelete) {
        handleDelete();
      }
    }, 500);
  };

  const handleEditAction = () => {
    handleClose();
    setTimeout(() => {
      if (handleEdit) {
        handleEdit();
      }
    }, 500);
  };

  const handleResetAction = () => {
    handleClose();
    setTimeout(() => {
      if (handleReset) {
        handleReset();
      }
    }, 500);
  };

  const handleDuplicateAction = () => {
    handleClose();
    if (handleDuplicateInsight) {
      handleDuplicateInsight();
    }
  };

  const handleResolveInsightAction = () => {
    handleClose();
    if (handleResolveInsight) {
      handleResolveInsight();
    }
  };

  const handleAddPulseAction = () => {
    handleClose();
    if (handleAddPulse) {
      handleAddPulse();
    }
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
        <MoreVertIcon />
      </IconButton>
      <Menu
        keepMounted
        id="action-menu"
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
      >
        <MenuItem key="EditOption" onClick={handleEditAction}>
          Edit
        </MenuItem>
        {handleDelete ? (
          <MenuItem key="DeleteOption" onClick={handleDeleteAction}>
            Delete
          </MenuItem>
        ) : null}
        {handleReset ? (
          <MenuItem key="ResetOption" onClick={handleResetAction}>
            Reset Password
          </MenuItem>
        ) : null}
        {handleDuplicateInsight ? (
          <MenuItem key="DuplicateOption" onClick={handleDuplicateAction}>
            Duplicate
          </MenuItem>
        ) : null}
        {handleResolveInsight ? (
          <MenuItem key="ResolveOption" onClick={handleResolveInsightAction}>
            Resolve all alerts
          </MenuItem>
        ) : null}
        {handleAddPulse ? (
          <MenuItem key="AddPulseOption" onClick={handleAddPulseAction}>
            Add Pulse
          </MenuItem>
        ) : null}
      </Menu>
    </Fragment>
  );
}

export default TableRowMenu;
