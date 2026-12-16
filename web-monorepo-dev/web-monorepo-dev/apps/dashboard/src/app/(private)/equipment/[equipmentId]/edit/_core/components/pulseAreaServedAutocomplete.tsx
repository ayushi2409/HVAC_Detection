import { Autocomplete, CircularProgress, TextField } from "@mui/material";
import { Fragment } from "react";

import { TagCategory } from "@/app/(private)/equipment/_core/service.client";
import {
  TagOption,
  useTagsAutocompleteHook,
} from "../hooks/useTagsAutocomplete";

export function PulseAreaServedAutocomplete() {
  const {
    tagsQuery,
    options,
    value,
    isLoading,
    getOptionLabel,
    onChange,
    filterOptions,
  } = useTagsAutocompleteHook(TagCategory.AreaServed);

  return (
    <div>
      {tagsQuery.isSuccess ? (
        <Autocomplete<TagOption, true, true, true>
          multiple
          freeSolo
          selectOnFocus
          clearOnBlur
          handleHomeEndKeys
          disableClearable
          options={options}
          value={value}
          loading={isLoading}
          filterOptions={filterOptions}
          getOptionLabel={getOptionLabel}
          renderInput={(params) => (
            <TextField
              {...params}
              variant="outlined"
              size="small"
              margin="normal"
              disabled={isLoading}
              label="Area Served"
              placeholder="Select or create area served"
              InputProps={{
                ...params.InputProps,
                endAdornment: (
                  <Fragment>
                    {isLoading ? (
                      <CircularProgress color="inherit" size={20} />
                    ) : null}
                    {params.InputProps.endAdornment}
                  </Fragment>
                ),
              }}
            />
          )}
          ChipProps={{
            disabled: isLoading,
          }}
          onChange={onChange}
        />
      ) : null}
    </div>
  );
}
