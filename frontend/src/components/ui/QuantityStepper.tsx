import { Minus, Plus } from 'lucide-react';

interface QuantityStepperProps {
  value: number;
  onDecrease: () => void;
  onIncrease: () => void;
  disableDecrease?: boolean;
  disableIncrease?: boolean;
  size?: 'sm' | 'md';
}

export function QuantityStepper({
  value,
  onDecrease,
  onIncrease,
  disableDecrease = false,
  disableIncrease = false,
  size = 'md',
}: QuantityStepperProps) {
  const iconSize = size === 'sm' ? 13 : 14;

  return (
    <div
      className={`qty-stepper ${size === 'sm' ? 'qty-stepper-sm' : ''}`}
      aria-label="Jumlah"
    >
      <button
        type="button"
        className="qty-btn"
        onClick={onDecrease}
        disabled={disableDecrease}
        aria-label="Kurangi jumlah"
      >
        <Minus size={iconSize} />
      </button>
      <span className="qty-value">{value}</span>
      <button
        type="button"
        className="qty-btn"
        onClick={onIncrease}
        disabled={disableIncrease}
        aria-label="Tambah jumlah"
      >
        <Plus size={iconSize} />
      </button>
    </div>
  );
}
