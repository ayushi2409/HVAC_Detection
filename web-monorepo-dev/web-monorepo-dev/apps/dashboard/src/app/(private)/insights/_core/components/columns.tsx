import { makeHumanReadableString } from "@nclarity/shared";
import { createColumnHelper } from "@nclarity/ui";
import { CompositeRule, RuleBasedCondition } from "@nclarityai/contracts";
import type { ColDef, ICellRendererParams } from "ag-grid-community";
import clsx from "classnames";
import Link from "next/link";

import TableRowMenu from "@/components/table/RowMenu/tableRowMenu";

/**
 * builder para DataTable (createColumnHelper)
 */
export function buildTableColumns({
  onEdit,
  onDelete,
  onResolve,
}: {
  onEdit: (id: string) => void;
  onDelete: (rule: CompositeRule) => void;
  onResolve: (id: string) => void;
}) {
  const columnHelper = createColumnHelper<CompositeRule>();

  return [
    columnHelper.accessor("alert.name", {
      header: "Name",
      id: "Name",
      enableHiding: false,
      meta: { enableDrag: false },
      cell: ({ row }) => (
        <Link
          className="text-brand no-underline"
          href={`/insights/${row.original.id}`}
        >
          {row.original.alert.name}
        </Link>
      ),
    }),
    columnHelper.accessor("alert.severity", {
      header: "Severity",
      id: "Severity",
      meta: { enableDrag: true },
      cell: ({ row }) => {
        const className = clsx({
          "text-statusText-critical":
            row.original.alert.severity === RuleBasedCondition.Critical,
          "text-statusText-moderate":
            row.original.alert.severity === RuleBasedCondition.Moderate,
          "text-statusText-general":
            row.original.alert.severity === RuleBasedCondition.General,
        });

        return (
          <span className={className}>
            {makeHumanReadableString(row.original.alert.severity)}
          </span>
        );
      },
    }),
    columnHelper.accessor("alert.dispatcherAction", {
      header: "Dispatcher Action",
      id: "Dispatcher Action",
      meta: { enableDrag: true },
      cell: ({ row }) => (
        <span>
          {makeHumanReadableString(row.original.alert.dispatcherAction)}
        </span>
      ),
    }),
    columnHelper.display({
      header: "",
      id: "Actions",
      enableHiding: false,
      enableSorting: false,
      meta: { enableDrag: false },
      cell: ({ row }) => (
        <TableRowMenu
          handleEdit={() => onEdit(row.original.id)}
          handleDelete={() => onDelete(row.original)}
          handleResolveInsight={() => onResolve(row.original.id)}
        />
      ),
    }),
  ];
}

/**
 * builder para AgGrid columns (insightsGridColumns)
 */
export function buildAgGridColumns({
  onEdit,
  onDelete,
  onResolve,
}: {
  onEdit: (id: string) => void;
  onDelete: (rule: CompositeRule) => void;
  onResolve: (id: string) => void;
}) {
  const cols: ColDef[] = [
    {
      field: "alert.name",
      headerName: "Name",
      flex: 2,
      suppressColumnsToolPanel: true,
      suppressMovable: true,
      lockPosition: "left",
      cellRenderer: (params: ICellRendererParams<CompositeRule>) => {
        return (
          <Link
            className="text-brand no-underline hover:underline"
            href={`/insights/${params.data?.id}`}
          >
            {params.data?.alert.name}
          </Link>
        );
      },
    },
    {
      field: "alert.severity",
      headerName: "Severity",
      cellRenderer: (params: ICellRendererParams<CompositeRule>) => {
        const severity = params.data?.alert.severity;
        const className =
          {
            [RuleBasedCondition.Critical]: "text-statusText-critical",
            [RuleBasedCondition.Moderate]: "text-statusText-moderate",
            [RuleBasedCondition.General]: "text-statusText-general",
          }[severity!] || "";

        return (
          <span className={className}>
            {makeHumanReadableString(severity!)}
          </span>
        );
      },
    },
    {
      field: "alert.dispatcherAction",
      headerName: "Dispatcher Action",
      cellRenderer: (params: ICellRendererParams<CompositeRule>) =>
        makeHumanReadableString(params.data?.alert.dispatcherAction || ""),
    },
    {
      filter: false,
      sortable: false,
      enableRowGroup: false,
      enableValue: false,
      resizable: false,
      suppressHeaderMenuButton: true,
      colId: "actions",
      suppressColumnsToolPanel: true,
      width: 60,
      cellRenderer: (params: ICellRendererParams<CompositeRule>) => {
        return (
          <TableRowMenu
            handleEdit={() => onEdit(params.data!.id)}
            handleDelete={() => onDelete(params.data!)}
            handleResolveInsight={() => onResolve(params.data!.id)}
          />
        );
      },
    },
  ];

  return cols;
}
