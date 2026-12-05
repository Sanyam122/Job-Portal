import { Sheet, Button } from './ui';

const ConfirmationModal = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  type = 'info'
}) => {
  const getTypeStyles = () => {
    switch (type) {
      case 'warning':
        return { icon: '⚠️', confirmVariant: 'primary' };
      case 'danger':
        return { icon: '🗑️', confirmVariant: 'destructive' };
      case 'success':
        return { icon: '✓', confirmVariant: 'primary' };
      default:
        return { icon: 'ℹ️', confirmVariant: 'primary' };
    }
  };

  const styles = getTypeStyles();

  return (
    <Sheet
      open={isOpen}
      onOpenChange={onClose}
      title={title}
      description={message}
      side="bottom"
    >
      <div className="flex items-center gap-3 mb-4">
        <span className="text-3xl">{styles.icon}</span>
        <p className="text-body text-secondary-label">{message}</p>
      </div>
      <div className="flex gap-3">
        <Button variant="secondary" className="flex-1" onClick={onClose}>{cancelText}</Button>
        <Button variant={styles.confirmVariant} className="flex-1" onClick={() => { onConfirm(); onClose(); }}>{confirmText}</Button>
      </div>
    </Sheet>
  );
};

export default ConfirmationModal;