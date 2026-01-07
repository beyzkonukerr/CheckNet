import './FloatingReportButton.css';

interface FloatingReportButtonProps {
  onClick: () => void;
}

export function FloatingReportButton({ onClick }: FloatingReportButtonProps) {
  return (
    <button 
      className="floating-report-button"
      onClick={onClick}
      aria-label="Kesinti Bildir"
    >
      <span className="button-icon">📢</span>
      <span className="button-text">Kesinti Bildir</span>
    </button>
  );
}





