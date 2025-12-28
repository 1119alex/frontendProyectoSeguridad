import { Icons } from './Icons';

interface ActionButtonsProps {
  onView?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  showView?: boolean;
  showEdit?: boolean;
  showDelete?: boolean;
}

export const ActionButtons = ({
  onView,
  onEdit,
  onDelete,
  showView = false,
  showEdit = false,
  showDelete = false
}: ActionButtonsProps) => {
  return (
    <div className="flex items-center gap-2">
      {showView && onView && (
        <button
          onClick={onView}
          className="p-2 text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 hover:bg-blue-100 dark:hover:bg-blue-900/50 rounded transition"
          title="Ver detalles"
        >
          <Icons.Eye className="w-4 h-4" />
        </button>
      )}

      {showEdit && onEdit && (
        <button
          onClick={onEdit}
          className="p-2 text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/30 hover:bg-green-100 dark:hover:bg-green-900/50 rounded transition"
          title="Editar"
        >
          <Icons.Edit className="w-4 h-4" />
        </button>
      )}

      {showDelete && onDelete && (
        <button
          onClick={onDelete}
          className="p-2 text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30 hover:bg-red-100 dark:hover:bg-red-900/50 rounded transition"
          title="Eliminar"
        >
          <Icons.Trash className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};

// Versión compacta para móviles (solo iconos)
export const ActionButtonsMobile = ({
  onView,
  onEdit,
  onDelete,
  showView = false,
  showEdit = false,
  showDelete = false
}: ActionButtonsProps) => {
  return (
    <div className="flex items-center gap-2 justify-end">
      {showView && onView && (
        <button
          onClick={onView}
          className="p-2 text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 hover:bg-blue-100 dark:hover:bg-blue-900/50 rounded transition"
          title="Ver detalles"
        >
          <Icons.Eye className="w-5 h-5" />
        </button>
      )}

      {showEdit && onEdit && (
        <button
          onClick={onEdit}
          className="p-2 text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/30 hover:bg-green-100 dark:hover:bg-green-900/50 rounded transition"
          title="Editar"
        >
          <Icons.Edit className="w-5 h-5" />
        </button>
      )}

      {showDelete && onDelete && (
        <button
          onClick={onDelete}
          className="p-2 text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30 hover:bg-red-100 dark:hover:bg-red-900/50 rounded transition"
          title="Eliminar"
        >
          <Icons.Trash className="w-5 h-5" />
        </button>
      )}
    </div>
  );
};
