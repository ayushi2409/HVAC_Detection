import {
  Table as MuiTable,
  TableCell as MuiTableCell,
  Paper,
  TableBody,
  TableHead,
  TableRow,
  TableSortLabel,
} from "@mui/material";
import withStyles from "@mui/styles/withStyles";
import React, { Fragment, PropsWithChildren } from "react";
import {
  Row,
  TableOptions,
  useFilters,
  useGlobalFilter,
  useSortBy,
  useTable,
} from "react-table";

import GlobalSearchBox from "./GlobalSearchBox/GlobalSearchBox.component";
import useStyles from "./Table.styles";
import TableRowMenu from "./TableRowMenu";

const TableCell = withStyles({
  root: {
    borderBottom: "none",
  },
})(MuiTableCell);

export interface TableViewProps<TData extends Record<string, unknown>>
  extends TableOptions<TData> {
  onAddItem?: (rowValues: TData) => void;
  onEditItem?: (rowValues: TData) => void;
  onDeleteItem?: (rowValues: TData) => void;
  onResetPassword?: (rowValues: TData) => void;
  isDeleteDisable?: boolean;
  isResetPasswordEnabled?: boolean;
  isEditDisabled?: boolean;
  isLoading?: boolean;
}

const tableHooks = [useFilters, useGlobalFilter, useSortBy];

export type TDataWithSettings<T = Record<string, unknown>> = {
  setting: string;
} & T;

export default function TableView<TData = Record<string, unknown>>(
  props: PropsWithChildren<TableViewProps<TDataWithSettings<TData>>>,
) {
  const {
    columns,
    data,
    onEditItem = () => false,
    onDeleteItem = () => false,
    onResetPassword = () => false,
    isDeleteDisable = false,
    isResetPasswordEnabled = false,
    isEditDisabled = false,
  } = props;
  const classes = useStyles();
  const tableInstance = useTable<TDataWithSettings<TData>>(
    { columns, data },
    ...tableHooks,
  );

  return (
    <Fragment>
      <div className={classes.header}>
        <GlobalSearchBox
          value={tableInstance.state.globalFilter}
          onChange={tableInstance.setGlobalFilter}
        />
      </div>
      <Paper className={classes.root} elevation={3}>
        <MuiTable className={classes.table} {...tableInstance.getTableProps()}>
          <TableHead className={classes.tableHeader}>
            {tableInstance.headerGroups.map((headerGroup) => {
              const { key: headerGroupKey, ...headerGroupProps } =
                headerGroup.getHeaderGroupProps();

              return (
                <TableRow key={headerGroupKey} {...headerGroupProps}>
                  {headerGroup.headers.map((column) => {
                    const { key: headerCellKey, ...headerCellProps } =
                      column.getHeaderProps(column.getSortByToggleProps());

                    return (
                      <TableCell
                        {...headerCellProps}
                        key={headerCellKey}
                        component="th"
                        scope="row"
                      >
                        <TableSortLabel
                          active={column.isSorted}
                          direction={column.isSortedDesc ? "desc" : "asc"}
                        >
                          {column.render("Header") as React.ReactNode}
                        </TableSortLabel>
                      </TableCell>
                    );
                  })}
                </TableRow>
              );
            })}
          </TableHead>
          <TableBody
            className={classes.tableBody}
            {...tableInstance.getTableBodyProps()}
          >
            {tableInstance.rows.map((row: Row<TDataWithSettings<TData>>) => {
              tableInstance.prepareRow(row);
              const { key: rowKey, ...rowProps } = row.getRowProps();

              return (
                <TableRow key={rowKey} {...rowProps}>
                  {row.cells.map((cell, itemIndex) => {
                    const { key: cellKey, ...cellProps } = cell.getCellProps(
                      (cellParam) =>
                        itemIndex === 0
                          ? {
                              ...cellParam,
                              className: `${cellParam.className} ${classes.firstColumn}`,
                            }
                          : cellParam,
                    );

                    if (cell.column.id === "setting") {
                      return (
                        <TableCell
                          key={cellKey}
                          className={classes.settingColumn}
                          {...cellProps}
                        >
                          <TableRowMenu
                            handleDelete={() => onDeleteItem(row.original)}
                            handleEdit={() => onEditItem(row.original)}
                            handleReset={() => onResetPassword(row.original)}
                            isDeleteDisable={isDeleteDisable}
                            isResetPasswordEnable={isResetPasswordEnabled}
                            isEditDisabled={isEditDisabled}
                          />
                        </TableCell>
                      );
                    }

                    return (
                      <TableCell
                        key={cellKey}
                        component="td"
                        scope="row"
                        {...cellProps}
                      >
                        {cell.render("Cell") as React.ReactNode}
                      </TableCell>
                    );
                  })}
                </TableRow>
              );
            })}
          </TableBody>
        </MuiTable>
      </Paper>
    </Fragment>
  );
}
