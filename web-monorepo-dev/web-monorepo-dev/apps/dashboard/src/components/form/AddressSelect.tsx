"use client";

import {
  Autocomplete,
  CircularProgress,
  FormControl,
  FormHelperText,
  TextField,
  TextFieldProps,
} from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { forwardRef, useEffect, useState } from "react";

import AtlasAddressesService, {
  AtlasSearchAddressResult,
  AtlasSearchAddressResultItem,
} from "../../features/buildings/services/address.service";

type AddressFieldProps = Omit<TextFieldProps, "onChange" | "value"> & {
  onChange: (value: AtlasSearchAddressResultItem) => void;
  value?: string;
  initialValue?: string;
};

const AddressSelect = forwardRef(function AddressField(
  props: AddressFieldProps,
  ref,
) {
  const {
    error,
    helperText,
    onChange,
    size,
    margin,
    fullWidth,
    variant,
    required,
    disabled,
    label,
    value: valueProp = "",
    initialValue = "",
    InputLabelProps,
    ...rest
  } = props;
  const [query, setQuery] = useState(valueProp || initialValue);

  useEffect(() => {
    if (valueProp) {
      setQuery(valueProp);
      setSelectedOption(valueProp);
    }
  }, [valueProp]);

  const [selectedOption, setSelectedOption] = useState<
    AtlasSearchAddressResultItem | string
  >("");

  const addressQuery = useQuery<AtlasSearchAddressResult>({
    queryKey: ["address-search", query],
    queryFn: () => AtlasAddressesService.getAddress(query),
    enabled: query !== "",
  });

  const isFetching = addressQuery?.isLoading && addressQuery.isFetching;

  return (
    <FormControl
      {...{ size, margin, fullWidth, variant, required, error, disabled }}
    >
      <Autocomplete<AtlasSearchAddressResultItem | string, false, true, false>
        autoHighlight
        autoComplete
        selectOnFocus
        clearOnBlur
        handleHomeEndKeys
        disableClearable
        fullWidth
        multiple={false}
        options={Array.from(new Set(addressQuery.data?.results ?? []).values())}
        filterOptions={(x) => x}
        inputValue={query}
        value={selectedOption}
        getOptionLabel={(option) =>
          typeof option === "string" ? option : option.address.freeformAddress
        }
        isOptionEqualToValue={(option, value) => {
          if (value !== "") {
            return (
              (value as AtlasSearchAddressResultItem).id ===
              (option as AtlasSearchAddressResultItem).id
            );
          }

          if (value === "" && option === "") {
            return true;
          }

          return false;
        }}
        renderInput={({
          InputLabelProps: ParamsInputLabelProps,
          ...params
        }) => (
          <TextField
            {...rest}
            {...params}
            error={error}
            variant={variant}
            size={size}
            placeholder="Type and select address"
            label={label}
            InputLabelProps={{
              ...ParamsInputLabelProps,
              ...InputLabelProps,
            }}
            InputProps={{
              ...params.InputProps,
              inputRef: ref,
              endAdornment: isFetching ? (
                <CircularProgress color="inherit" size={20} />
              ) : null,
            }}
          />
        )}
        onInputChange={(event, value) => {
          setQuery(value);
        }}
        onChange={(event, value) => {
          setSelectedOption(value);
          if (onChange) {
            onChange(value as AtlasSearchAddressResultItem);
          }
        }}
      />
      {error ? <FormHelperText>{helperText}</FormHelperText> : null}
    </FormControl>
  );
});

export default AddressSelect;
