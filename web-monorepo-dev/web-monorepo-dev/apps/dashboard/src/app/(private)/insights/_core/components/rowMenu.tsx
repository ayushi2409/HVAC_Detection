import MoreVertIcon from "@mui/icons-material/MoreVert";
import { IconButton, Menu, MenuItem } from "@mui/material";
import { useRouter } from "next/navigation";
import React, { Fragment, useState } from "react";

type TableRowMenuProps = {
  onEditInsight?: () => void;
  onDeleteInsight: () => void;
  // onDuplicateInsight: () => void;
  insightId: string;
};

export function InsightRowMenu(props: TableRowMenuProps) {
  const { onEditInsight, onDeleteInsight, insightId } = props;
  const navigate = useRouter();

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
    onDeleteInsight();
  };

  const handleEditAction = () => {
    handleClose();
    navigate.push(`${insightId}/edit`);

    if (onEditInsight) {
      onEditInsight();
    }
  };

  // const handleDuplicateAction = () => {
  //   handleClose();
  //   onDuplicateInsight();
  // };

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
        <MenuItem onClick={handleEditAction}>Edit</MenuItem>
        {/* <MenuItem onClick={handleDuplicateAction}>Duplicate</MenuItem> */}
        <MenuItem onClick={handleDeleteAction}>Delete</MenuItem>
      </Menu>
    </Fragment>
  );
}
