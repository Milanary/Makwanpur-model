import { useState } from 'react';

const moveItem = (list, fromIndex, toIndex) => {
  const reordered = [...list];
  const [moved] = reordered.splice(fromIndex, 1);
  reordered.splice(toIndex, 0, moved);
  return reordered;
};

const useDragReorder = (items, setItems, saveOrder) => {
  const [draggedIndex, setDraggedIndex] = useState(null);

  const dragProps = (index) => ({
    draggable: true,
    onDragStart: (e) => {
      setDraggedIndex(index);
      e.dataTransfer.effectAllowed = 'move';
    },
    onDragOver: (e) => e.preventDefault(),
    onDragEnter: () => {
      if (draggedIndex === null || draggedIndex === index) return;
      setItems(moveItem(items, draggedIndex, index));
      setDraggedIndex(index);
    },
    onDragEnd: async () => {
      setDraggedIndex(null);
      try {
        await saveOrder(items.map((item, position) => ({ id: item.id, sort_order: position })));
      } catch (e) {
        console.error('Error saving the new order:', e);
      }
    },
  });

  return { draggedIndex, dragProps };
};

export default useDragReorder;
