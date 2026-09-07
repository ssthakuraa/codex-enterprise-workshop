import { Download, SlidersHorizontal, Star } from "lucide-react";

type TableToolbarProps = {
  resultLabel: string;
};

export function TableToolbar({ resultLabel }: TableToolbarProps) {
  return (
    <div className="table-toolbar">
      <span>{resultLabel}</span>
      <div className="table-actions" aria-label="Table tools">
        <button className="secondary-action" type="button">
          <Star aria-hidden="true" size={15} />
          <span>Saved Views</span>
        </button>
        <button className="secondary-action" type="button">
          <SlidersHorizontal aria-hidden="true" size={15} />
          <span>Columns</span>
        </button>
        <button className="secondary-action" type="button">
          <Download aria-hidden="true" size={15} />
          <span>Export</span>
        </button>
      </div>
    </div>
  );
}
