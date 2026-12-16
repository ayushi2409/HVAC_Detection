import { Divider, MenuItem, TextField } from "@mui/material";
import { FormikProps } from "formik";
import React from "react";

import Button from "../../../components/common/Button";
import FormFooterWrapper from "../../../components/form/FormFooterWrapper";
import useStyles from "./OpsUserForm.styles";

export type OpsUserFormAttributes = {
  userName: string;
  email: string;
  role: string;
};

type OpsUserFormProps = {
  form: FormikProps<OpsUserFormAttributes>;
  onClose: () => void;
  isLoading?: boolean;
  editingMode?: boolean;
};

const ROLES_OPTIONS = [
  {
    value: "Administrator",
    label: "Administrator",
  },
  {
    value: "CustomerSuccess",
    label: "Customer Success",
  },
];

export default function OpsUserForm(props: OpsUserFormProps) {
  const { form, onClose, isLoading = false, editingMode = false } = props;
  const classes = useStyles();

  return (
    <form autoComplete="off" onSubmit={form.handleSubmit}>
      <TextField
        fullWidth
        variant="outlined"
        size="small"
        name="userName"
        label="Name"
        value={form.values.userName}
        error={Boolean(form.errors.userName)}
        helperText={form.touched.userName ? form.errors.userName : null}
        required={!editingMode}
        InputLabelProps={{
          shrink: true,
        }}
        classes={{
          root: classes.textField,
        }}
        onChange={form.handleChange}
      />
      <TextField
        fullWidth
        variant="outlined"
        size="small"
        name="email"
        label="Email Address"
        value={form.values.email}
        error={Boolean(form.errors.email)}
        helperText={form.touched.email ? form.errors.email : null}
        required={!editingMode}
        disabled={editingMode}
        InputLabelProps={{
          shrink: true,
        }}
        classes={{
          root: classes.textField,
        }}
        onChange={form.handleChange}
      />
      <TextField
        fullWidth
        select
        variant="outlined"
        size="small"
        name="role"
        label="Role"
        value={form.values.role}
        error={Boolean(form.errors.role)}
        helperText={form.touched.role ? form.errors.role : null}
        required={!editingMode}
        InputLabelProps={{
          shrink: true,
        }}
        classes={{
          root: classes.textField,
        }}
        onChange={form.handleChange}
      >
        {ROLES_OPTIONS.map((item) => (
          <MenuItem key={item.value} value={item.value}>
            {item.label}
          </MenuItem>
        ))}
      </TextField>
      <Divider />
      <FormFooterWrapper cn={classes.footer}>
        <Button type="submit" className={classes.button} disabled={isLoading}>
          Save
        </Button>
        <Button
          type="button"
          color="secondary"
          className={classes.button}
          onClick={onClose}
        >
          Close
        </Button>
      </FormFooterWrapper>
    </form>
  );
}
