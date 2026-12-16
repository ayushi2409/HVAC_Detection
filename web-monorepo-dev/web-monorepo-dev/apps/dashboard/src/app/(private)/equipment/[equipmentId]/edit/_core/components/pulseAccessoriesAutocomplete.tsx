import { Autocomplete, CircularProgress, TextField } from "@mui/material";
import { Fragment } from "react";

import { TagCategory } from "@/app/(private)/equipment/_core/service.client";
import {
  TagOption,
  useTagsAutocompleteHook,
} from "../hooks/useTagsAutocomplete";

export function PulseAccessoriesAutocomplete() {
  const {
    tagsQuery,
    options,
    value,
    isLoading,
    getOptionLabel,
    onChange,
    filterOptions,
  } = useTagsAutocompleteHook(TagCategory.Accessories);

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
              label="Accessories"
              placeholder="Select or create accessories"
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
