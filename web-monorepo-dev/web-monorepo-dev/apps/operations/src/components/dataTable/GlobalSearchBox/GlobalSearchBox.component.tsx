import "regenerator-runtime/runtime";
import { MagnifyingGlassIcon, XMarkIcon } from "@heroicons/react/24/solid";
import {
  FormGroup,
  IconButton,
  InputAdornment,
  TextField,
} from "@mui/material";
import React, { useState } from "react";
import { useAsyncDebounce } from "react-table";

import useStyles from "./GlobalSearchBox.styles";

type GlobalSearchBoxProps = {
  value: string;
  onChange: (value?: string) => void;
};

export default function GlobalSearchBox(props: GlobalSearchBoxProps) {
  const { value, onChange: onChangeProp } = props;
  const [localValue, setLocalValue] = useState(value);
  const classes = useStyles();
  const onChange = useAsyncDebounce((text) => {
    onChangeProp(text);
  }, 200);

  return (
    <FormGroup>
      <TextField
        placeholder="Search or filter"
        variant="outlined"
        size="small"
        id="globalSearch"
        value={localValue}
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <MagnifyingGlassIcon className="-ml-1 h-4 w-4" />
            </InputAdornment>
          ),
          endAdornment: value && (
            <InputAdornment position="end">
              <IconButton
                size="large"
                onClick={() => {
                  setLocalValue("");
                  onChangeProp("");
                }}
              >
                <XMarkIcon className="h-4 w-4" />
              </IconButton>
            </InputAdornment>
          ),
        }}
        classes={{
          root: classes.rootTextField,
        }}
        onChange={(e) => {
          setLocalValue(e.target.value);
          onChange(e.target.value);
        }}
      />
    </FormGroup>
  );
}
