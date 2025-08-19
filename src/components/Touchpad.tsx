import MicIcon from './icons/MicIcon.tsx';

interface TouchpadProps {
  isListening: boolean;
  onClick: () => void;
}

const Touchpad = ({ isListening, onClick }: TouchpadProps) => {
  const touchpadClasses = `w-96 h-96 bg-surface rounded-full flex items-center justify-center transition-all duration-300 ${isListening ? 'listening-animation' : ''}`;

  return (
    <div className={touchpadClasses}>
      <button
        className="relative z-10 bg-primary text-white rounded-full p-8 transition-all duration-300 ease-in-out hover:bg-accent hover:saturate-150 focus:outline-none focus:ring-4 focus:ring-offset-2 focus:ring-offset-surface focus:ring-accent disabled:opacity-50"
        onClick={onClick}
        disabled={isListening}
      >
        <MicIcon />
      </button>
    </div>
  );
};
export default Touchpad;
